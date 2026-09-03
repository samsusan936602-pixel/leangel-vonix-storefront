export interface CustomerSession {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface RegistrationInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export type CustomerCareTopic =
  | "Product question"
  | "Order question"
  | "Return request"
  | "Damaged, defective, or incorrect item"
  | "Privacy request"
  | "Accessibility feedback";

export interface CareRequestInput {
  name: string;
  email: string;
  topic: CustomerCareTopic;
  message: string;
}

export type CustomerSimulationErrorCode =
  | "invalid-registration"
  | "account-exists"
  | "invalid-credentials"
  | "invalid-reset-code"
  | "reset-expired"
  | "reset-attempts-exhausted"
  | "invalid-password"
  | "invalid-care-request"
  | "storage-unavailable";

export class CustomerSimulationError extends Error {
  readonly code: CustomerSimulationErrorCode;

  constructor(code: CustomerSimulationErrorCode) {
    super(code);
    this.name = "CustomerSimulationError";
    this.code = code;
  }
}

interface CustomerSimulationDependencies {
  getStorage: () => Storage;
  now: () => number;
  randomUUID: () => string;
}

interface StoredProfile extends CustomerSession {
  version: 1;
  normalizedEmail: string;
  passwordSalt: string;
  passwordDigest: string;
}

interface StoredSession extends CustomerSession {
  version: 1;
}

interface StoredReset {
  version: 1;
  id: string;
  normalizedEmail: string;
  code: string;
  expiresAt: number;
  attempts: number;
  eligible: boolean;
  resetToken?: string;
}

const PROFILE_KEY = "leangel-vonix-customer-profile-v1";
const SESSION_KEY = "leangel-vonix-customer-session-v1";
const RESET_KEY = "leangel-vonix-customer-reset-v1";
const RESET_TTL_MS = 10 * 60 * 1000;
const MAX_RESET_ATTEMPTS = 5;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CARE_TOPICS: readonly CustomerCareTopic[] = [
  "Product question",
  "Order question",
  "Return request",
  "Damaged, defective, or incorrect item",
  "Privacy request",
  "Accessibility feedback",
];
const credentialOperationTails = new WeakMap<Storage, Promise<void>>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isCustomerIdentity(value: Record<string, unknown>): boolean {
  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.firstName) &&
    isNonEmptyString(value.lastName) &&
    typeof value.email === "string" &&
    EMAIL_PATTERN.test(value.email)
  );
}

function isStoredProfile(value: unknown): value is StoredProfile {
  return (
    isRecord(value) &&
    value.version === 1 &&
    isCustomerIdentity(value) &&
    typeof value.normalizedEmail === "string" &&
    EMAIL_PATTERN.test(value.normalizedEmail) &&
    value.normalizedEmail === value.normalizedEmail.trim().toLowerCase() &&
    value.normalizedEmail === normalizeEmail(value.email as string) &&
    isNonEmptyString(value.passwordSalt) &&
    typeof value.passwordDigest === "string" &&
    /^[a-f0-9]{64}$/.test(value.passwordDigest)
  );
}

function isStoredSession(value: unknown): value is StoredSession {
  return isRecord(value) && value.version === 1 && isCustomerIdentity(value);
}

function isStoredReset(value: unknown): value is StoredReset {
  return (
    isRecord(value) &&
    value.version === 1 &&
    isNonEmptyString(value.id) &&
    typeof value.normalizedEmail === "string" &&
    EMAIL_PATTERN.test(value.normalizedEmail) &&
    value.normalizedEmail === value.normalizedEmail.trim().toLowerCase() &&
    typeof value.code === "string" &&
    /^\d{6}$/.test(value.code) &&
    typeof value.expiresAt === "number" &&
    Number.isFinite(value.expiresAt) &&
    typeof value.attempts === "number" &&
    Number.isInteger(value.attempts) &&
    value.attempts >= 0 &&
    value.attempts < MAX_RESET_ATTEMPTS &&
    typeof value.eligible === "boolean" &&
    (value.resetToken === undefined || isNonEmptyString(value.resetToken))
  );
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function isValidEmail(value: unknown): value is string {
  return typeof value === "string" && EMAIL_PATTERN.test(value.trim());
}

function publicSession(record: StoredProfile | StoredSession): CustomerSession {
  return {
    id: record.id,
    firstName: record.firstName,
    lastName: record.lastName,
    email: record.email,
  };
}

async function passwordDigest(salt: string, password: string): Promise<string> {
  const input = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", input);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export class LocalCustomerAdapter {
  private readonly dependencies: CustomerSimulationDependencies;

  constructor(dependencies: Partial<CustomerSimulationDependencies> = {}) {
    this.dependencies = {
      getStorage: dependencies.getStorage ?? (() => globalThis.sessionStorage),
      now: dependencies.now ?? (() => Date.now()),
      randomUUID: dependencies.randomUUID ?? (() => globalThis.crypto.randomUUID()),
    };
  }

  async register(input: RegistrationInput): Promise<CustomerSession> {
    return this.withCredentialOperation((storage) => this.performRegistration(input, storage));
  }

  private async performRegistration(input: RegistrationInput, storage: Storage): Promise<CustomerSession> {
    const existingProfile = this.readRecord(PROFILE_KEY, isStoredProfile, storage);
    if (existingProfile) throw new CustomerSimulationError("account-exists");

    if (
      !isNonEmptyString(input.firstName) ||
      !isNonEmptyString(input.lastName) ||
      !isValidEmail(input.email) ||
      typeof input.password !== "string" ||
      input.password.length < 8 ||
      input.password !== input.confirmPassword
    ) {
      throw new CustomerSimulationError("invalid-registration");
    }

    const session: CustomerSession = {
      id: this.dependencies.randomUUID(),
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      email: input.email.trim(),
    };
    const passwordSalt = this.dependencies.randomUUID();
    const profile: StoredProfile = {
      version: 1,
      ...session,
      normalizedEmail: normalizeEmail(input.email),
      passwordSalt,
      passwordDigest: await passwordDigest(passwordSalt, input.password),
    };

    const previousSession = this.readRawRecord(SESSION_KEY, storage);
    try {
      this.writeRecord(SESSION_KEY, { version: 1, ...session }, storage);
      this.writeRecord(PROFILE_KEY, profile, storage);
    } catch {
      try {
        this.restoreRawRecord(SESSION_KEY, previousSession, storage);
      } catch {
        // Preserve the original storage failure after best-effort rollback.
      }
      throw new CustomerSimulationError("storage-unavailable");
    }
    return session;
  }

  async login(input: LoginInput): Promise<CustomerSession> {
    return this.withCredentialOperation((storage) => this.performLogin(input, storage));
  }

  private async performLogin(input: LoginInput, storage: Storage): Promise<CustomerSession> {
    const profile = this.readRecord(PROFILE_KEY, isStoredProfile, storage);
    if (!profile || !isValidEmail(input.email) || typeof input.password !== "string") {
      throw new CustomerSimulationError("invalid-credentials");
    }

    const digest = await passwordDigest(profile.passwordSalt, input.password);
    if (profile.normalizedEmail !== normalizeEmail(input.email) || digest !== profile.passwordDigest) {
      throw new CustomerSimulationError("invalid-credentials");
    }

    const session = publicSession(profile);
    this.writeRecord(SESSION_KEY, { version: 1, ...session }, storage);
    return session;
  }

  async logout(): Promise<void> {
    await this.withCredentialOperation((storage) => this.removeRecord(SESSION_KEY, storage));
  }

  async getSession(): Promise<CustomerSession | null> {
    return this.withCredentialOperation((storage) => {
      const session = this.readRecord(SESSION_KEY, isStoredSession, storage);
      if (!session) return null;
      const profile = this.readRecord(PROFILE_KEY, isStoredProfile, storage);
      if (!profile || profile.id !== session.id || profile.normalizedEmail !== normalizeEmail(session.email)) {
        this.removeRecord(SESSION_KEY, storage);
        return null;
      }
      const canonicalSession = publicSession(profile);
      this.writeRecord(SESSION_KEY, { version: 1, ...canonicalSession }, storage);
      return canonicalSession;
    });
  }

  async requestPasswordReset(email: string): Promise<{ id: string; code: string; expiresAt: number }> {
    return this.withCredentialOperation((storage) => this.performPasswordResetRequest(email, storage));
  }

  private performPasswordResetRequest(email: string, storage: Storage): { id: string; code: string; expiresAt: number } {
    if (!isValidEmail(email)) throw new CustomerSimulationError("invalid-registration");

    const normalizedEmail = normalizeEmail(email);
    const profile = this.readRecord(PROFILE_KEY, isStoredProfile, storage);
    const id = this.dependencies.randomUUID();
    const codeSource = this.dependencies.randomUUID().replace(/[^a-fA-F0-9]/g, "").slice(0, 8);
    const code = (Number.parseInt(codeSource, 16) % 1_000_000).toString().padStart(6, "0");
    const expiresAt = this.dependencies.now() + RESET_TTL_MS;
    const reset: StoredReset = {
      version: 1,
      id,
      normalizedEmail,
      code,
      expiresAt,
      attempts: 0,
      eligible: profile?.normalizedEmail === normalizedEmail,
    };

    this.writeRecord(RESET_KEY, reset, storage);
    return { id, code, expiresAt };
  }

  async verifyResetCode(id: string, code: string): Promise<{ resetToken: string }> {
    return this.withCredentialOperation((storage) => this.performResetVerification(id, code, storage));
  }

  private performResetVerification(id: string, code: string, storage: Storage): { resetToken: string } {
    const reset = this.readRecord(RESET_KEY, isStoredReset, storage);
    if (!reset || reset.id !== id) throw new CustomerSimulationError("invalid-reset-code");
    if (this.dependencies.now() >= reset.expiresAt) {
      this.removeRecord(RESET_KEY, storage);
      throw new CustomerSimulationError("reset-expired");
    }
    if (reset.code !== code) {
      const attempts = reset.attempts + 1;
      if (attempts >= MAX_RESET_ATTEMPTS) {
        this.removeRecord(RESET_KEY, storage);
        throw new CustomerSimulationError("reset-attempts-exhausted");
      }
      this.writeRecord(RESET_KEY, { ...reset, attempts }, storage);
      throw new CustomerSimulationError("invalid-reset-code");
    }

    const resetToken = reset.resetToken ?? this.dependencies.randomUUID();
    this.writeRecord(RESET_KEY, { ...reset, resetToken }, storage);
    return { resetToken };
  }

  async updatePassword(resetToken: string, password: string): Promise<void> {
    await this.withCredentialOperation((storage) => this.performPasswordUpdate(resetToken, password, storage));
  }

  private async performPasswordUpdate(resetToken: string, password: string, storage: Storage): Promise<void> {
    if (typeof password !== "string" || password.length < 8) {
      throw new CustomerSimulationError("invalid-password");
    }

    const reset = this.readRecord(RESET_KEY, isStoredReset, storage);
    if (!reset || !reset.resetToken || reset.resetToken !== resetToken) {
      throw new CustomerSimulationError("invalid-reset-code");
    }
    if (this.dependencies.now() >= reset.expiresAt) {
      this.removeRecord(RESET_KEY, storage);
      throw new CustomerSimulationError("reset-expired");
    }

    let updatedProfile: StoredProfile | null = null;
    if (reset.eligible) {
      const profile = this.readRecord(PROFILE_KEY, isStoredProfile, storage);
      if (profile && profile.normalizedEmail === reset.normalizedEmail) {
        const passwordSalt = this.dependencies.randomUUID();
        updatedProfile = {
          ...profile,
          passwordSalt,
          passwordDigest: await passwordDigest(passwordSalt, password),
        };
      }
    }
    try {
      this.removeRecord(RESET_KEY, storage);
    } catch {
      throw new CustomerSimulationError("storage-unavailable");
    }
    if (updatedProfile) this.writeRecord(PROFILE_KEY, updatedProfile, storage);
  }

  async submitCareRequest(input: CareRequestInput): Promise<{ reference: string }> {
    const message = typeof input.message === "string" ? input.message.trim() : "";
    if (
      !isNonEmptyString(input.name) ||
      !isValidEmail(input.email) ||
      !CARE_TOPICS.includes(input.topic) ||
      message.length < 20 ||
      message.length > 1000
    ) {
      throw new CustomerSimulationError("invalid-care-request");
    }

    const referencePart = this.dependencies.randomUUID().replace(/[^a-fA-F0-9]/g, "").slice(0, 6).toUpperCase();
    return { reference: `CARE-${referencePart}` };
  }

  private readRecord<T>(key: string, isValid: (value: unknown) => value is T, storage?: Storage): T | null {
    return this.withStorage((storage) => {
      const raw = storage.getItem(key);
      if (raw === null) return null;
      try {
        const value: unknown = JSON.parse(raw);
        if (isValid(value)) return value;
      } catch {
        // Invalid data is removed below and treated as absent.
      }
      storage.removeItem(key);
      return null;
    }, storage);
  }

  private writeRecord(key: string, value: unknown, storage?: Storage): void {
    this.withStorage((storage) => storage.setItem(key, JSON.stringify(value)), storage);
  }

  private removeRecord(key: string, storage?: Storage): void {
    this.withStorage((storage) => storage.removeItem(key), storage);
  }

  private readRawRecord(key: string, storage: Storage): string | null {
    return this.withStorage((storage) => storage.getItem(key), storage);
  }

  private restoreRawRecord(key: string, value: string | null, storage: Storage): void {
    this.withStorage((storage) => {
      if (value === null) storage.removeItem(key);
      else storage.setItem(key, value);
    }, storage);
  }

  private storageIdentity(): Storage {
    return this.withStorage((storage) => {
      if (typeof storage !== "object" || storage === null) throw new Error("Invalid storage");
      return storage;
    });
  }

  private async withCredentialOperation<T>(operation: (storage: Storage) => T | Promise<T>): Promise<T> {
    const storage = this.storageIdentity();
    const previous = credentialOperationTails.get(storage) ?? Promise.resolve();
    let release!: () => void;
    const gate = new Promise<void>((resolve) => { release = resolve; });
    const tail = previous.catch(() => undefined).then(() => gate);
    credentialOperationTails.set(storage, tail);

    try {
      await previous.catch(() => undefined);
      return await operation(storage);
    } finally {
      release();
      if (credentialOperationTails.get(storage) === tail) credentialOperationTails.delete(storage);
    }
  }

  private withStorage<T>(operation: (storage: Storage) => T, storage?: Storage): T {
    try {
      return operation(storage ?? this.dependencies.getStorage());
    } catch {
      throw new CustomerSimulationError("storage-unavailable");
    }
  }
}

export const customerSimulation = new LocalCustomerAdapter();
