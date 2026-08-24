"use client";

import { useEffect, useState } from "react";
import type { PrivacyPreferenceInput } from "@/lib/commerce-contracts";
import { defaultPrivacyPreferences, PRIVACY_KEY, useStorefront } from "./StorefrontProvider";

export function PolicyActionClient({ slug }: { slug: string }) {
  const { savePrivacyPreferences } = useStorefront();
  const [saved, setSaved] = useState(false);
  const [preferences, setPreferences] = useState<PrivacyPreferenceInput>(defaultPrivacyPreferences);

  useEffect(() => {
    const stored = window.localStorage.getItem(PRIVACY_KEY);
    if (stored) {
      try {
        setPreferences({ ...defaultPrivacyPreferences, ...(JSON.parse(stored) as PrivacyPreferenceInput) });
      } catch {
        setPreferences(defaultPrivacyPreferences);
      }
    }
  }, []);

  if (slug !== "do-not-sell-share" && slug !== "cookie-preferences" && slug !== "contact") {
    return null;
  }

  if (slug === "contact") {
    return (
      <form className="policy-action" onSubmit={(event) => event.preventDefault()}>
        <h2>Contact LEANGEL VONIX Support</h2>
        <input aria-label="Email" type="email" placeholder="you@example.com" />
        <select aria-label="Topic" defaultValue="order">
          <option value="order">Order support</option>
          <option value="privacy">Privacy request</option>
          <option value="warranty">Warranty</option>
          <option value="accessibility">Accessibility feedback</option>
        </select>
        <textarea aria-label="Message" placeholder="Write your message" />
        <button className="button button--lime" type="submit">Send request</button>
        <p>LEANGEL VONIX Support reviews order, return, warranty, privacy, and accessibility requests.</p>
      </form>
    );
  }

  const save = () => {
    savePrivacyPreferences(preferences);
    setSaved(true);
  };

  return (
    <div className="policy-action">
      <h2>Privacy preferences</h2>
      <label>
        <input
          type="checkbox"
          checked={preferences.saleOrShareOptOut}
          onChange={(event) => setPreferences((current) => ({ ...current, saleOrShareOptOut: event.target.checked }))}
        />
        Opt out of sale or sharing
      </label>
      <label>
        <input
          type="checkbox"
          checked={preferences.analyticsAllowed}
          onChange={(event) => setPreferences((current) => ({ ...current, analyticsAllowed: event.target.checked }))}
        />
        Allow analytics cookies
      </label>
      <label>
        <input
          type="checkbox"
          checked={preferences.marketingAllowed}
          onChange={(event) => setPreferences((current) => ({ ...current, marketingAllowed: event.target.checked }))}
        />
        Allow marketing cookies
      </label>
      <button className="button button--lime" type="button" onClick={save}>Save choices</button>
      {saved ? <p>Preference saved in this browser.</p> : null}
    </div>
  );
}
