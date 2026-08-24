"use client";

import { FormEvent, useState } from "react";

export default function AccountPasswordPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <main>
      <section className="subpage-hero">
        <div>
          <span className="micro">Password help</span>
          <h1>Forgot password preview.</h1>
          <p>No reset email is sent and no password token is created. This only demonstrates the account recovery surface.</p>
        </div>
      </section>
      <section className="service-layout">
        <form className="account-form service-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input type="email" required placeholder="you@example.com" />
          </label>
          <button className="button button--lime" type="submit">Preview reset email</button>
        </form>
        <aside className="service-preview-card">
          <strong>{submitted ? "Preview state ready" : "No email is sent"}</strong>
          <p>{submitted ? "A live store would now request a secure reset token from the auth backend." : "Enter an email to preview the reset state locally."}</p>
        </aside>
      </section>
    </main>
  );
}
