import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ContactPage from "@/app/contact/page";
import {
  CustomerSimulationError,
  LocalCustomerAdapter,
  type CustomerSession,
} from "@/lib/customer-simulation";
import {
  CustomerCareForm,
  type CustomerCareAdapter,
} from "./customer-care-form";

Object.assign(globalThis, { React });

const session: CustomerSession = {
  id: "customer-1",
  firstName: "River",
  lastName: "Stone",
  email: "River@example.com",
};

const validRequest = {
  name: "River Stone",
  email: "river@example.com",
  topic: "Product question" as const,
  message: "Please help me choose the appropriate kit.",
};

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

function createAdapter(overrides: Partial<CustomerCareAdapter> = {}): CustomerCareAdapter {
  return {
    getSession: vi.fn().mockResolvedValue(null),
    submitCareRequest: vi.fn().mockResolvedValue({ reference: "CARE-ABC123" }),
    ...overrides,
  };
}

function fillRequest(values = validRequest) {
  fireEvent.change(screen.getByRole("textbox", { name: "Name" }), { target: { value: values.name } });
  fireEvent.change(screen.getByRole("textbox", { name: "Email" }), { target: { value: values.email } });
  fireEvent.change(screen.getByRole("combobox", { name: "Topic" }), { target: { value: values.topic } });
  fireEvent.change(screen.getByRole("textbox", { name: "Message" }), { target: { value: values.message } });
}

function expectGroupedField(control: HTMLElement) {
  const group = control.closest(".auth-field");
  expect(group).toBeInTheDocument();
  expect(group?.querySelector(`label[for="${control.id}"]`)).toBeInTheDocument();
  for (const id of (control.getAttribute("aria-describedby") ?? "").split(" ").filter((value) => value.endsWith("-error"))) {
    expect(group?.querySelector(`[id="${id}"]`)).toBeInTheDocument();
  }
}

describe("CustomerCareForm", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders a blank signed-out form with stable field semantics", async () => {
    render(<CustomerCareForm adapter={createAdapter()} />);

    const name = screen.getByRole("textbox", { name: "Name" });
    const email = screen.getByRole("textbox", { name: "Email" });
    const topic = screen.getByRole("combobox", { name: "Topic" });
    const message = screen.getByRole("textbox", { name: "Message" });
    await waitFor(() => expect(name).toHaveValue(""));
    expect(email).toHaveValue("");
    expect(topic).toHaveValue("");
    expect(message).toHaveValue("");
    expect(name).toHaveAttribute("name", "name");
    expect(name).toHaveAttribute("autocomplete", "name");
    expect(email).toHaveAttribute("name", "email");
    expect(email).toHaveAttribute("autocomplete", "email");
    expect(topic).toHaveAttribute("name", "topic");
    expect(message).toHaveAttribute("name", "message");
  });

  it("prefills a signed-in name and email while leaving both fields editable", async () => {
    const adapter = createAdapter({ getSession: vi.fn().mockResolvedValue(session) });
    render(<CustomerCareForm adapter={adapter} />);

    expect(await screen.findByDisplayValue("River Stone")).toBeInTheDocument();
    const email = screen.getByRole("textbox", { name: "Email" });
    expect(email).toHaveValue("River@example.com");
    fireEvent.change(email, { target: { value: "new@example.com" } });
    expect(email).toHaveValue("new@example.com");
    expect(email).not.toBeDisabled();
  });

  it("does not let a late prefill overwrite fields the visitor already edited", async () => {
    const prefill = deferred<CustomerSession | null>();
    const adapter = createAdapter({ getSession: vi.fn(() => prefill.promise) });
    render(<CustomerCareForm adapter={adapter} />);
    const name = screen.getByRole("textbox", { name: "Name" });
    const email = screen.getByRole("textbox", { name: "Email" });
    fireEvent.change(name, { target: { value: "Edited Name" } });

    await act(async () => prefill.resolve(session));

    expect(name).toHaveValue("Edited Name");
    expect(email).toHaveValue("River@example.com");
  });

  it("focuses the first invalid field and associates every displayed field error", async () => {
    render(<CustomerCareForm adapter={createAdapter()} />);
    fireEvent.click(screen.getByRole("button", { name: "Prepare request" }));

    expect(await screen.findByText("Enter your name.")).toBeInTheDocument();
    const name = screen.getByRole("textbox", { name: "Name" });
    expect(name).toHaveFocus();
    expect(name).toHaveAttribute("aria-describedby", "customer-care-name-error");
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveAttribute(
      "aria-describedby",
      "customer-care-email-error",
    );
    expect(screen.getByRole("combobox", { name: "Topic" })).toHaveAttribute(
      "aria-describedby",
      "customer-care-topic-error",
    );
    expect(screen.getByRole("textbox", { name: "Message" })).toHaveAttribute(
      "aria-describedby",
      "customer-care-message-help customer-care-message-error",
    );
  });

  it("groups every care label, control, and displayed error", async () => {
    render(<CustomerCareForm adapter={createAdapter()} />);
    fireEvent.click(screen.getByRole("button", { name: "Prepare request" }));
    await screen.findByText("Enter your name.");

    for (const control of [
      screen.getByRole("textbox", { name: "Name" }),
      screen.getByRole("textbox", { name: "Email" }),
      screen.getByRole("combobox", { name: "Topic" }),
      screen.getByRole("textbox", { name: "Message" }),
    ]) {
      expectGroupedField(control);
    }
  });

  it("offers exactly the six supported Customer Care topics", () => {
    render(<CustomerCareForm adapter={createAdapter()} />);
    const topic = screen.getByRole("combobox", { name: "Topic" });
    const options = within(topic).getAllByRole("option");
    expect(options[0]).toBeDisabled();
    expect(Array.from(options)
      .filter((option) => option.getAttribute("value"))
      .map((option) => option.textContent)).toEqual([
      "Product question",
      "Order question",
      "Return request",
      "Damaged, defective, or incorrect item",
      "Privacy request",
      "Accessibility feedback",
    ]);
  });

  it.each([
    ["short", "1234567890123456789", "Enter a message between 20 and 1000 characters."],
    ["long", "x".repeat(1001), "Enter a message between 20 and 1000 characters."],
  ])("rejects a %s message outside the 20 to 1000 character range", async (_name, message, expected) => {
    const adapter = createAdapter();
    render(<CustomerCareForm adapter={adapter} />);
    fillRequest({ ...validRequest, message });
    fireEvent.click(screen.getByRole("button", { name: "Prepare request" }));

    expect(await screen.findByText(expected)).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Message" })).toHaveFocus();
    expect(adapter.submitCareRequest).not.toHaveBeenCalled();
  });

  it("prevents duplicate submission and exposes a pending label", async () => {
    const request = deferred<{ reference: string }>();
    const adapter = createAdapter({ submitCareRequest: vi.fn(() => request.promise) });
    render(<CustomerCareForm adapter={adapter} />);
    fillRequest();
    const submit = screen.getByRole("button", { name: "Prepare request" });

    fireEvent.click(submit);
    fireEvent.click(submit);

    expect(adapter.submitCareRequest).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Preparing request" })).toBeDisabled();
    await act(async () => request.resolve({ reference: "CARE-ABC123" }));
    expect(await screen.findByRole("heading", { name: "Request ready" })).toBeInTheDocument();
  });

  it("shows only a short-lived CARE reference and a call action after success", async () => {
    const adapter = createAdapter();
    render(<CustomerCareForm adapter={adapter} />);
    fillRequest();
    fireEvent.click(screen.getByRole("button", { name: "Prepare request" }));

    const status = await screen.findByRole("status");
    expect(within(status).getByText("Customer Care reference CARE-ABC123")).toHaveClass("eyebrow");
    expect(within(status).getByRole("heading", { name: "Request ready" })).toBeInTheDocument();
    expect(status).toHaveTextContent("Call Customer Care with this reference and your product or order details.");
    expect(within(status).getByRole("link", { name: "Call Customer Care" })).toHaveAttribute(
      "href",
      "tel:+18186499363",
    );
    expect(within(status).getByRole("button", { name: "Start another request" })).toBeInTheDocument();
    expect(status.textContent).not.toMatch(/Recent requests|submitted|received|sent|ticket|queued|assigned|response time|support hours|email/i);
    expect(status.querySelector("ul, ol")).not.toBeInTheDocument();
  });

  it("does not persist the request body or create request history", async () => {
    const adapter = new LocalCustomerAdapter({
      randomUUID: () => "abcdef12-3456-4789-8abc-def012345678",
    });
    sessionStorage.setItem("unrelated", "keep");
    render(<CustomerCareForm adapter={adapter} />);
    fillRequest();
    fireEvent.click(screen.getByRole("button", { name: "Prepare request" }));

    expect(await screen.findByText("Customer Care reference CARE-ABCDEF")).toBeInTheDocument();
    const stored = JSON.stringify(sessionStorage);
    expect(stored).not.toContain(validRequest.message);
    expect(stored).not.toMatch(/recentRequests|care-request|CARE-ABCDEF/i);
    expect(sessionStorage.getItem("unrelated")).toBe("keep");
  });

  it("starts another request by clearing only component state", async () => {
    const adapter = createAdapter({ getSession: vi.fn().mockResolvedValue(session) });
    sessionStorage.setItem("unrelated", "keep");
    render(<CustomerCareForm adapter={adapter} />);
    await screen.findByDisplayValue("River Stone");
    fireEvent.change(screen.getByRole("combobox", { name: "Topic" }), { target: { value: validRequest.topic } });
    fireEvent.change(screen.getByRole("textbox", { name: "Message" }), { target: { value: validRequest.message } });
    fireEvent.click(screen.getByRole("button", { name: "Prepare request" }));
    fireEvent.click(await screen.findByRole("button", { name: "Start another request" }));

    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("");
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveValue("");
    expect(screen.getByRole("combobox", { name: "Topic" })).toHaveValue("");
    expect(screen.getByRole("textbox", { name: "Message" })).toHaveValue("");
    expect(adapter.getSession).toHaveBeenCalledTimes(1);
    expect(sessionStorage.getItem("unrelated")).toBe("keep");
  });

  it("silently treats prefill storage failure as signed out and still prepares a request", async () => {
    const adapter = createAdapter({
      getSession: vi.fn().mockRejectedValue(new CustomerSimulationError("storage-unavailable")),
    });
    render(<CustomerCareForm adapter={adapter} />);
    await waitFor(() => expect(adapter.getSession).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    fillRequest();
    fireEvent.click(screen.getByRole("button", { name: "Prepare request" }));

    expect(await screen.findByRole("heading", { name: "Request ready" })).toBeInTheDocument();
    expect(adapter.submitCareRequest).toHaveBeenCalledWith(validRequest);
  });

  it("shows a focused neutral and recoverable alert when preparation fails", async () => {
    const adapter = createAdapter({
      submitCareRequest: vi.fn()
        .mockRejectedValueOnce(new CustomerSimulationError("invalid-care-request"))
        .mockResolvedValueOnce({ reference: "CARE-ABC123" }),
    });
    render(<CustomerCareForm adapter={adapter} />);
    fillRequest();
    fireEvent.click(screen.getByRole("button", { name: "Prepare request" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("We couldn't prepare your request. Please review the details and try again.");
    await waitFor(() => expect(alert).toHaveFocus());
    expect(alert).not.toHaveTextContent(/invalid-care-request|storage-unavailable|submitted|ticket/i);
    expect(screen.getByRole("button", { name: "Prepare request" })).not.toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Prepare request" }));
    expect(await screen.findByRole("heading", { name: "Request ready" })).toBeInTheDocument();
  });

  it("ignores a late prefill once submission has started", async () => {
    const prefill = deferred<CustomerSession | null>();
    const request = deferred<{ reference: string }>();
    const adapter = createAdapter({
      getSession: vi.fn(() => prefill.promise),
      submitCareRequest: vi.fn(() => request.promise),
    });
    render(<CustomerCareForm adapter={adapter} />);
    fillRequest();
    fireEvent.click(screen.getByRole("button", { name: "Prepare request" }));
    await act(async () => prefill.resolve(session));

    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue(validRequest.name);
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveValue(validRequest.email);
    await act(async () => request.resolve({ reference: "CARE-ABC123" }));
  });

  it("keeps an in-flight submission active when a new adapter starts a new prefill", async () => {
    const request = deferred<{ reference: string }>();
    const firstAdapter = createAdapter({ submitCareRequest: vi.fn(() => request.promise) });
    const secondAdapter = createAdapter({
      submitCareRequest: vi.fn().mockResolvedValue({ reference: "CARE-NEW456" }),
    });
    const { rerender } = render(<CustomerCareForm adapter={firstAdapter} />);
    fillRequest();
    fireEvent.click(screen.getByRole("button", { name: "Prepare request" }));
    expect(screen.getByRole("button", { name: "Preparing request" })).toBeDisabled();

    rerender(<CustomerCareForm adapter={secondAdapter} />);
    await act(async () => request.resolve({ reference: "CARE-OLD123" }));

    expect(await screen.findByText("Customer Care reference CARE-OLD123")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Start another request" }));
    fillRequest();
    fireEvent.click(screen.getByRole("button", { name: "Prepare request" }));
    expect(await screen.findByText("Customer Care reference CARE-NEW456")).toBeInTheDocument();
    expect(firstAdapter.submitCareRequest).toHaveBeenCalledTimes(1);
    expect(secondAdapter.submitCareRequest).toHaveBeenCalledTimes(1);
  });

  it("releases pending state after an in-flight submission rejects across an adapter change", async () => {
    const request = deferred<{ reference: string }>();
    const firstAdapter = createAdapter({ submitCareRequest: vi.fn(() => request.promise) });
    const secondAdapter = createAdapter({
      submitCareRequest: vi.fn().mockResolvedValue({ reference: "CARE-RETRY1" }),
    });
    const { rerender } = render(<CustomerCareForm adapter={firstAdapter} />);
    fillRequest();
    fireEvent.click(screen.getByRole("button", { name: "Prepare request" }));
    rerender(<CustomerCareForm adapter={secondAdapter} />);

    await act(async () => request.reject(new CustomerSimulationError("storage-unavailable")));

    await waitFor(async () => expect(await screen.findByRole("alert")).toHaveFocus());
    expect(screen.getByRole("button", { name: "Prepare request" })).not.toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Prepare request" }));
    expect(await screen.findByText("Customer Care reference CARE-RETRY1")).toBeInTheDocument();
    expect(secondAdapter.submitCareRequest).toHaveBeenCalledTimes(1);
  });

  it("ignores a stale prefill result after the adapter changes", async () => {
    const stalePrefill = deferred<CustomerSession | null>();
    const firstAdapter = createAdapter({ getSession: vi.fn(() => stalePrefill.promise) });
    const freshSession: CustomerSession = {
      id: "customer-2",
      firstName: "Avery",
      lastName: "Brooks",
      email: "Avery@example.com",
    };
    const secondAdapter = createAdapter({ getSession: vi.fn().mockResolvedValue(freshSession) });
    const { rerender } = render(<CustomerCareForm adapter={firstAdapter} />);
    rerender(<CustomerCareForm adapter={secondAdapter} />);
    expect(await screen.findByDisplayValue("Avery Brooks")).toBeInTheDocument();

    await act(async () => stalePrefill.resolve(session));

    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Avery Brooks");
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveValue("Avery@example.com");
  });

  it("is composed after the phone link and before the existing topics on Contact", () => {
    const { container } = render(<ContactPage />);
    const phone = screen.getByRole("link", { name: "(818) 649-9363" });
    expect(screen.getByRole("link", { name: "support@voneliace.com" })).toHaveAttribute("href", "mailto:support@voneliace.com");
    const form = container.querySelector("form");
    const topics = container.querySelector(".contact-topics");
    expect(form).toBeInTheDocument();
    expect(phone.compareDocumentPosition(form!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(form!.compareDocumentPosition(topics!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(container).toHaveTextContent("LEANGEL VONIX INC");
    expect(container).toHaveTextContent("909 Nocturne Dr, Salt Lake City, UT 84116, United States");
    expect(container).toHaveTextContent("Serving customers in United States.");
  });
});
