import { ShieldCheck, TimerReset, CreditCard, SlidersHorizontal } from "lucide-react";

const badges = [
  { label: "Stripe secure checkout", body: "Card details stay inside Stripe.", icon: CreditCard },
  { label: "7-day return policy", body: "Unused-item return path available.", icon: TimerReset },
  { label: "Limited warranty", body: "Manufacturing defects only.", icon: ShieldCheck },
  { label: "Privacy choices", body: "Consent preferences stay available.", icon: SlidersHorizontal }
];

export function TrustBadges({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`trust-badges ${compact ? "trust-badges--compact" : ""}`} aria-label="Store trust preview">
      {badges.map((badge) => {
        const Icon = badge.icon;
        return (
          <div key={badge.label}>
            <Icon size={18} aria-hidden="true" />
            <strong>{badge.label}</strong>
            <span>{badge.body}</span>
          </div>
        );
      })}
    </div>
  );
}
