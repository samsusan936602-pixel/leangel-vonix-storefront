"use client";

import { useState } from "react";
import Link from "next/link";
import { MapPin, Package, UserCircle } from "@phosphor-icons/react";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [done, setDone] = useState(false);

  if (done) return <div className="account-dashboard">
    <div className="account-welcome"><UserCircle weight="thin"/><div><p className="eyebrow">DEMO ACCOUNT</p><h1>Welcome to the studio.</h1><p>Nothing below is stored or connected to a real customer account.</p></div></div>
    <div className="account-panels">
      <section><Package/><h2>Order history</h2><p>No real orders yet.</p><div className="demo-order"><span>Demo order QNS-08264</span><strong>Not submitted</strong></div><Link href="/shop" className="text-link">Find a project</Link></section>
      <section><MapPin/><h2>Addresses</h2><p>Saved addresses will appear here after a secure account service is connected.</p><button className="button" type="button">Add demo address</button></section>
    </div>
  </div>;

  return <div className="auth-card">
    <p className="eyebrow">{mode === "login" ? "WELCOME BACK" : "JOIN THE STUDIO"}</p>
    <h1>{mode === "login" ? "Sign in" : "Create an account"}</h1>
    <p>Save favorite kits and keep future projects in one peaceful place.</p>
    <form onSubmit={(event) => { event.preventDefault(); setDone(true); }}>
      {mode === "register" && <label>Full name<input required autoComplete="name"/></label>}
      <label>Email address<input type="email" required autoComplete="email"/></label>
      <label>Password<input type="password" required minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"}/></label>
      {mode === "login" && <Link href="/forgot-password" className="auth-help">Forgot password?</Link>}
      <div className="demo-alert">Demo only — these details are not transmitted or stored.</div>
      <button className="button button-full">{mode === "login" ? "Sign in" : "Create demo account"}</button>
    </form>
    <p>{mode === "login" ? <>New here? <Link href="/register">Create an account</Link></> : <>Already have an account? <Link href="/account">Sign in</Link></>}</p>
  </div>;
}
