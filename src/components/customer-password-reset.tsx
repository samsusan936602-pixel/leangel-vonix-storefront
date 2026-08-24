"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { merchant } from "@/config/merchant";
import {
  CustomerSimulationError,
  customerSimulation,
  type LocalCustomerAdapter,
} from "@/lib/customer-simulation";

export type PasswordResetAdapter = Pick<
  LocalCustomerAdapter,
  "requestPasswordReset" | "verifyResetCode" | "updatePassword"
>;

interface ChallengeView {
  id: string;
  code: string;
  expiresAt: number;
  enteredCode: string;
  requiresRestart: boolean;
}

type PasswordField = "password" | "confirmPassword";
type PasswordFields = Record<PasswordField, string>;
type FieldErrors = Partial<Record<"email" | "verificationCode" | PasswordField, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const emptyPasswords: PasswordFields = { password: "", confirmPassword: "" };

function storageErrorMessage(): string {
  return "We couldn't prepare password recovery. Please try again.";
}

function passwordUpdateErrorMessage(): string {
  return "We couldn't update your password. Please try again.";
}

function StepStatus({ step }: { step: 1 | 2 | 3 }) {
  return <p className="eyebrow" role="status" aria-live="polite" aria-atomic="true">
    Step {step} of 3
  </p>;
}

export function CustomerPasswordReset({
  adapter = customerSimulation,
}: {
  adapter?: PasswordResetAdapter;
}) {
  const [email, setEmail] = useState("");
  const [challenge, setChallenge] = useState<ChallengeView | null>(null);
  const [verifiedToken, setVerifiedToken] = useState<string | null>(null);
  const [passwords, setPasswords] = useState<PasswordFields>(emptyPasswords);
  const [completed, setCompleted] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [isPending, setIsPending] = useState(false);
  const mountedRef = useRef(false);
  const operationRef = useRef(0);
  const submittingRef = useRef(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const verificationRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmationRef = useRef<HTMLInputElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const beginOperation = useCallback(() => ++operationRef.current, []);
  const isOperationActive = useCallback((operation: number) => (
    mountedRef.current && operationRef.current === operation
  ), []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      operationRef.current += 1;
      submittingRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (formError) alertRef.current?.focus();
  }, [formError]);

  const clearPending = (operation: number) => {
    if (!isOperationActive(operation)) return;
    submittingRef.current = false;
    setIsPending(false);
  };

  const setRestartRequired = (message: string) => {
    setVerifiedToken(null);
    setPasswords(emptyPasswords);
    setChallenge((current) => current ? { ...current, enteredCode: "", requiresRestart: true } : current);
    setFormError(message);
  };

  const handleEmailSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;
    if (!EMAIL_PATTERN.test(email.trim())) {
      setFieldErrors({ email: "Enter a valid email address." });
      setFormError("");
      emailRef.current?.focus();
      return;
    }

    submittingRef.current = true;
    setIsPending(true);
    setFieldErrors({});
    setFormError("");
    const operation = beginOperation();
    try {
      const result = await adapter.requestPasswordReset(email.trim());
      if (!isOperationActive(operation)) return;
      setChallenge({ ...result, enteredCode: "", requiresRestart: false });
    } catch {
      if (isOperationActive(operation)) setFormError(storageErrorMessage());
    } finally {
      clearPending(operation);
    }
  };

  const handleVerificationSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current || !challenge || challenge.requiresRestart) return;
    if (!/^\d{6}$/.test(challenge.enteredCode)) {
      setFieldErrors({ verificationCode: "Enter the six-digit verification code." });
      setFormError("");
      verificationRef.current?.focus();
      return;
    }

    submittingRef.current = true;
    setIsPending(true);
    setFieldErrors({});
    setFormError("");
    const operation = beginOperation();
    try {
      const result = await adapter.verifyResetCode(challenge.id, challenge.enteredCode);
      if (!isOperationActive(operation)) return;
      setVerifiedToken(result.resetToken);
      setChallenge((current) => current ? { ...current, enteredCode: "" } : current);
    } catch (error) {
      if (!isOperationActive(operation)) return;
      if (error instanceof CustomerSimulationError && error.code === "reset-expired") {
        setRestartRequired("This reset code has expired. Start again to prepare a new code.");
      } else if (error instanceof CustomerSimulationError && error.code === "reset-attempts-exhausted") {
        setRestartRequired("Too many incorrect attempts. Start again to prepare a new code.");
      } else if (error instanceof CustomerSimulationError && error.code === "storage-unavailable") {
        setFormError(storageErrorMessage());
      } else {
        setFormError("That verification code does not match. Try again.");
      }
    } finally {
      clearPending(operation);
    }
  };

  const updatePasswordField = (field: PasswordField, value: string) => {
    setPasswords((current) => ({ ...current, [field]: value }));
    if (fieldErrors[field]) setFieldErrors((current) => ({ ...current, [field]: undefined }));
    if (formError) setFormError("");
  };

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current || !verifiedToken) return;
    const nextErrors: FieldErrors = {};
    if (passwords.password.length < 8) nextErrors.password = "Use at least 8 characters.";
    if (passwords.confirmPassword !== passwords.password) nextErrors.confirmPassword = "Passwords must match.";
    setFieldErrors(nextErrors);
    setFormError("");
    if (nextErrors.password) {
      passwordRef.current?.focus();
      return;
    }
    if (nextErrors.confirmPassword) {
      confirmationRef.current?.focus();
      return;
    }

    submittingRef.current = true;
    setIsPending(true);
    const operation = beginOperation();
    try {
      await adapter.updatePassword(verifiedToken, passwords.password);
      if (!isOperationActive(operation)) return;
      setPasswords(emptyPasswords);
      setVerifiedToken(null);
      setChallenge(null);
      setCompleted(true);
    } catch (error) {
      if (!isOperationActive(operation)) return;
      if (error instanceof CustomerSimulationError && (
        error.code === "reset-expired" || error.code === "invalid-reset-code"
      )) {
        setRestartRequired("This reset request is no longer available. Start again to prepare a new code.");
      } else if (error instanceof CustomerSimulationError && error.code === "invalid-password") {
        setFieldErrors({ password: "Use at least 8 characters." });
        passwordRef.current?.focus();
      } else {
        setFormError(passwordUpdateErrorMessage());
      }
    } finally {
      clearPending(operation);
    }
  };

  const restart = () => {
    operationRef.current += 1;
    submittingRef.current = false;
    setIsPending(false);
    setChallenge(null);
    setVerifiedToken(null);
    setPasswords(emptyPasswords);
    setCompleted(false);
    setFieldErrors({});
    setFormError("");
    globalThis.setTimeout(() => emailRef.current?.focus(), 0);
  };

  const alert = formError
    ? <div ref={alertRef} className="auth-alert" role="alert" tabIndex={-1}>{formError}</div>
    : null;

  if (completed) {
    return <div className="auth-card">
      <p className="eyebrow">{merchant.brandName}</p>
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        Password recovery is complete.
      </p>
      <h1>Recovery complete</h1>
      <p>Return to sign in to continue.</p>
      <Link href="/account" className="button button-full">Return to sign in</Link>
    </div>;
  }

  if (verifiedToken) {
    return <div className="auth-card">
      <StepStatus step={3} />
      <h1>Choose a new password</h1>
      {alert}
      <form noValidate onSubmit={handlePasswordSubmit}>
        <div className="auth-field">
          <label htmlFor="password-reset-password">New password</label>
          <input
            id="password-reset-password"
            ref={passwordRef}
            name="password"
            type="password"
            autoComplete="new-password"
            value={passwords.password}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={fieldErrors.password ? "password-reset-password-error" : undefined}
            onChange={(event: ChangeEvent<HTMLInputElement>) => updatePasswordField("password", event.target.value)}
          />
          {fieldErrors.password && <p id="password-reset-password-error" className="field-error">{fieldErrors.password}</p>}
        </div>

        <div className="auth-field">
          <label htmlFor="password-reset-confirmPassword">Confirm new password</label>
          <input
            id="password-reset-confirmPassword"
            ref={confirmationRef}
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={passwords.confirmPassword}
            aria-invalid={Boolean(fieldErrors.confirmPassword)}
            aria-describedby={fieldErrors.confirmPassword ? "password-reset-confirmPassword-error" : undefined}
            onChange={(event: ChangeEvent<HTMLInputElement>) => updatePasswordField("confirmPassword", event.target.value)}
          />
          {fieldErrors.confirmPassword && <p id="password-reset-confirmPassword-error" className="field-error">{fieldErrors.confirmPassword}</p>}
        </div>

        <button className="button button-full" type="submit" disabled={isPending}>
          {isPending ? "Setting new password" : "Set new password"}
        </button>
      </form>
    </div>;
  }

  if (challenge) {
    return <div className="auth-card">
      <StepStatus step={2} />
      <h1>Enter verification code</h1>
      <p id="password-reset-code-help">Use this on-screen verification code to continue.</p>
      <p className="reset-code" data-testid="reset-verification-code">{challenge.code}</p>
      {alert}
      {challenge.requiresRestart
        ? <button className="button button-full" type="button" onClick={restart}>Start again</button>
        : <form noValidate onSubmit={handleVerificationSubmit}>
          <div className="auth-field">
            <label htmlFor="password-reset-verificationCode">Verification code</label>
            <input
              id="password-reset-verificationCode"
              ref={verificationRef}
              name="verificationCode"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={challenge.enteredCode}
              aria-invalid={Boolean(fieldErrors.verificationCode)}
              aria-describedby={fieldErrors.verificationCode
                ? "password-reset-code-help password-reset-verificationCode-error"
                : "password-reset-code-help"}
              onChange={(event: ChangeEvent<HTMLInputElement>) => {
                setChallenge((current) => current ? { ...current, enteredCode: event.target.value } : current);
                if (fieldErrors.verificationCode) {
                  setFieldErrors((current) => ({ ...current, verificationCode: undefined }));
                }
                if (formError) setFormError("");
              }}
            />
            {fieldErrors.verificationCode && <p id="password-reset-verificationCode-error" className="field-error">{fieldErrors.verificationCode}</p>}
          </div>
          <button className="button button-full" type="submit" disabled={isPending}>
            {isPending ? "Verifying code" : "Verify code"}
          </button>
        </form>}
    </div>;
  }

  return <div className="auth-card">
    <p className="eyebrow">{merchant.brandName}</p>
    <StepStatus step={1} />
    <h1>Reset your password</h1>
    {alert}
    <form noValidate onSubmit={handleEmailSubmit}>
      <div className="auth-field">
        <label htmlFor="password-reset-email">Email</label>
        <input
          id="password-reset-email"
          ref={emailRef}
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? "password-reset-email-error" : undefined}
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
            setEmail(event.target.value);
            if (fieldErrors.email) setFieldErrors((current) => ({ ...current, email: undefined }));
            if (formError) setFormError("");
          }}
        />
        {fieldErrors.email && <p id="password-reset-email-error" className="field-error">{fieldErrors.email}</p>}
      </div>
      <button className="button button-full" type="submit" disabled={isPending}>
        {isPending ? "Preparing reset code" : "Prepare reset code"}
      </button>
    </form>
  </div>;
}
