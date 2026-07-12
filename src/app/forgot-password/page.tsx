"use client";
import { useState } from "react";
import Link from "next/link";
export default function ForgotPassword(){const [sent,setSent]=useState(false);return <div className="auth-page"><div className="auth-card"><p className="eyebrow">DEMO ACCOUNT</p><h1>Reset your password</h1>{sent?<><p>If this were live, reset instructions would be sent now. No email was transmitted.</p><Link href="/account" className="button">Return to sign in</Link></>:<form onSubmit={e=>{e.preventDefault();setSent(true)}}><label>Email address<input type="email" required autoComplete="email"/></label><div className="demo-alert">Demo only — no email will be sent.</div><button className="button button-full">Send demo reset link</button></form>}</div></div>}
