"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { merchant } from "@/config/merchant";
import {
  CustomerSimulationError,
  customerSimulation,
  type CustomerSession,
} from "@/lib/customer-simulation";

type AuthMode = "login" | "register";
type AuthField = "firstName" | "lastName" | "email" | "password" | "confirmPassword";
type AuthFields = Record<AuthField, string>;
type AuthErrors = Partial<Record<AuthField, string>>;

const initialFields: AuthFields = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const fieldOrder: Record<AuthMode, AuthField[]> = {
  login: ["email", "password"],
  register: ["firstName", "lastName", "email", "password", "confirmPassword"],
};

function validateFields(mode: AuthMode, fields: AuthFields): AuthErrors {
  const errors: AuthErrors = {};

  if (mode === "register" && !fields.firstName.trim()) errors.firstName = "Enter your first name.";
  if (mode === "register" && !fields.lastName.trim()) errors.lastName = "Enter your last name.";
  if (!EMAIL_PATTERN.test(fields.email.trim())) errors.email = "Enter a valid email address.";
  if (!fields.password) errors.password = "Enter your password.";
  else if (mode === "register" && fields.password.length < 8) errors.password = "Use at least 8 characters.";
  if (mode === "register" && fields.confirmPassword !== fields.password) {
    errors.confirmPassword = "Passwords must match.";
  }

  return errors;
}

function adapterErrorMessage(mode: AuthMode, error: unknown): string {
  if (error instanceof CustomerSimulationError && error.code === "storage-unavailable") {
    return "We couldn't access account details. Please try again.";
  }
  if (mode === "login") return "Unable to sign in with those details";
  return "Unable to create an account with those details. Please review them and try again.";
}

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [fields, setFields] = useState(initialFields);
  const [errors, setErrors] = useState<AuthErrors>({});
  const [session, setSession] = useState<CustomerSession | null>(null);
  const [isRestoring, setIsRestoring] = useState(mode === "login");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const submittingRef = useRef(false);
  const mountedRef = useRef(false);
  const operationRef = useRef(0);
  const formErrorRef = useRef<HTMLDivElement>(null);
  const refs = useRef<Partial<Record<AuthField, HTMLInputElement | null>>>({});
  const beginOperation = useCallback(() => ++operationRef.current, []);
  const isOperationActive = useCallback((operation: number) => (
    mountedRef.current && operationRef.current === operation
  ), []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      operationRef.current += 1;
    };
  }, []);

  useEffect(() => {
    submittingRef.current = false;
    setIsSubmitting(false);
    return () => {
      operationRef.current += 1;
      submittingRef.current = false;
    };
  }, [mode]);

  useEffect(() => {
    if (mode !== "login") {
      setIsRestoring(false);
      return;
    }
    const operation = beginOperation();
    setIsRestoring(true);

    customerSimulation.getSession()
      .then((restoredSession) => {
        if (isOperationActive(operation)) setSession(restoredSession);
      })
      .catch((error: unknown) => {
        if (isOperationActive(operation)) setFormError(adapterErrorMessage(mode, error));
      })
      .finally(() => {
        if (isOperationActive(operation)) setIsRestoring(false);
      });

    return () => {
      if (operationRef.current === operation) operationRef.current += 1;
    };
  }, [beginOperation, isOperationActive, mode]);

  useEffect(() => {
    if (formError) formErrorRef.current?.focus();
  }, [formError]);

  const updateField = (field: AuthField, value: string) => {
    setFields((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const fieldProps = (field: AuthField) => ({
    value: fields[field],
    onChange: (event: ChangeEvent<HTMLInputElement>) => updateField(field, event.target.value),
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `auth-${field}-error` : undefined,
  });

  const errorFor = (field: AuthField) => errors[field]
    ? <p id={`auth-${field}-error`} className="field-error">{errors[field]}</p>
    : null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const nextErrors = validateFields(mode, fields);
    setErrors(nextErrors);
    setFormError("");
    const firstInvalid = fieldOrder[mode].find((field) => nextErrors[field]);
    if (firstInvalid) {
      refs.current[firstInvalid]?.focus();
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    const operation = beginOperation();
    try {
      const nextSession = mode === "register"
        ? await customerSimulation.register(fields)
        : await customerSimulation.login({ email: fields.email, password: fields.password });
      if (!isOperationActive(operation)) return;
      setFields((current) => ({ ...current, password: "", confirmPassword: "" }));
      setSession(nextSession);
      router.replace("/account");
    } catch (error) {
      if (isOperationActive(operation)) setFormError(adapterErrorMessage(mode, error));
    } finally {
      if (isOperationActive(operation)) {
        submittingRef.current = false;
        setIsSubmitting(false);
      }
    }
  };

  const handleLogout = async () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    setFormError("");
    const operation = beginOperation();
    try {
      await customerSimulation.logout();
      if (!isOperationActive(operation)) return;
      setSession(null);
      setFields(initialFields);
    } catch (error) {
      if (isOperationActive(operation)) setFormError(adapterErrorMessage(mode, error));
    } finally {
      if (isOperationActive(operation)) {
        submittingRef.current = false;
        setIsSubmitting(false);
      }
    }
  };

  if (mode === "login" && session) {
    return <div className="auth-card">
      <p className="eyebrow">{merchant.brandName}</p>
      <h1>Welcome, {session.firstName}</h1>
      {formError && <div ref={formErrorRef} className="auth-alert" role="alert" tabIndex={-1}>{formError}</div>}
      <div className="auth-profile">
        <p>{session.firstName} {session.lastName}</p>
        <p>{session.email}</p>
      </div>
      <button className="button button-full" type="button" disabled={isSubmitting} onClick={handleLogout}>
        {isSubmitting ? "Signing out" : "Sign out"}
      </button>
      <Link href="/contact" className="text-link">Contact Customer Care</Link>
    </div>;
  }

  return <div className="auth-card">
    <p className="eyebrow">{merchant.brandName}</p>
    <h1>{mode === "login" ? "Welcome back" : "Create account"}</h1>
    {isRestoring && <p role="status">Loading account details.</p>}
    {!isRestoring && <form noValidate onSubmit={handleSubmit}>
      {formError && <div ref={formErrorRef} className="auth-alert" role="alert" tabIndex={-1}>{formError}</div>}
      {mode === "register" && <>
        <div className="auth-field">
          <label htmlFor="auth-firstName">First name</label>
          <input
            id="auth-firstName"
            name="firstName"
            ref={(element) => { refs.current.firstName = element; }}
            autoComplete="given-name"
            {...fieldProps("firstName")}
          />
          {errorFor("firstName")}
        </div>

        <div className="auth-field">
          <label htmlFor="auth-lastName">Last name</label>
          <input
            id="auth-lastName"
            name="lastName"
            ref={(element) => { refs.current.lastName = element; }}
            autoComplete="family-name"
            {...fieldProps("lastName")}
          />
          {errorFor("lastName")}
        </div>
      </>}

      <div className="auth-field">
        <label htmlFor={`auth-${mode}-email`}>Email</label>
        <input
          id={`auth-${mode}-email`}
          name="email"
          ref={(element) => { refs.current.email = element; }}
          type="email"
          autoComplete="email"
          {...fieldProps("email")}
        />
        {errorFor("email")}
      </div>

      <div className="auth-field">
        <label htmlFor={`auth-${mode}-password`}>Password</label>
        <input
          id={`auth-${mode}-password`}
          name="password"
          ref={(element) => { refs.current.password = element; }}
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          {...fieldProps("password")}
        />
        {errorFor("password")}
      </div>

      {mode === "register" && <>
        <div className="auth-field">
          <label htmlFor="auth-confirmPassword">Confirm password</label>
          <input
            id="auth-confirmPassword"
            name="confirmPassword"
            ref={(element) => { refs.current.confirmPassword = element; }}
            type="password"
            autoComplete="new-password"
            {...fieldProps("confirmPassword")}
          />
          {errorFor("confirmPassword")}
        </div>
      </>}

      <button className="button button-full" type="submit" disabled={isSubmitting}>
        {isSubmitting ? (mode === "login" ? "Signing in" : "Creating account") : (mode === "login" ? "Sign in" : "Create account")}
      </button>
    </form>}
    {mode === "login"
      ? <div className="auth-links"><Link href="/forgot-password" className="text-link">Forgot password?</Link><Link href="/register" className="text-link">Create an account</Link></div>
      : <p className="auth-links">Already have a profile? <Link href="/account" className="text-link">Sign in</Link></p>}
  </div>;
}
