import { Check, X } from "lucide-react";
import { PLANS, inr, type PlanId } from "@/lib/plans";

export function PlanCard({ id, selected, onSelect }: { id: PlanId; selected?: boolean; onSelect?: () => void }) {
  const p = PLANS[id];
  const Tag = onSelect ? "button" : "div";
  return (
    <Tag
      type={onSelect ? "button" : undefined}
      onClick={onSelect}
      aria-pressed={onSelect ? selected : undefined}
      className={`relative flex h-full flex-col rounded-lg border bg-card p-6 text-left transition-colors ${selected ? "border-primary ring-2 ring-primary" : "border-border"} ${onSelect ? "hover:border-primary" : ""}`}
    >
      <div className="text-sm text-muted-foreground">{p.duration}</div>
      <h3 className="mt-1 text-xl font-bold">{p.name}</h3>
      <div className="mt-2 font-display text-3xl font-bold text-primary">{inr(p.price)}</div>
      <ul className="mt-5 space-y-2 text-sm">
        {p.includes.map((i) => (
          <li key={i} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{i}</li>
        ))}
        {p.excludes.map((i) => (
          <li key={i} className="flex gap-2 text-muted-foreground"><X className="mt-0.5 h-4 w-4 shrink-0" />Not included: {i}</li>
        ))}
      </ul>
    </Tag>
  );
}
