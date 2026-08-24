"use client";

import { FormEvent, useState } from "react";
import { CheckCircle2, History, LockKeyhole, MapPin, ShieldCheck, UserPlus } from "lucide-react";

type AccountMode = "sign-in" | "register";

const previewCards = [
  {
    title: "Orders",
    body: "Preview order history and support access.",
    icon: History
  },
  {
    title: "Addresses",
    body: "Review saved shipping profiles.",
    icon: MapPin
  },
  {
    title: "Warranty",
    body: "Check paddle care and claim surfaces.",
    icon: ShieldCheck
  }
];

export function AccountClient() {
  const [mode, setMode] = useState<AccountMode>("sign-in");
  const [submitted, setSubmitted] = useState<AccountMode | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(mode);
  };

  const isRegister = mode === "register";

  return (
    <main className="account-page">
      <section className="account-layout" aria-label="Customer account preview">
        <div className="account-panel">
          <div className="account-tabs" role="tablist" aria-label="Account flow">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "sign-in"}
              onClick={() => {
                setMode("sign-in");
                setSubmitted(null);
              }}
            >
              <LockKeyhole size={17} aria-hidden="true" />
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegister}
              onClick={() => {
                setMode("register");
                setSubmitted(null);
              }}
            >
              <UserPlus size={17} aria-hidden="true" />
              Create account
            </button>
          </div>

          <form className="account-form" onSubmit={handleSubmit}>
            <div className="account-form__header">
              <span className="micro">Account access</span>
              <h1>{isRegister ? "Create account" : "Sign in"}</h1>
              <p>
                {isRegister
                  ? "Set up a preview profile for saved kits, addresses, and warranty access."
                  : "Access orders, saved addresses, and warranty support."}
              </p>
            </div>

            {isRegister ? (
              <div className="account-form__split">
                <label>
                  First name
                  <input name="firstName" autoComplete="given-name" required />
                </label>
                <label>
                  Last name
                  <input name="lastName" autoComplete="family-name" required />
                </label>
              </div>
            ) : null}

            <label>
              Email
              <input name="email" type="email" autoComplete="email" required />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                autoComplete={isRegister ? "new-password" : "current-password"}
                minLength={8}
                required
              />
            </label>

            <label className="account-check">
              <input name={isRegister ? "emailOptIn" : "remember"} type="checkbox" />
              <span>{isRegister ? "Email me launch offers and court gear drops." : "Remember this preview session."}</span>
            </label>

            <button className="button button--lime" type="submit">
              {isRegister ? "Create account preview" : "Sign in preview"}
            </button>

            {submitted ? (
              <div className="account-preview-note" role="status">
                <CheckCircle2 size={20} aria-hidden="true" />
                <div>
                  <strong>{submitted === "register" ? "Create account preview ready." : "Sign in preview ready."}</strong>
                  <p>This demo does not store passwords or create a real account.</p>
                </div>
              </div>
            ) : null}
          </form>
        </div>

        <aside className="account-support" aria-label="Account preview details">
          <div className="account-support__notice">
            <LockKeyhole size={24} aria-hidden="true" />
            <div>
              <strong>Preview mode</strong>
              <p>No real account is created. No password is stored.</p>
            </div>
          </div>
          <div className="account-support__list">
            {previewCards.map((card) => {
              const Icon = card.icon;
              return (
                <article className="account-preview-card" key={card.title}>
                  <Icon size={20} aria-hidden="true" />
                  <div>
                    <h2>{card.title}</h2>
                    <p>{card.body}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </aside>
      </section>
    </main>
  );
}
