"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { defaultPrivacyPreferences, PRIVACY_KEY, useStorefront } from "./StorefrontProvider";

export function CookieBanner() {
  const { privacyPreferences, savePrivacyPreferences } = useStorefront();
  const [open, setOpen] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [draft, setDraft] = useState(privacyPreferences);

  useEffect(() => {
    setDraft(privacyPreferences);
  }, [privacyPreferences]);

  useEffect(() => {
    setOpen(!window.localStorage.getItem(PRIVACY_KEY));
  }, []);

  const save = (next = draft) => {
    savePrivacyPreferences(next);
    setDraft(next);
    setCustomizing(false);
    setOpen(false);
  };

  return (
    <>
      {!open ? (
        <button className="privacy-reopen" type="button" onClick={() => setOpen(true)}>
          Privacy choices
        </button>
      ) : null}
      {open ? (
        <section className="cookie-banner" aria-label="Cookie and privacy preferences">
          <div>
            <strong>Cookie and privacy preferences</strong>
            <p>
              Necessary cookies are always on. Optional analytics, marketing, and sale/share choices are stored in this browser.
            </p>
            <nav aria-label="Privacy policy links">
              <Link href="/policies/privacy">Privacy</Link>
              <Link href="/policies/cookie-preferences">Cookies</Link>
              <Link href="/policies/do-not-sell-share">Do Not Sell or Share</Link>
            </nav>
          </div>
          {customizing ? (
            <div className="cookie-customize">
              <label>
                <input type="checkbox" checked disabled />
                Necessary cookies always on
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={draft.analyticsAllowed}
                  onChange={(event) => setDraft((current) => ({ ...current, analyticsAllowed: event.target.checked }))}
                />
                Analytics cookies
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={draft.marketingAllowed}
                  onChange={(event) => setDraft((current) => ({ ...current, marketingAllowed: event.target.checked }))}
                />
                Marketing cookies
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={draft.saleOrShareOptOut}
                  onChange={(event) => setDraft((current) => ({ ...current, saleOrShareOptOut: event.target.checked }))}
                />
                Sale/share opt-out
              </label>
            </div>
          ) : null}
          <div className="cookie-actions">
            <button
              className="button button--lime"
              type="button"
              onClick={() => save({ saleOrShareOptOut: false, analyticsAllowed: true, marketingAllowed: true })}
            >
              Accept all
            </button>
            <button className="button button--dark" type="button" onClick={() => save(defaultPrivacyPreferences)}>
              Reject optional
            </button>
            {customizing ? (
              <button className="button button--ghost" type="button" onClick={() => save()}>
                Save choices
              </button>
            ) : (
              <button className="button button--ghost" type="button" onClick={() => setCustomizing(true)}>
                Customize
              </button>
            )}
          </div>
        </section>
      ) : null}
    </>
  );
}
