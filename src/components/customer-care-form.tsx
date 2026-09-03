"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { merchantPhoneHref } from "@/config/merchant";
import {
  customerSimulation,
  type CustomerCareTopic,
  type LocalCustomerAdapter,
} from "@/lib/customer-simulation";

export type CustomerCareAdapter = Pick<
  LocalCustomerAdapter,
  "getSession" | "submitCareRequest"
>;

type CareField = "name" | "email" | "topic" | "message";
type CareFields = Record<CareField, string>;
type CareErrors = Partial<Record<CareField, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const emptyFields: CareFields = { name: "", email: "", topic: "", message: "" };
const fieldOrder: CareField[] = ["name", "email", "topic", "message"];
const careTopics: readonly CustomerCareTopic[] = [
  "Product question",
  "Order question",
  "Return request",
  "Damaged, defective, or incorrect item",
  "Privacy request",
  "Accessibility feedback",
];

function validateFields(fields: CareFields): CareErrors {
  const errors: CareErrors = {};
  if (!fields.name.trim()) errors.name = "Enter your name.";
  if (!EMAIL_PATTERN.test(fields.email.trim())) errors.email = "Enter a valid email address.";
  if (!careTopics.includes(fields.topic as CustomerCareTopic)) errors.topic = "Choose a topic.";
  const messageLength = fields.message.trim().length;
  if (messageLength < 20 || messageLength > 1000) {
    errors.message = "Enter a message between 20 and 1000 characters.";
  }
  return errors;
}

export function CustomerCareForm({
  adapter = customerSimulation,
}: {
  adapter?: CustomerCareAdapter;
}) {
  const [fields, setFields] = useState<CareFields>(emptyFields);
  const [errors, setErrors] = useState<CareErrors>({});
  const [formError, setFormError] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [reference, setReference] = useState("");
  const mountedRef = useRef(false);
  const prefillOperationRef = useRef(0);
  const submitOperationRef = useRef(0);
  const submittingRef = useRef(false);
  const dirtyRef = useRef({ name: false, email: false });
  const fieldRefs = useRef<Partial<Record<CareField, HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null>>>({});
  const alertRef = useRef<HTMLDivElement>(null);
  const beginPrefillOperation = useCallback(() => ++prefillOperationRef.current, []);
  const isPrefillOperationActive = useCallback((operation: number) => (
    mountedRef.current && prefillOperationRef.current === operation
  ), []);
  const beginSubmitOperation = useCallback(() => ++submitOperationRef.current, []);
  const isSubmitOperationActive = useCallback((operation: number) => (
    mountedRef.current && submitOperationRef.current === operation
  ), []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      prefillOperationRef.current += 1;
      submitOperationRef.current += 1;
      submittingRef.current = false;
    };
  }, []);

  useEffect(() => {
    const operation = beginPrefillOperation();
    adapter.getSession()
      .then((session) => {
        if (!session || !isPrefillOperationActive(operation)) return;
        setFields((current) => ({
          ...current,
          name: dirtyRef.current.name ? current.name : `${session.firstName} ${session.lastName}`,
          email: dirtyRef.current.email ? current.email : session.email,
        }));
      })
      .catch(() => {
        // Prefill is optional; storage failure leaves the signed-out form available.
      });

    return () => {
      if (prefillOperationRef.current === operation) prefillOperationRef.current += 1;
    };
  }, [adapter, beginPrefillOperation, isPrefillOperationActive]);

  useEffect(() => {
    if (formError) alertRef.current?.focus();
  }, [formError]);

  const updateField = (field: CareField, value: string) => {
    if (field === "name" || field === "email") dirtyRef.current[field] = true;
    setFields((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
    if (formError) setFormError("");
  };

  const describedBy = (field: CareField) => {
    const ids = [];
    if (field === "message") ids.push("customer-care-message-help");
    if (errors[field]) ids.push(`customer-care-${field}-error`);
    return ids.length ? ids.join(" ") : undefined;
  };

  const errorFor = (field: CareField) => errors[field]
    ? <p id={`customer-care-${field}-error`} className="field-error">{errors[field]}</p>
    : null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const nextErrors = validateFields(fields);
    setErrors(nextErrors);
    setFormError("");
    const firstInvalid = fieldOrder.find((field) => nextErrors[field]);
    if (firstInvalid) {
      fieldRefs.current[firstInvalid]?.focus();
      return;
    }

    submittingRef.current = true;
    setIsPending(true);
    prefillOperationRef.current += 1;
    const operation = beginSubmitOperation();
    try {
      const result = await adapter.submitCareRequest({
        name: fields.name.trim(),
        email: fields.email.trim(),
        topic: fields.topic as CustomerCareTopic,
        message: fields.message.trim(),
      });
      if (!isSubmitOperationActive(operation)) return;
      setFields(emptyFields);
      dirtyRef.current = { name: false, email: false };
      setReference(result.reference);
    } catch {
      if (isSubmitOperationActive(operation)) {
        setFormError("We couldn't prepare your request. Please review the details and try again.");
      }
    } finally {
      if (isSubmitOperationActive(operation)) {
        submittingRef.current = false;
        setIsPending(false);
      }
    }
  };

  const reset = () => {
    prefillOperationRef.current += 1;
    submitOperationRef.current += 1;
    submittingRef.current = false;
    setIsPending(false);
    setFields(emptyFields);
    dirtyRef.current = { name: false, email: false };
    setErrors({});
    setFormError("");
    setReference("");
  };

  if (reference) {
    return <div className="care-request-success" role="status">
      <p className="eyebrow">Customer Care reference {reference}</p>
      <h2>Request ready</h2>
      <p>Call Customer Care with this reference and your product or order details.</p>
      <a className="button" href={merchantPhoneHref()}>Call Customer Care</a>
      <button className="text-link" type="button" onClick={reset}>Start another request</button>
    </div>;
  }

  return <form className="customer-care-form" noValidate onSubmit={handleSubmit}>
    {formError && <div ref={alertRef} className="care-form-alert" role="alert" tabIndex={-1}>{formError}</div>}

    <div className="auth-field">
      <label htmlFor="customer-care-name">Name</label>
      <input
        id="customer-care-name"
        ref={(element) => { fieldRefs.current.name = element; }}
        name="name"
        autoComplete="name"
        value={fields.name}
        aria-invalid={Boolean(errors.name)}
        aria-describedby={describedBy("name")}
        onChange={(event: ChangeEvent<HTMLInputElement>) => updateField("name", event.target.value)}
      />
      {errorFor("name")}
    </div>

    <div className="auth-field">
      <label htmlFor="customer-care-email">Email</label>
      <input
        id="customer-care-email"
        ref={(element) => { fieldRefs.current.email = element; }}
        name="email"
        type="email"
        autoComplete="email"
        value={fields.email}
        aria-invalid={Boolean(errors.email)}
        aria-describedby={describedBy("email")}
        onChange={(event: ChangeEvent<HTMLInputElement>) => updateField("email", event.target.value)}
      />
      {errorFor("email")}
    </div>

    <div className="auth-field">
      <label htmlFor="customer-care-topic">Topic</label>
      <select
        id="customer-care-topic"
        ref={(element) => { fieldRefs.current.topic = element; }}
        name="topic"
        value={fields.topic}
        aria-invalid={Boolean(errors.topic)}
        aria-describedby={describedBy("topic")}
        onChange={(event: ChangeEvent<HTMLSelectElement>) => updateField("topic", event.target.value)}
      >
        <option value="" disabled>Choose a topic</option>
        {careTopics.map((topic) => <option key={topic} value={topic}>{topic}</option>)}
      </select>
      {errorFor("topic")}
    </div>

    <div className="auth-field">
      <label htmlFor="customer-care-message">Message</label>
      <textarea
        id="customer-care-message"
        ref={(element) => { fieldRefs.current.message = element; }}
        name="message"
        value={fields.message}
        aria-invalid={Boolean(errors.message)}
        aria-describedby={describedBy("message")}
        onChange={(event: ChangeEvent<HTMLTextAreaElement>) => updateField("message", event.target.value)}
      />
      <p id="customer-care-message-help">20 to 1000 characters.</p>
      {errorFor("message")}
    </div>

    <button className="button" type="submit" disabled={isPending}>
      {isPending ? "Preparing request" : "Prepare request"}
    </button>
  </form>;
}
