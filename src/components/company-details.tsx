import { COMPANY } from "@/lib/legal";

export function CompanyDetails({ className = "" }: { className?: string }) {
  return (
    <dl className={`space-y-1 text-sm text-muted-foreground ${className}`}>
      <div><dt className="inline font-medium text-foreground">Brand: </dt><dd className="inline">{COMPANY.brand}</dd></div>
      <div><dt className="inline font-medium text-foreground">Legal entity: </dt><dd className="inline">{COMPANY.legalEntity}</dd></div>
      <div><dt className="inline font-medium text-foreground">Registered office: </dt><dd className="inline">{COMPANY.registeredOffice}</dd></div>
      <div>
        <dt className="inline font-medium text-foreground">Email: </dt>
        <dd className="inline">
          {COMPANY.emails.map((email, index) => (
            <span key={email}>{index > 0 && " / "}<a href={`mailto:${email}`} className="hover:text-foreground">{email}</a></span>
          ))}
        </dd>
      </div>
      <div><dt className="inline font-medium text-foreground">Phone: </dt><dd className="inline">{COMPANY.phones.join(" / ")}</dd></div>
    </dl>
  );
}
