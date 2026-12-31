import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAdminPayments } from "@/lib/admin-payments.functions";
import { inr } from "@/lib/plans";
import { Button } from "./ui/button";

export function AdminPayments() {
  const [page, setPage] = useState(0);
  const load = useServerFn(getAdminPayments);
  const records = useQuery({ queryKey: ["admin-payments", page], queryFn: () => load({ data: { page } }), staleTime: 0 });
  return (
    <section aria-label="Workshop payments" className="mx-auto max-w-6xl px-5 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Workshop payments</h1>
        <Button variant="outline" disabled={records.isFetching} onClick={() => void records.refetch()}>Refresh payments</Button>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">Read-only registration records. Paid status is set only by verified payment confirmation, never here. Kit purchases are separate and are not listed here.</p>
      <p className="mt-2 text-sm text-muted-foreground">The shared hosted workshop page does not currently save an order ID with each registration; a missing payment ID is shown as not recorded.</p>
      {records.isPending && <p role="status" className="mt-6">Loading payments…</p>}
      {records.isError && <p role="alert" className="mt-6">Payment records could not be loaded. Use Refresh payments to try again.</p>}
      {records.data && <>
        {records.data.rows.length === 0 ? <p className="mt-6">No registrations on this page.</p> : (
          <div className="mt-6 overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Student payment records, newest registrations first</caption>
              <thead className="bg-muted"><tr>{["Student", "Amount", "Status", "Razorpay payment ID", "Registered", "Paid on", "Mode"].map(label => <th key={label} scope="col" className="whitespace-nowrap p-3">{label}</th>)}</tr></thead>
              <tbody>{records.data.rows.map(row => <tr key={row.id} className="border-t border-border">
                <td className="p-3">{row.full_name}</td><td className="whitespace-nowrap p-3">{inr(row.amount_inr)}</td>
                <td className="p-3 capitalize">{row.payment_status}</td><td className="break-all p-3 font-mono text-xs">{row.razorpay_payment_id ?? "Not recorded"}</td>
                <td className="whitespace-nowrap p-3">{new Date(row.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</td>
                <td className="whitespace-nowrap p-3">{row.paid_at ? `${new Date(row.paid_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST` : "—"}</td>
                <td className="p-3">{row.is_test ? "Test" : "Live"}</td>
              </tr>)}</tbody>
            </table>
          </div>
        )}
        <div className="mt-5 flex items-center gap-3">
          <Button variant="outline" disabled={page === 0 || records.isFetching} onClick={() => setPage(value => value - 1)}>Previous page</Button>
          <span className="text-sm">Page {page + 1}</span>
          <Button variant="outline" disabled={!records.data.hasNext || records.isFetching} onClick={() => setPage(value => value + 1)}>Next page</Button>
        </div>
      </>}
    </section>
  );
}