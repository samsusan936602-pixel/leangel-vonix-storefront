import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { customerSimulation, type CustomerSession } from "@/lib/customer-simulation";
import { AuthForm } from "./auth-form";

const { replace } = vi.hoisted(() => ({ replace: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));

Object.assign(globalThis, { React });

const registration = {
  firstName: "River",
  lastName: "Stone",
  email: "River@example.com",
  password: "MakerPass8",
  confirmPassword: "MakerPass8",
};

function fillLogin(email: string, password: string) {
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: email } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: password } });
}

function fillRegistration(values = registration) {
  fireEvent.change(screen.getByLabelText("First name"), { target: { value: values.firstName } });
  fireEvent.change(screen.getByLabelText("Last name"), { target: { value: values.lastName } });
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: values.email } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: values.password } });
  fireEvent.change(screen.getByLabelText("Confirm password"), { target: { value: values.confirmPassword } });
}

function expectGroupedField(control: HTMLElement) {
  const group = control.closest(".auth-field");
  expect(group).toBeInTheDocument();
  expect(group?.querySelector(`label[for="${control.id}"]`)).toBeInTheDocument();
  for (const id of (control.getAttribute("aria-describedby") ?? "").split(" ").filter((value) => value.endsWith("-error"))) {
    expect(group?.querySelector(`[id="${id}"]`)).toBeInTheDocument();
  }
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

describe("AuthForm", () => {
  beforeEach(() => {
    sessionStorage.clear();
    replace.mockReset();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders the complete signed-out login form and recovery links", async () => {
    render(<AuthForm mode="login" />);

    expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute("type", "email");
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
    expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Forgot password?" })).toHaveAttribute("href", "/forgot-password");
    expect(screen.getByRole("link", { name: "Create an account" })).toHaveAttribute("href", "/register");
  });

  it("uses stable field names for login and registration", async () => {
    const { rerender } = render(<AuthForm mode="login" />);
    await screen.findByRole("heading", { name: "Welcome back" });
    expect(screen.getByLabelText("Email")).toHaveAttribute("name", "email");
    expect(screen.getByLabelText("Password")).toHaveAttribute("name", "password");

    rerender(<AuthForm mode="register" />);
    expect(screen.getByLabelText("First name")).toHaveAttribute("name", "firstName");
    expect(screen.getByLabelText("Last name")).toHaveAttribute("name", "lastName");
    expect(screen.getByLabelText("Email")).toHaveAttribute("name", "email");
    expect(screen.getByLabelText("Password")).toHaveAttribute("name", "password");
    expect(screen.getByLabelText("Confirm password")).toHaveAttribute("name", "confirmPassword");
  });

  it("groups every registration label, control, and displayed error", async () => {
    render(<AuthForm mode="register" />);
    fireEvent.change(screen.getByLabelText("Confirm password"), { target: { value: "different" } });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    await screen.findByText("Enter your first name.");

    for (const label of ["First name", "Last name", "Email", "Password", "Confirm password"]) {
      expectGroupedField(screen.getByLabelText(label));
    }
  });

  it("registers, signs in, and navigates to the account route", async () => {
    render(<AuthForm mode="register" />);
    fillRegistration();

    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => expect(replace).toHaveBeenCalledWith("/account"));
    await expect(customerSimulation.getSession()).resolves.toMatchObject({ email: "River@example.com" });
  });

  it("clears registration passwords immediately after success", async () => {
    render(<AuthForm mode="register" />);
    fillRegistration();

    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => expect(replace).toHaveBeenCalledWith("/account"));
    expect(screen.getByLabelText("Password")).toHaveValue("");
    expect(screen.getByLabelText("Confirm password")).toHaveValue("");
  });

  it("focuses the first invalid registration field and associates its error", async () => {
    render(<AuthForm mode="register" />);

    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("Enter your first name.")).toBeInTheDocument();
    const firstName = screen.getByRole("textbox", { name: "First name" });
    expect(firstName).toHaveFocus();
    expect(firstName).toHaveAttribute("aria-describedby", "auth-firstName-error");
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/account");
  });

  it("uses one generic error for unknown login details and focuses the alert", async () => {
    render(<AuthForm mode="login" />);
    await screen.findByRole("heading", { name: "Welcome back" });
    fillLogin("unknown@example.com", "WrongPass8");

    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Unable to sign in with those details");
    await waitFor(() => expect(alert).toHaveFocus());
    expect(screen.queryByText(/unknown account|incorrect password/i)).not.toBeInTheDocument();
  });

  it("prevents duplicate login submission while the adapter call is pending", async () => {
    let resolveLogin!: (session: CustomerSession) => void;
    const login = vi.spyOn(customerSimulation, "login").mockImplementation(() => new Promise((resolve) => {
      resolveLogin = resolve;
    }));
    render(<AuthForm mode="login" />);
    await screen.findByRole("heading", { name: "Welcome back" });
    fillLogin("river@example.com", "MakerPass8");
    const submit = screen.getByRole("button", { name: "Sign in" });

    fireEvent.click(submit);
    fireEvent.click(submit);

    expect(login).toHaveBeenCalledTimes(1);
    expect(submit).toBeDisabled();
    resolveLogin({ id: "customer-1", firstName: "River", lastName: "Stone", email: "River@example.com" });
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/account"));
  });

  it("does not navigate after an in-flight login unmounts", async () => {
    const pending = deferred<CustomerSession>();
    vi.spyOn(customerSimulation, "login").mockReturnValue(pending.promise);
    const { unmount } = render(<AuthForm mode="login" />);
    await screen.findByRole("heading", { name: "Welcome back" });
    fillLogin("river@example.com", "MakerPass8");
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    unmount();
    await act(async () => {
      pending.resolve({ id: "customer-1", firstName: "River", lastName: "Stone", email: "River@example.com" });
      await pending.promise;
    });

    expect(replace).not.toHaveBeenCalled();
  });

  it("does not navigate after an in-flight registration unmounts", async () => {
    const pending = deferred<CustomerSession>();
    vi.spyOn(customerSimulation, "register").mockReturnValue(pending.promise);
    const { unmount } = render(<AuthForm mode="register" />);
    fillRegistration();
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    unmount();
    await act(async () => {
      pending.resolve({ id: "customer-1", firstName: "River", lastName: "Stone", email: "River@example.com" });
      await pending.promise;
    });

    expect(replace).not.toHaveBeenCalled();
  });

  it("restores the signed-in profile and signs out", async () => {
    await customerSimulation.register(registration);
    render(<AuthForm mode="login" />);

    expect(await screen.findByRole("heading", { name: "Welcome, River" })).toBeInTheDocument();
    expect(screen.getByText("River Stone")).toBeInTheDocument();
    expect(screen.getByText("River@example.com")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Contact Customer Care" })).toHaveAttribute("href", "/contact");

    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));

    expect(await screen.findByRole("button", { name: "Sign in" })).toBeInTheDocument();
    await expect(customerSimulation.getSession()).resolves.toBeNull();
  });

  it("does not let an in-flight logout overwrite a replacement form", async () => {
    await customerSimulation.register(registration);
    const pending = deferred<void>();
    vi.spyOn(customerSimulation, "logout").mockReturnValue(pending.promise);
    const { rerender } = render(<AuthForm mode="login" />);
    expect(await screen.findByRole("heading", { name: "Welcome, River" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));

    rerender(<AuthForm mode="register" />);
    fireEvent.change(screen.getByLabelText("First name"), { target: { value: "New" } });
    await act(async () => {
      pending.resolve();
      await pending.promise;
    });

    expect(screen.getByLabelText("First name")).toHaveValue("New");
    expect(replace).not.toHaveBeenCalled();
  });

  it("ignores a stale restore result after the form mode changes", async () => {
    const pending = deferred<CustomerSession | null>();
    vi.spyOn(customerSimulation, "getSession")
      .mockReturnValueOnce(pending.promise)
      .mockResolvedValueOnce(null);
    const { rerender } = render(<AuthForm mode="login" />);
    rerender(<AuthForm mode="register" />);

    await act(async () => {
      pending.resolve({ id: "customer-1", firstName: "River", lastName: "Stone", email: "River@example.com" });
      await pending.promise;
    });
    rerender(<AuthForm mode="login" />);

    expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Welcome, River" })).not.toBeInTheDocument();
  });

  it("clears the login password immediately after success", async () => {
    await customerSimulation.register(registration);
    await customerSimulation.logout();
    const { rerender } = render(<AuthForm mode="login" />);
    await screen.findByRole("heading", { name: "Welcome back" });
    fillLogin("river@example.com", "MakerPass8");
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("heading", { name: "Welcome, River" })).toBeInTheDocument();

    rerender(<AuthForm mode="register" />);

    expect(screen.getByLabelText("Password")).toHaveValue("");
  });

  it("shows a focused recoverable alert when account storage is unavailable", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("denied", "SecurityError");
    });

    render(<AuthForm mode="login" />);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("We couldn't access account details. Please try again.");
    await waitFor(() => expect(alert).toHaveFocus());
    expect(await screen.findByRole("button", { name: "Sign in" })).toBeInTheDocument();
  });

  it("does not render account history or transaction-management claims", async () => {
    const { container } = render(<AuthForm mode="login" />);
    await screen.findByRole("heading", { name: "Welcome back" });

    expect(container.textContent).not.toMatch(/orders?|history|saved payments?|addresses?|Recent requests|sync(?:ed|hronized)?/i);
  });
});
