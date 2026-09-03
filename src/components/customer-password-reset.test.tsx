import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ForgotPasswordPage from "@/app/forgot-password/page";
import {
  CustomerSimulationError,
  LocalCustomerAdapter,
  customerSimulation,
} from "@/lib/customer-simulation";
import { CustomerPasswordReset, type PasswordResetAdapter } from "./customer-password-reset";

Object.assign(globalThis, { React });

const registration = {
  firstName: "River",
  lastName: "Stone",
  email: "River@example.com",
  password: "MakerPass8",
  confirmPassword: "MakerPass8",
};

const UUIDS = [
  "11111111-1111-4111-8111-111111111111",
  "22222222-2222-4222-8222-222222222222",
  "33333333-3333-4333-8333-333333333333",
  "44444444-4444-4444-8444-444444444444",
  "55555555-5555-4555-8555-555555555555",
  "66666666-6666-4666-8666-666666666666",
];

function createAdapter(now: () => number = () => 1_800_000_000_000) {
  const uuids = [...UUIDS];
  return new LocalCustomerAdapter({
    getStorage: () => sessionStorage,
    now,
    randomUUID: () => {
      const uuid = uuids.shift();
      if (!uuid) throw new Error("Test UUID sequence exhausted");
      return uuid;
    },
  });
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

function enterEmail(email = registration.email) {
  fireEvent.change(screen.getByRole("textbox", { name: "Email" }), { target: { value: email } });
}

async function prepareCode(email = registration.email) {
  enterEmail(email);
  fireEvent.click(screen.getByRole("button", { name: "Prepare reset code" }));
  await screen.findByText("Step 2 of 3");
  return screen.getByTestId("reset-verification-code").textContent!;
}

async function verifyDisplayedCode() {
  const code = screen.getByTestId("reset-verification-code").textContent!;
  fireEvent.change(screen.getByRole("textbox", { name: "Verification code" }), { target: { value: code } });
  fireEvent.click(screen.getByRole("button", { name: "Verify code" }));
  await screen.findByText("Step 3 of 3");
}

function enterNewPassword(password: string, confirmation = password) {
  fireEvent.change(screen.getByLabelText("New password"), { target: { value: password } });
  fireEvent.change(screen.getByLabelText("Confirm new password"), { target: { value: confirmation } });
}

function expectGroupedField(control: HTMLElement) {
  const group = control.closest(".auth-field");
  expect(group).toBeInTheDocument();
  expect(group?.querySelector(`label[for="${control.id}"]`)).toBeInTheDocument();
  for (const id of (control.getAttribute("aria-describedby") ?? "").split(" ").filter((value) => value.endsWith("-error"))) {
    expect(group?.querySelector(`[id="${id}"]`)).toBeInTheDocument();
  }
}

const unsupportedResetClaims = /browser-local|browser-session|sessionStorage|localStorage|email (?:was )?sent|account (?:found|not found|exists)|real backend|ready to use|new password (?:was )?updated/i;

function visitorFacingValues(container: HTMLElement): string[] {
  return [
    container.textContent ?? "",
    ...Array.from(container.querySelectorAll("[aria-label], [alt], [title], [placeholder]"), (node) =>
      ["aria-label", "alt", "title", "placeholder"].map((attribute) => node.getAttribute(attribute) ?? "").join(" ")),
  ];
}

function expectTruthfulResetSurface(container: HTMLElement) {
  visitorFacingValues(container).forEach((value) => expect(value).not.toMatch(unsupportedResetClaims));
}

describe("CustomerPasswordReset", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders the email step with stable field metadata and focuses invalid email", async () => {
    render(<CustomerPasswordReset />);

    expect(screen.getByText("Step 1 of 3")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Reset your password" })).toBeInTheDocument();
    const email = screen.getByRole("textbox", { name: "Email" });
    expect(email).toHaveAttribute("name", "email");
    expect(email).toHaveAttribute("autocomplete", "email");

    fireEvent.click(screen.getByRole("button", { name: "Prepare reset code" }));

    expect(await screen.findByText("Enter a valid email address.")).toBeInTheDocument();
    expect(email).toHaveFocus();
    expect(email).toHaveAttribute("aria-describedby", "password-reset-email-error");
  });

  it("keeps every step label, control, and displayed error in one field group", async () => {
    render(<CustomerPasswordReset adapter={createAdapter()} />);

    fireEvent.click(screen.getByRole("button", { name: "Prepare reset code" }));
    const email = await screen.findByRole("textbox", { name: "Email" });
    expectGroupedField(email);

    const code = await prepareCode();
    const verification = screen.getByRole("textbox", { name: "Verification code" });
    fireEvent.change(verification, { target: { value: "12" } });
    fireEvent.click(screen.getByRole("button", { name: "Verify code" }));
    await screen.findByText("Enter the six-digit verification code.");
    expectGroupedField(verification);

    fireEvent.change(verification, { target: { value: code } });
    fireEvent.click(screen.getByRole("button", { name: "Verify code" }));
    await screen.findByText("Step 3 of 3");
    fireEvent.change(screen.getByLabelText("Confirm new password"), { target: { value: "different" } });
    fireEvent.click(screen.getByRole("button", { name: "Set new password" }));
    await screen.findByText("Use at least 8 characters.");
    expectGroupedField(screen.getByLabelText("New password"));
    expectGroupedField(screen.getByLabelText("Confirm new password"));
  });

  it("announces each step and completion without making the form a live region", async () => {
    render(<CustomerPasswordReset adapter={createAdapter()} />);

    let status = screen.getByRole("status");
    expect(status).toHaveTextContent("Step 1 of 3");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status.querySelector("form")).not.toBeInTheDocument();

    await prepareCode();
    status = screen.getByRole("status");
    expect(status).toHaveTextContent("Step 2 of 3");
    expect(status.querySelector("form")).not.toBeInTheDocument();

    await verifyDisplayedCode();
    status = screen.getByRole("status");
    expect(status).toHaveTextContent("Step 3 of 3");
    expect(status.querySelector("form")).not.toBeInTheDocument();

    enterNewPassword("NewMaker8");
    fireEvent.click(screen.getByRole("button", { name: "Set new password" }));

    expect(await screen.findByRole("heading", { name: "Recovery complete" })).toBeInTheDocument();
    status = screen.getByRole("status");
    expect(status).toHaveTextContent("Password recovery is complete.");
    expect(status.querySelector("form")).not.toBeInTheDocument();
  });

  it("shows the exact six-digit on-screen code without unsupported claims", async () => {
    const { container } = render(<CustomerPasswordReset />);

    await prepareCode();

    expect(screen.getByTestId("reset-verification-code")).toHaveTextContent(/^\d{6}$/);
    expect(screen.getByText("Use this on-screen verification code to continue.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Verify code" })).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/email sent|browser-local|browser-session|sessionStorage|demo|account found|account not found/i);
  });

  it("keeps every dynamic recovery state free of unsupported customer-service claims", async () => {
    const { container } = render(<CustomerPasswordReset adapter={createAdapter()} />);
    expectTruthfulResetSurface(container);

    await prepareCode("unknown@example.com");
    expectTruthfulResetSurface(container);

    await verifyDisplayedCode();
    expectTruthfulResetSurface(container);

    enterNewPassword("NewMaker8");
    fireEvent.click(screen.getByRole("button", { name: "Set new password" }));
    expect(await screen.findByRole("heading", { name: "Recovery complete" })).toBeInTheDocument();
    expectTruthfulResetSurface(container);
  });

  it("focuses a wrong-code alert and preserves the active challenge", async () => {
    render(<CustomerPasswordReset adapter={createAdapter()} />);
    const code = await prepareCode();
    const verification = screen.getByRole("textbox", { name: "Verification code" });

    fireEvent.change(verification, { target: { value: code === "000000" ? "000001" : "000000" } });
    fireEvent.click(screen.getByRole("button", { name: "Verify code" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("That verification code does not match. Try again.");
    await waitFor(() => expect(alert).toHaveFocus());
    expect(screen.getByTestId("reset-verification-code")).toHaveTextContent(code);
    expect(screen.getByText("Step 2 of 3")).toBeInTheDocument();

    fireEvent.change(verification, { target: { value: code } });
    fireEvent.click(screen.getByRole("button", { name: "Verify code" }));
    expect(await screen.findByText("Step 3 of 3")).toBeInTheDocument();
  });

  it("requires a restart after an expired challenge", async () => {
    let now = 1_800_000_000_000;
    render(<CustomerPasswordReset adapter={createAdapter(() => now)} />);
    const code = await prepareCode();
    now += 10 * 60 * 1000;

    fireEvent.change(screen.getByRole("textbox", { name: "Verification code" }), { target: { value: code } });
    fireEvent.click(screen.getByRole("button", { name: "Verify code" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("This reset code has expired.");
    await waitFor(() => expect(alert).toHaveFocus());
    fireEvent.click(screen.getByRole("button", { name: "Start again" }));
    expect(screen.getByRole("button", { name: "Prepare reset code" })).toBeInTheDocument();
  });

  it("requires a restart after the fifth incorrect code", async () => {
    const adapter = createAdapter();
    const verify = vi.spyOn(adapter, "verifyResetCode");
    render(<CustomerPasswordReset adapter={adapter} />);
    const code = await prepareCode();
    const wrongCode = code === "000000" ? "000001" : "000000";

    for (let attempt = 1; attempt <= 5; attempt += 1) {
      const verification = screen.getByRole("textbox", { name: "Verification code" });
      fireEvent.change(verification, { target: { value: wrongCode } });
      fireEvent.click(screen.getByRole("button", { name: "Verify code" }));
      await waitFor(() => expect(verify).toHaveBeenCalledTimes(attempt));
      if (attempt < 5) {
        expect(await screen.findByRole("alert")).toHaveTextContent("That verification code does not match. Try again.");
        fireEvent.change(verification, { target: { value: "" } });
      }
    }

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Too many incorrect attempts.");
    await waitFor(() => expect(alert).toHaveFocus());
    expect(screen.getByRole("button", { name: "Start again" })).toBeInTheDocument();
  });

  it("advances to step three and validates both new-password fields", async () => {
    render(<CustomerPasswordReset adapter={createAdapter()} />);
    await prepareCode();
    await verifyDisplayedCode();

    const password = screen.getByLabelText("New password");
    const confirmation = screen.getByLabelText("Confirm new password");
    expect(password).toHaveAttribute("name", "password");
    expect(password).toHaveAttribute("autocomplete", "new-password");
    expect(confirmation).toHaveAttribute("name", "confirmPassword");
    expect(confirmation).toHaveAttribute("autocomplete", "new-password");

    fireEvent.click(screen.getByRole("button", { name: "Set new password" }));
    expect(await screen.findByText("Use at least 8 characters.")).toBeInTheDocument();
    expect(password).toHaveFocus();
    expect(password).toHaveAttribute("aria-describedby", "password-reset-password-error");

    enterNewPassword("NewMaker8", "Different8");
    fireEvent.click(screen.getByRole("button", { name: "Set new password" }));
    expect(await screen.findByText("Passwords must match.")).toBeInTheDocument();
    expect(confirmation).toHaveFocus();
    expect(confirmation).toHaveAttribute("aria-describedby", "password-reset-confirmPassword-error");
  });

  it("completes recovery, clears password fields, and updates an eligible account", async () => {
    const adapter = createAdapter();
    await adapter.register(registration);
    await adapter.logout();
    render(<CustomerPasswordReset adapter={adapter} />);
    await prepareCode();
    await verifyDisplayedCode();
    enterNewPassword("NewMaker8");

    fireEvent.click(screen.getByRole("button", { name: "Set new password" }));

    expect(await screen.findByRole("heading", { name: "Recovery complete" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Return to sign in" })).toHaveAttribute("href", "/account");
    expect(screen.queryByLabelText("New password")).not.toBeInTheDocument();
    await expect(adapter.login({ email: registration.email, password: registration.password }))
      .rejects.toMatchObject({ code: "invalid-credentials" });
    await expect(adapter.login({ email: registration.email, password: "NewMaker8" }))
      .resolves.toMatchObject({ email: registration.email });
  });

  it("shows the same recovery path for an unknown email without creating an account", async () => {
    const adapter = createAdapter();
    render(<CustomerPasswordReset adapter={adapter} />);
    await prepareCode("unknown@example.com");
    await verifyDisplayedCode();
    enterNewPassword("NewMaker8");
    fireEvent.click(screen.getByRole("button", { name: "Set new password" }));

    expect(await screen.findByRole("heading", { name: "Recovery complete" })).toBeInTheDocument();
    await expect(adapter.getSession()).resolves.toBeNull();
    await expect(adapter.login({ email: "unknown@example.com", password: "NewMaker8" }))
      .rejects.toMatchObject({ code: "invalid-credentials" });
  });

  it("renders identical neutral completion copy for known and unknown emails", async () => {
    const knownAdapter = createAdapter();
    await knownAdapter.register(registration);
    await knownAdapter.logout();
    const knownView = render(<CustomerPasswordReset adapter={knownAdapter} />);
    await prepareCode();
    await verifyDisplayedCode();
    enterNewPassword("NewMaker8");
    fireEvent.click(screen.getByRole("button", { name: "Set new password" }));
    expect(await screen.findByRole("heading", { name: "Recovery complete" })).toBeInTheDocument();
    const knownCompletion = visitorFacingValues(knownView.container);
    knownView.unmount();

    sessionStorage.clear();
    const unknownView = render(<CustomerPasswordReset adapter={createAdapter()} />);
    await prepareCode("unknown@example.com");
    await verifyDisplayedCode();
    enterNewPassword("NewMaker8");
    fireEvent.click(screen.getByRole("button", { name: "Set new password" }));
    expect(await screen.findByRole("heading", { name: "Recovery complete" })).toBeInTheDocument();
    const unknownCompletion = visitorFacingValues(unknownView.container);

    expect(unknownCompletion).toEqual(knownCompletion);
    expect(unknownView.container).toHaveTextContent("Return to sign in to continue.");
    expectTruthfulResetSurface(unknownView.container);
  });

  it("prevents duplicate request, verification, and password-update operations", async () => {
    const request = deferred<{ id: string; code: string; expiresAt: number }>();
    const verification = deferred<{ resetToken: string }>();
    const update = deferred<void>();
    const adapter: PasswordResetAdapter = {
      requestPasswordReset: vi.fn(() => request.promise),
      verifyResetCode: vi.fn(() => verification.promise),
      updatePassword: vi.fn(() => update.promise),
    };
    render(<CustomerPasswordReset adapter={adapter} />);
    enterEmail();
    const requestButton = screen.getByRole("button", { name: "Prepare reset code" });
    fireEvent.click(requestButton);
    fireEvent.click(requestButton);
    expect(adapter.requestPasswordReset).toHaveBeenCalledTimes(1);
    expect(requestButton).toBeDisabled();

    await act(async () => request.resolve({ id: "reset-1", code: "123456", expiresAt: Date.now() + 60_000 }));
    const codeInput = await screen.findByRole("textbox", { name: "Verification code" });
    fireEvent.change(codeInput, { target: { value: "123456" } });
    const verifyButton = screen.getByRole("button", { name: "Verify code" });
    fireEvent.click(verifyButton);
    fireEvent.click(verifyButton);
    expect(adapter.verifyResetCode).toHaveBeenCalledTimes(1);
    expect(verifyButton).toBeDisabled();

    await act(async () => verification.resolve({ resetToken: "token-1" }));
    await screen.findByText("Step 3 of 3");
    enterNewPassword("NewMaker8");
    const updateButton = screen.getByRole("button", { name: "Set new password" });
    fireEvent.click(updateButton);
    fireEvent.click(updateButton);
    expect(adapter.updatePassword).toHaveBeenCalledTimes(1);
    expect(updateButton).toBeDisabled();

    await act(async () => update.resolve());
    expect(await screen.findByRole("heading", { name: "Recovery complete" })).toBeInTheDocument();
  });

  it("shows a focused recoverable alert when storage access is denied", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("denied", "SecurityError");
    });
    render(<CustomerPasswordReset />);
    enterEmail();

    fireEvent.click(screen.getByRole("button", { name: "Prepare reset code" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("We couldn't prepare password recovery. Please try again.");
    await waitFor(() => expect(alert).toHaveFocus());
    expect(screen.getByRole("button", { name: "Prepare reset code" })).not.toBeDisabled();
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveValue(registration.email);
  });

  it("uses a stage-accurate neutral error when updating the password fails", async () => {
    const adapter: PasswordResetAdapter = {
      requestPasswordReset: vi.fn().mockResolvedValue({
        id: "reset-1",
        code: "123456",
        expiresAt: Date.now() + 60_000,
      }),
      verifyResetCode: vi.fn().mockResolvedValue({ resetToken: "token-1" }),
      updatePassword: vi.fn().mockRejectedValue(new CustomerSimulationError("storage-unavailable")),
    };
    render(<CustomerPasswordReset adapter={adapter} />);
    await prepareCode();
    await verifyDisplayedCode();
    enterNewPassword("NewMaker8");

    fireEvent.click(screen.getByRole("button", { name: "Set new password" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("We couldn't update your password. Please try again.");
    expect(alert).not.toHaveTextContent("prepare password recovery");
    await waitFor(() => expect(alert).toHaveFocus());
  });

  it("ignores completion from a request that resolves after unmount", async () => {
    const request = deferred<{ id: string; code: string; expiresAt: number }>();
    const adapter: PasswordResetAdapter = {
      requestPasswordReset: vi.fn(() => request.promise),
      verifyResetCode: vi.fn(),
      updatePassword: vi.fn(),
    };
    const { unmount } = render(<CustomerPasswordReset adapter={adapter} />);
    enterEmail();
    fireEvent.click(screen.getByRole("button", { name: "Prepare reset code" }));
    unmount();

    await act(async () => request.resolve({ id: "reset-1", code: "123456", expiresAt: Date.now() + 60_000 }));

    expect(adapter.verifyResetCode).not.toHaveBeenCalled();
    expect(adapter.updatePassword).not.toHaveBeenCalled();
  });

  it("ignores verification completion after unmount", async () => {
    const verification = deferred<{ resetToken: string }>();
    const adapter: PasswordResetAdapter = {
      requestPasswordReset: vi.fn().mockResolvedValue({
        id: "reset-1",
        code: "123456",
        expiresAt: Date.now() + 60_000,
      }),
      verifyResetCode: vi.fn(() => verification.promise),
      updatePassword: vi.fn(),
    };
    const { unmount } = render(<CustomerPasswordReset adapter={adapter} />);
    await prepareCode();
    fireEvent.change(screen.getByRole("textbox", { name: "Verification code" }), {
      target: { value: "123456" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Verify code" }));
    expect(adapter.verifyResetCode).toHaveBeenCalledTimes(1);
    unmount();

    await act(async () => verification.resolve({ resetToken: "token-1" }));

    expect(adapter.updatePassword).not.toHaveBeenCalled();
    expect(screen.queryByText("Step 3 of 3")).not.toBeInTheDocument();
  });

  it("ignores password-update completion after unmount", async () => {
    const update = deferred<void>();
    const adapter: PasswordResetAdapter = {
      requestPasswordReset: vi.fn().mockResolvedValue({
        id: "reset-1",
        code: "123456",
        expiresAt: Date.now() + 60_000,
      }),
      verifyResetCode: vi.fn().mockResolvedValue({ resetToken: "token-1" }),
      updatePassword: vi.fn(() => update.promise),
    };
    const { unmount } = render(<CustomerPasswordReset adapter={adapter} />);
    await prepareCode();
    await verifyDisplayedCode();
    enterNewPassword("NewMaker8");
    fireEvent.click(screen.getByRole("button", { name: "Set new password" }));
    expect(adapter.updatePassword).toHaveBeenCalledTimes(1);
    unmount();

    await act(async () => update.resolve());

    expect(screen.queryByRole("heading", { name: "Recovery complete" })).not.toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("maps reset adapter failures without leaking internal error codes", async () => {
    const adapter: PasswordResetAdapter = {
      requestPasswordReset: vi.fn().mockRejectedValue(new CustomerSimulationError("storage-unavailable")),
      verifyResetCode: vi.fn(),
      updatePassword: vi.fn(),
    };
    render(<CustomerPasswordReset adapter={adapter} />);
    enterEmail();
    fireEvent.click(screen.getByRole("button", { name: "Prepare reset code" }));

    const alert = await screen.findByRole("alert");
    expect(alert).not.toHaveTextContent("storage-unavailable");
  });

  it("is composed by the forgot-password route", () => {
    render(<ForgotPasswordPage />);
    expect(screen.getByRole("heading", { name: "Reset your password" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Prepare reset code" })).toBeInTheDocument();
  });
});
