import { Check, Package, Wrench } from "lucide-react";
import { KIT_FEE, inr } from "@/lib/plans";
import { LAB_EQUIPMENT_ITEMS, STUDENT_KIT_ITEMS } from "@/lib/kit";

function Panel({ icon: Icon, title, note, items }: { icon: typeof Package; title: string; note: string; items: readonly string[] }) {
  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <div className="flex items-center gap-2">
        <Icon className="h-5 w-5 shrink-0 text-primary" />
        <h3 className="text-lg font-semibold">{title}</h3>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{note}</p>
      <ul className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        {items.map((i) => (
          <li key={i} className="flex gap-2">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            {i}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function KitContents({ className = "" }: { className?: string }) {
  return (
    <div className={`grid gap-6 md:grid-cols-2 ${className}`}>
      <Panel
        icon={Package}
        title="Individual student kit"
        note={`Yours to keep with the optional personal kit (${inr(KIT_FEE)}).`}
        items={STUDENT_KIT_ITEMS}
      />
      <Panel
        icon={Wrench}
        title="Shared lab & project equipment"
        note="Available to every student for practical training and project development."
        items={LAB_EQUIPMENT_ITEMS}
      />
    </div>
  );
}
