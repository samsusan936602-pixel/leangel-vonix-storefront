import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CustomerSimulationError,
  LocalCustomerAdapter,
  type CustomerCareTopic,
} from "./customer-simulation";

const PROFILE_KEY = "leangel-vonix-customer-profile-v1";
const SESSION_KEY = "leangel-vonix-customer-session-v1";
const RESET_KEY = "leangel-vonix-customer-reset-v1";

const UUIDS = [
  "11111111-1111-4111-8111-111111111111",
  "22222222-2222-4222-8222-222222222222",
  "33333333-3333-4333-8333-333333333333",
  "44444444-4444-4444-8444-444444444444",
  "55555555-5555-4555-8555-555555555555",
  "66666666-6666-4666-8666-666666666666",
  "77777777-7777-4777-8777-777777777777",
  "88888888-8888-4888-8888-888888888888",
];

const validRegistration = {
  firstName: "  River ",
  lastName: " Stone  ",
  email: "  River.Stone@Example.COM ",
  password: "old-password",
  confirmPassword: "old-password",
};

function createAdapter(options: { now?: () => number; uuids?: string[]; storage?: Storage } = {}) {
  const uuids = [...(options.uuids ?? UUIDS)];
  return new LocalCustomerAdapter({
    getStorage: () => options.storage ?? sessionStorage,
    now: options.now ?? (() => 1_800_000_000_000),
    randomUUID: () => {
      const uuid = uuids.shift();
      if (!uuid) throw new Error("Test UUID sequence exhausted");
      return uuid;
    },
  });
}

class FailureStorage implements Storage {
  failSessionSet = false;
  failResetRemove = false;
  failProfileSet = false;
  failProfileRemove = false;
  failSessionRemove = false;
  removeResetThenThrow = false;
  profileSetCalls = 0;
  sessionRemoveCalls = 0;
  resetRemoveCalls = 0;

  constructor(private readonly backing: Storage) {}

  get length() { return this.backing.length; }
  clear() { this.backing.clear(); }
  getItem(key: string) { return this.backing.getItem(key); }
  key(index: number) { return this.backing.key(index); }
  setItem(key: string, value: string) {
    if (key === PROFILE_KEY) this.profileSetCalls += 1;
    if (this.failSessionSet && key === SESSION_KEY) throw new DOMException("denied", "SecurityError");
    if (this.failProfileSet && key === PROFILE_KEY) throw new DOMException("denied", "SecurityError");
    this.backing.setItem(key, value);
  }
  removeItem(key: string) {
    if (key === SESSION_KEY) this.sessionRemoveCalls += 1;
    if (key === RESET_KEY) this.resetRemoveCalls += 1;
    if (this.failProfileRemove && key === PROFILE_KEY) throw new DOMException("denied", "SecurityError");
    if (this.failSessionRemove && key === SESSION_KEY) throw new DOMException("denied", "SecurityError");
    if (this.removeResetThenThrow && key === RESET_KEY) {
      this.backing.removeItem(key);
      throw new DOMException("denied", "SecurityError");
    }
    if (this.failResetRemove && key === RESET_KEY) throw new DOMException("denied", "SecurityError");
    this.backing.removeItem(key);
  }
}

async function expectCode(action: () => unknown | Promise<unknown>, code: CustomerSimulationError["code"]) {
  try {
    await action();
    throw new Error(`Expected ${code}`);
  } catch (error) {
    expect(error).toBeInstanceOf(CustomerSimulationError);
    expect((error as CustomerSimulationError).code).toBe(code);
  }
}

describe("LocalCustomerAdapter", () => {
  beforeEach(() => sessionStorage.clear());
  afterEach(() => {
    sessionStorage.clear();
    vi.restoreAllMocks();
  });

  it("registers and signs in while preserving the trimmed visible email and never storing plaintext passwords", async () => {
    const adapter = createAdapter();

    const session = await adapter.register(validRegistration);

    expect(session).toEqual({
      id: UUIDS[0],
      firstName: "River",
      lastName: "Stone",
      email: "River.Stone@Example.COM",
    });
    expect(await adapter.getSession()).toEqual(session);
    expect(JSON.parse(sessionStorage.getItem(SESSION_KEY)!)).toEqual({ version: 1, ...session });

    const profileValue = sessionStorage.getItem(PROFILE_KEY);
    expect(profileValue).not.toBeNull();
    expect(profileValue).not.toContain(validRegistration.password);
    expect(profileValue).not.toContain("confirmPassword");
    expect(JSON.parse(profileValue!)).toMatchObject({
      version: 1,
      ...session,
      normalizedEmail: "river.stone@example.com",
      passwordSalt: UUIDS[1],
      passwordDigest: expect.stringMatching(/^[a-f0-9]{64}$/),
    });

    await adapter.logout();
    await expect(adapter.login({ email: " RIVER.STONE@example.com ", password: "old-password" })).resolves.toEqual(session);
  });

  it("logs out without deleting the profile and rejects every login mismatch generically", async () => {
    const adapter = createAdapter();
    await adapter.register(validRegistration);

    await adapter.logout();

    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();
    expect(sessionStorage.getItem(PROFILE_KEY)).not.toBeNull();
    await expectCode(() => adapter.login({ email: "unknown@example.com", password: "old-password" }), "invalid-credentials");
    await expectCode(() => adapter.login({ email: validRegistration.email, password: "wrong-password" }), "invalid-credentials");
    expect(await adapter.getSession()).toBeNull();
  });

  it("returns canonical profile identity when bound session display fields are tampered", async () => {
    const adapter = createAdapter();
    const canonical = await adapter.register(validRegistration);
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({
      version: 1,
      ...canonical,
      firstName: "Mallory",
      lastName: "Changed",
      email: "RIVER.STONE@example.com",
    }));

    expect(await adapter.getSession()).toEqual(canonical);
  });

  it("rejects a second registration without overwriting the existing account", async () => {
    const adapter = createAdapter();
    await adapter.register(validRegistration);
    const originalProfile = sessionStorage.getItem(PROFILE_KEY);

    await expectCode(
      () => adapter.register({ ...validRegistration, email: "different@example.com" }),
      "account-exists",
    );

    expect(sessionStorage.getItem(PROFILE_KEY)).toBe(originalProfile);
  });

  it("returns a Promise from every public adapter method", async () => {
    const adapter = createAdapter();

    const registration = adapter.register(validRegistration);
    expect(registration).toBeInstanceOf(Promise);
    await registration;

    const currentSession = adapter.getSession();
    expect(currentSession).toBeInstanceOf(Promise);
    await currentSession;

    const logout = adapter.logout();
    expect(logout).toBeInstanceOf(Promise);
    await logout;

    const login = adapter.login({ email: validRegistration.email, password: validRegistration.password });
    expect(login).toBeInstanceOf(Promise);
    await login;

    const challenge = adapter.requestPasswordReset(validRegistration.email);
    expect(challenge).toBeInstanceOf(Promise);
    const challengeResult = await challenge;

    const verification = adapter.verifyResetCode(challengeResult.id, challengeResult.code);
    expect(verification).toBeInstanceOf(Promise);
    const { resetToken } = await verification;

    const passwordUpdate = adapter.updatePassword(resetToken, "new-password");
    expect(passwordUpdate).toBeInstanceOf(Promise);
    await passwordUpdate;

    const careRequest = adapter.submitCareRequest({
      name: "River Stone",
      email: "river@example.com",
      topic: "Product question",
      message: "Please share more details about this handcrafted item.",
    });
    expect(careRequest).toBeInstanceOf(Promise);
    await careRequest;
  });

  it("serializes concurrent registrations so the first account wins without overwrite", async () => {
    const adapter = createAdapter();
    const firstInput = { ...validRegistration, email: "first@example.com" };
    const secondInput = { ...validRegistration, email: "second@example.com" };

    const results = await Promise.allSettled([
      adapter.register(firstInput),
      adapter.register(secondInput),
    ]);

    expect(results[0]).toMatchObject({
      status: "fulfilled",
      value: { email: "first@example.com" },
    });
    expect(results[1]).toMatchObject({
      status: "rejected",
      reason: expect.objectContaining({ code: "account-exists" }),
    });
    expect(results.filter(({ status }) => status === "fulfilled")).toHaveLength(1);
    expect(results.filter(({ status }) => status === "rejected")).toHaveLength(1);

    await adapter.logout();
    await expect(adapter.login({ email: firstInput.email, password: firstInput.password })).resolves.toMatchObject({
      email: "first@example.com",
    });
    await expectCode(
      () => adapter.login({ email: secondInput.email, password: secondInput.password }),
      "invalid-credentials",
    );
  });

  it("serializes concurrent registrations across adapters sharing the same session storage", async () => {
    const firstAdapter = createAdapter();
    const secondAdapter = createAdapter();
    const firstInput = { ...validRegistration, email: "first-shared@example.com" };
    const secondInput = { ...validRegistration, email: "second-shared@example.com" };

    const results = await Promise.allSettled([
      firstAdapter.register(firstInput),
      secondAdapter.register(secondInput),
    ]);

    expect(results[0]).toMatchObject({
      status: "fulfilled",
      value: { email: "first-shared@example.com" },
    });
    expect(results[1]).toMatchObject({
      status: "rejected",
      reason: expect.objectContaining({ code: "account-exists" }),
    });
    expect(results.filter(({ status }) => status === "fulfilled")).toHaveLength(1);
    expect(results.filter(({ status }) => status === "rejected")).toHaveLength(1);

    await firstAdapter.logout();
    await expect(firstAdapter.login({ email: firstInput.email, password: firstInput.password })).resolves.toMatchObject({
      email: "first-shared@example.com",
    });
    await expectCode(
      () => secondAdapter.login({ email: secondInput.email, password: secondInput.password }),
      "invalid-credentials",
    );
  });

  it("rolls back a new profile when writing the registration session fails", async () => {
    const storage = new FailureStorage(sessionStorage);
    const adapter = createAdapter({ storage });
    storage.failSessionSet = true;

    await expectCode(() => adapter.register(validRegistration), "storage-unavailable");

    expect(sessionStorage.getItem(PROFILE_KEY)).toBeNull();
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();
    storage.failSessionSet = false;
    await expect(adapter.register(validRegistration)).resolves.toMatchObject({
      email: "River.Stone@Example.COM",
    });
  });

  it("releases the shared credential lock after a failed registration", async () => {
    const firstAdapter = createAdapter();
    const secondAdapter = createAdapter();

    const results = await Promise.allSettled([
      firstAdapter.register({ ...validRegistration, password: "short", confirmPassword: "short" }),
      secondAdapter.register(validRegistration),
    ]);

    expect(results[0]).toMatchObject({
      status: "rejected",
      reason: expect.objectContaining({ code: "invalid-registration" }),
    });
    expect(results[1]).toMatchObject({ status: "fulfilled", value: { email: "River.Stone@Example.COM" } });
  });

  it("remains retryable when registration write and cleanup both fail", async () => {
    const storage = new FailureStorage(sessionStorage);
    const adapter = createAdapter({ storage });
    storage.failProfileSet = true;
    storage.failSessionRemove = true;

    await expectCode(() => adapter.register(validRegistration), "storage-unavailable");
    expect(sessionStorage.getItem(PROFILE_KEY)).toBeNull();
    expect(storage.profileSetCalls).toBe(1);
    expect(storage.sessionRemoveCalls).toBe(1);
    await expectCode(() => adapter.getSession(), "storage-unavailable");

    storage.failProfileSet = false;
    storage.failSessionRemove = false;
    expect(await adapter.getSession()).toBeNull();
    await expect(adapter.register(validRegistration)).resolves.toMatchObject({
      email: "River.Stone@Example.COM",
    });
  });

  it.each([
    [{ ...validRegistration, firstName: " " }, "blank first name"],
    [{ ...validRegistration, lastName: "" }, "blank last name"],
    [{ ...validRegistration, email: "not-an-email" }, "invalid email"],
    [{ ...validRegistration, password: "short", confirmPassword: "short" }, "short password"],
    [{ ...validRegistration, confirmPassword: "does-not-match" }, "mismatched confirmation"],
  ])("rejects invalid registration input: %s", async (input) => {
    const adapter = createAdapter();

    await expectCode(() => adapter.register(input), "invalid-registration");
    expect(sessionStorage.getItem(PROFILE_KEY)).toBeNull();
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();
  });

  it("resets a known account and invalidates the former password", async () => {
    const adapter = createAdapter();
    await adapter.register(validRegistration);
    await adapter.logout();

    const challenge = await adapter.requestPasswordReset("RIVER.STONE@example.com");
    expect(challenge).toEqual({
      id: UUIDS[2],
      code: "324612",
      expiresAt: 1_800_000_600_000,
    });
    const { resetToken } = await adapter.verifyResetCode(challenge.id, challenge.code);
    await adapter.updatePassword(resetToken, "new-password");

    expect(sessionStorage.getItem(RESET_KEY)).toBeNull();
    await expectCode(() => adapter.login({ email: validRegistration.email, password: "old-password" }), "invalid-credentials");
    await expect(adapter.login({ email: validRegistration.email, password: "new-password" })).resolves.toMatchObject({
      email: "River.Stone@Example.COM",
    });
  });

  it("returns an identical visible reset challenge for an unknown account and never creates one", async () => {
    const known = createAdapter();
    await known.register(validRegistration);
    await known.logout();
    const knownChallenge = await known.requestPasswordReset(validRegistration.email);

    sessionStorage.clear();
    const unknown = createAdapter({ uuids: UUIDS.slice(2) });
    const unknownChallenge = await unknown.requestPasswordReset("unknown@example.com");

    expect(unknownChallenge).toEqual(knownChallenge);
    const { resetToken } = await unknown.verifyResetCode(unknownChallenge.id, unknownChallenge.code);
    await unknown.updatePassword(resetToken, "new-password");
    expect(sessionStorage.getItem(PROFILE_KEY)).toBeNull();
    expect(sessionStorage.getItem(RESET_KEY)).toBeNull();
    await expectCode(() => unknown.login({ email: "unknown@example.com", password: "new-password" }), "invalid-credentials");
  });

  it("counts invalid reset codes, exhausts on the fifth attempt, and removes the challenge", async () => {
    const exact = createAdapter();
    const exactChallenge = await exact.requestPasswordReset("unknown@example.com");
    for (let attempt = 1; attempt <= 4; attempt += 1) {
      await expectCode(
        () => exact.verifyResetCode(exactChallenge.id, "000000"),
        "invalid-reset-code",
      );
      expect(JSON.parse(sessionStorage.getItem(RESET_KEY)!)).toMatchObject({ attempts: attempt });
    }
    await expect(exact.verifyResetCode(exactChallenge.id, "000000")).rejects.toMatchObject(
      { code: "reset-attempts-exhausted" },
    );
    expect(sessionStorage.getItem(RESET_KEY)).toBeNull();
  });

  it("expires at the exact boundary and cleans up expired and completed challenges", async () => {
    let now = 10_000;
    const adapter = createAdapter({ now: () => now });
    const expired = await adapter.requestPasswordReset("unknown@example.com");
    now = expired.expiresAt;

    await expect(adapter.verifyResetCode(expired.id, expired.code)).rejects.toMatchObject(
      { code: "reset-expired" },
    );
    expect(sessionStorage.getItem(RESET_KEY)).toBeNull();

    now += 1;
    const completed = await adapter.requestPasswordReset("unknown@example.com");
    const { resetToken } = await adapter.verifyResetCode(completed.id, completed.code);
    await adapter.updatePassword(resetToken, "valid-password");
    expect(sessionStorage.getItem(RESET_KEY)).toBeNull();
    await expectCode(() => adapter.updatePassword(resetToken, "another-password"), "invalid-reset-code");
  });

  it("rejects invalid new passwords without consuming a verified challenge", async () => {
    const adapter = createAdapter();
    const challenge = await adapter.requestPasswordReset("unknown@example.com");
    const { resetToken } = await adapter.verifyResetCode(challenge.id, challenge.code);

    await expectCode(() => adapter.updatePassword(resetToken, "short"), "invalid-password");
    expect(sessionStorage.getItem(RESET_KEY)).not.toBeNull();
  });

  it("rolls back a password change when consuming the reset token fails", async () => {
    const storage = new FailureStorage(sessionStorage);
    const adapter = createAdapter({ storage });
    await adapter.register(validRegistration);
    await adapter.logout();
    const challenge = await adapter.requestPasswordReset(validRegistration.email);
    const { resetToken } = await adapter.verifyResetCode(challenge.id, challenge.code);
    const resetBeforeUpdate = sessionStorage.getItem(RESET_KEY);
    storage.failResetRemove = true;

    await expectCode(() => adapter.updatePassword(resetToken, "new-password"), "storage-unavailable");

    storage.failResetRemove = false;
    expect(sessionStorage.getItem(RESET_KEY)).toBe(resetBeforeUpdate);
    await expect(adapter.login({ email: validRegistration.email, password: validRegistration.password })).resolves.toBeDefined();
    await expectCode(
      () => adapter.login({ email: validRegistration.email, password: "new-password" }),
      "invalid-credentials",
    );
    await expect(adapter.updatePassword(resetToken, "new-password")).resolves.toBeUndefined();
    await expect(adapter.login({ email: validRegistration.email, password: "new-password" })).resolves.toBeDefined();
  });

  it("keeps the old digest safe when reset removal mutates storage and then throws", async () => {
    const storage = new FailureStorage(sessionStorage);
    const adapter = createAdapter({ storage });
    await adapter.register(validRegistration);
    await adapter.logout();
    const challenge = await adapter.requestPasswordReset(validRegistration.email);
    const { resetToken } = await adapter.verifyResetCode(challenge.id, challenge.code);
    storage.removeResetThenThrow = true;

    await expectCode(() => adapter.updatePassword(resetToken, "unsafe-new-password"), "storage-unavailable");

    storage.removeResetThenThrow = false;
    expect(storage.resetRemoveCalls).toBe(1);
    expect(sessionStorage.getItem(RESET_KEY)).toBeNull();
    await expect(adapter.login({ email: validRegistration.email, password: validRegistration.password })).resolves.toBeDefined();
    await expectCode(
      () => adapter.login({ email: validRegistration.email, password: "unsafe-new-password" }),
      "invalid-credentials",
    );
  });

  it("keeps the old password and consumes the reset when profile commit fails", async () => {
    const storage = new FailureStorage(sessionStorage);
    const adapter = createAdapter({
      storage,
      uuids: [
        ...UUIDS,
        "99999999-9999-4999-8999-999999999999",
        "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      ],
    });
    await adapter.register(validRegistration);
    await adapter.logout();
    const challenge = await adapter.requestPasswordReset(validRegistration.email);
    const { resetToken } = await adapter.verifyResetCode(challenge.id, challenge.code);
    const profileSetCallsBeforeUpdate = storage.profileSetCalls;
    storage.failProfileSet = true;

    await expectCode(() => adapter.updatePassword(resetToken, "uncommitted-password"), "storage-unavailable");

    storage.failProfileSet = false;
    expect(storage.profileSetCalls).toBe(profileSetCallsBeforeUpdate + 1);
    expect(storage.resetRemoveCalls).toBe(1);
    expect(sessionStorage.getItem(RESET_KEY)).toBeNull();
    await expect(adapter.login({ email: validRegistration.email, password: validRegistration.password })).resolves.toBeDefined();
    await expectCode(
      () => adapter.login({ email: validRegistration.email, password: "uncommitted-password" }),
      "invalid-credentials",
    );
    await expectCode(() => adapter.updatePassword(resetToken, "uncommitted-password"), "invalid-reset-code");

    const retryChallenge = await adapter.requestPasswordReset(validRegistration.email);
    const retryVerification = await adapter.verifyResetCode(retryChallenge.id, retryChallenge.code);
    await expect(adapter.updatePassword(retryVerification.resetToken, "committed-password")).resolves.toBeUndefined();
  });

  it("queues a new reset behind an in-flight password update so the new challenge survives", async () => {
    const updateAdapter = createAdapter();
    const resetAdapter = createAdapter({ uuids: UUIDS.slice(5) });
    await updateAdapter.register(validRegistration);
    const challenge = await updateAdapter.requestPasswordReset(validRegistration.email);
    const { resetToken } = await updateAdapter.verifyResetCode(challenge.id, challenge.code);
    const originalDigest = globalThis.crypto.subtle.digest.bind(globalThis.crypto.subtle);
    let releaseDigest: (() => void) | undefined;
    vi.spyOn(globalThis.crypto.subtle, "digest").mockImplementation((algorithm, data) => new Promise((resolve, reject) => {
      releaseDigest = () => { originalDigest(algorithm, data).then(resolve, reject); };
    }));

    const update = updateAdapter.updatePassword(resetToken, "race-new-password");
    await vi.waitFor(() => expect(releaseDigest).toBeTypeOf("function"));
    const newChallengePromise = resetAdapter.requestPasswordReset(validRegistration.email);
    releaseDigest!();
    await update;
    const newChallenge = await newChallengePromise;

    expect(JSON.parse(sessionStorage.getItem(RESET_KEY)!)).toMatchObject({ id: newChallenge.id });
    await expect(resetAdapter.verifyResetCode(newChallenge.id, newChallenge.code)).resolves.toHaveProperty("resetToken");
  });

  it("queues reset verification behind an in-flight update and rejects the consumed challenge", async () => {
    const updateAdapter = createAdapter();
    const verifyAdapter = createAdapter();
    await updateAdapter.register(validRegistration);
    const challenge = await updateAdapter.requestPasswordReset(validRegistration.email);
    const { resetToken } = await updateAdapter.verifyResetCode(challenge.id, challenge.code);
    const originalDigest = globalThis.crypto.subtle.digest.bind(globalThis.crypto.subtle);
    let releaseDigest: (() => void) | undefined;
    vi.spyOn(globalThis.crypto.subtle, "digest").mockImplementation((algorithm, data) => new Promise((resolve, reject) => {
      releaseDigest = () => { originalDigest(algorithm, data).then(resolve, reject); };
    }));

    const update = updateAdapter.updatePassword(resetToken, "race-new-password");
    await vi.waitFor(() => expect(releaseDigest).toBeTypeOf("function"));
    const verifications = Array.from({ length: 5 }, () => verifyAdapter.verifyResetCode(challenge.id, "000000"));
    const verificationResultsPromise = Promise.allSettled(verifications);
    releaseDigest!();

    await expect(update).resolves.toBeUndefined();
    const verificationResults = await verificationResultsPromise;
    expect(verificationResults).toHaveLength(5);
    for (const result of verificationResults) {
      expect(result).toMatchObject({
        status: "rejected",
        reason: expect.objectContaining({ code: "invalid-reset-code" }),
      });
    }
    expect(sessionStorage.getItem(RESET_KEY)).toBeNull();
  });

  it("consumes one reset token only once across concurrent password updates", async () => {
    const firstAdapter = createAdapter();
    const secondAdapter = createAdapter({ uuids: UUIDS.slice(5) });
    await firstAdapter.register(validRegistration);
    const challenge = await firstAdapter.requestPasswordReset(validRegistration.email);
    const { resetToken } = await firstAdapter.verifyResetCode(challenge.id, challenge.code);

    const results = await Promise.allSettled([
      firstAdapter.updatePassword(resetToken, "first-new-password"),
      secondAdapter.updatePassword(resetToken, "second-new-password"),
    ]);

    expect(results[0]).toMatchObject({ status: "fulfilled" });
    expect(results[1]).toMatchObject({
      status: "rejected",
      reason: expect.objectContaining({ code: "invalid-reset-code" }),
    });
    expect(sessionStorage.getItem(RESET_KEY)).toBeNull();
    await expect(firstAdapter.login({ email: validRegistration.email, password: "first-new-password" })).resolves.toBeDefined();
    await expectCode(
      () => secondAdapter.login({ email: validRegistration.email, password: "second-new-password" }),
      "invalid-credentials",
    );
  });

  it("orders login after a queued password update so old credentials cannot authenticate", async () => {
    const updateAdapter = createAdapter();
    const loginAdapter = createAdapter({ uuids: UUIDS.slice(5) });
    await updateAdapter.register(validRegistration);
    const challenge = await updateAdapter.requestPasswordReset(validRegistration.email);
    const { resetToken } = await updateAdapter.verifyResetCode(challenge.id, challenge.code);

    const results = await Promise.allSettled([
      updateAdapter.updatePassword(resetToken, "queued-new-password"),
      loginAdapter.login({ email: validRegistration.email, password: validRegistration.password }),
    ]);

    expect(results[0]).toMatchObject({ status: "fulfilled" });
    expect(results[1]).toMatchObject({
      status: "rejected",
      reason: expect.objectContaining({ code: "invalid-credentials" }),
    });
    await expect(loginAdapter.login({ email: validRegistration.email, password: "queued-new-password" })).resolves.toBeDefined();
  });

  it.each([
    ["malformed JSON", "{"],
    ["invalid shape", JSON.stringify({ version: 1, id: 12 })],
  ])("removes %s profile records and permits registration", async (_label, raw) => {
    sessionStorage.setItem(PROFILE_KEY, raw);
    const adapter = createAdapter();

    expect(await adapter.getSession()).toBeNull();
    await expect(adapter.register(validRegistration)).resolves.toBeDefined();
    expect(JSON.parse(sessionStorage.getItem(PROFILE_KEY)!)).toMatchObject({
      normalizedEmail: "river.stone@example.com",
    });
  });

  it.each([
    ["malformed JSON", "{"],
    ["invalid shape", JSON.stringify({ version: 1, id: 12 })],
  ])("removes %s session records without returning unvalidated data", async (_label, raw) => {
    sessionStorage.setItem(SESSION_KEY, raw);
    const adapter = createAdapter();

    expect(await adapter.getSession()).toBeNull();
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();
  });

  it.each([
    ["malformed JSON", "{"],
    ["invalid shape", JSON.stringify({ version: 1, id: 12 })],
  ])("removes %s reset records and rejects verification", async (_label, raw) => {
    sessionStorage.setItem(RESET_KEY, raw);
    const adapter = createAdapter();

    await expectCode(() => adapter.verifyResetCode("challenge", "123456"), "invalid-reset-code");
    expect(sessionStorage.getItem(RESET_KEY)).toBeNull();
  });

  it("validates care requests, creates distinct references, and retains no message or history", async () => {
    const adapter = createAdapter();
    const topics: CustomerCareTopic[] = [
      "Product question",
      "Order question",
      "Return request",
      "Damaged, defective, or incorrect item",
      "Privacy request",
      "Accessibility feedback",
    ];
    const validCare = {
      name: "River Stone",
      email: "river@example.com",
      topic: topics[0],
      message: "Please share more details about this handcrafted item.",
    };

    await expect(adapter.submitCareRequest(validCare)).resolves.toEqual({ reference: "CARE-111111" });
    await expect(adapter.submitCareRequest({ ...validCare, topic: topics[5] })).resolves.toEqual({ reference: "CARE-222222" });
    expect(sessionStorage.length).toBe(0);

    await expect(adapter.submitCareRequest({ ...validCare, name: " " })).rejects.toMatchObject(
      { code: "invalid-care-request" },
    );
    await expect(adapter.submitCareRequest({ ...validCare, email: "invalid" })).rejects.toMatchObject(
      { code: "invalid-care-request" },
    );
    await expect(adapter.submitCareRequest({ ...validCare, topic: "Billing" as CustomerCareTopic })).rejects.toMatchObject(
      { code: "invalid-care-request" },
    );
    await expect(adapter.submitCareRequest({ ...validCare, message: "too short" })).rejects.toMatchObject(
      { code: "invalid-care-request" },
    );
    await expect(adapter.submitCareRequest({ ...validCare, message: "x".repeat(1001) })).rejects.toMatchObject(
      { code: "invalid-care-request" },
    );

    for (let index = 0; index < sessionStorage.length; index += 1) {
      const key = sessionStorage.key(index)!;
      const value = sessionStorage.getItem(key)!;
      expect(`${key}:${value}`).not.toContain(validCare.message);
      expect(key.toLowerCase()).not.toContain("history");
      expect(key.toLowerCase()).not.toContain("care");
    }
  });

  it("maps denied storage access to storage-unavailable", async () => {
    const denied = new LocalCustomerAdapter({
      getStorage: () => {
        throw new DOMException("denied", "SecurityError");
      },
      now: () => 0,
      randomUUID: () => UUIDS[0],
    });

    await expectCode(() => denied.getSession(), "storage-unavailable");
    await expectCode(() => denied.register(validRegistration), "storage-unavailable");
  });

  it("removes an inconsistent stored profile instead of trusting it", async () => {
    sessionStorage.setItem(PROFILE_KEY, JSON.stringify({
      version: 1,
      id: "stored-id",
      firstName: "Stored",
      lastName: "Customer",
      email: "visible@example.com",
      normalizedEmail: "different@example.com",
      passwordSalt: UUIDS[0],
      passwordDigest: "0".repeat(64),
    }));
    const adapter = createAdapter();

    await expect(adapter.register(validRegistration)).resolves.toMatchObject({ email: "River.Stone@Example.COM" });
    expect(JSON.parse(sessionStorage.getItem(PROFILE_KEY)!)).toMatchObject({
      normalizedEmail: "river.stone@example.com",
    });
  });

  it("never calls fetch for customer, reset, or care operations", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const adapter = createAdapter();
    await adapter.register(validRegistration);
    await adapter.logout();
    await adapter.login({ email: validRegistration.email, password: validRegistration.password });
    const challenge = await adapter.requestPasswordReset(validRegistration.email);
    const { resetToken } = await adapter.verifyResetCode(challenge.id, challenge.code);
    await adapter.updatePassword(resetToken, "new-password");
    await adapter.submitCareRequest({
      name: "River Stone",
      email: "river@example.com",
      topic: "Product question",
      message: "Please share more details about this handcrafted item.",
    });

    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
