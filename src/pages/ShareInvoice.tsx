import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { api, SharedInvoiceDTO, InvoiceItemDTO } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ShareInvoice() {
  const { token } = useParams<{ token: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [invoice, setInvoice] = useState<SharedInvoiceDTO | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        if (!token) return;
        const data = await api.getSharedInvoice(token);
        if (!mounted) return;
        setInvoice(data);
        setLoading(false);
        // fire-and-forget view tracking
        api.trackView(token).catch(() => {});
      } catch (e: unknown) {
        if (!mounted) return;
        setError("Invalid or expired link");
        setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [token]);

  const totals = useMemo(() => {
    if (!invoice) return { sub: 0, tax: 0, total: 0 };
    const sub = Number(invoice.amount || 0);
    const tax = Number(invoice.tax || 0);
    return { sub, tax, total: sub + tax };
  }, [invoice]);

  if (loading) return <div className="p-6">Loading…</div>;
  if (error) return <div className="p-6 text-destructive">{error}</div>;
  if (!invoice) return null;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto p-6 space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display">Invoice {invoice.invoice_number || invoice.invoiceNumber}</h1>
            <p className="text-muted-foreground">Public view</p>
          </div>
          <Button onClick={() => window.print()}>Print</Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <div className="text-sm text-muted-foreground">Status</div>
                <div className="font-medium capitalize">{invoice.status}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Due Date</div>
                <div className="font-medium">{invoice.due_date || invoice.dueDate || "-"}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Currency</div>
                <div className="font-medium">{invoice.currency_symbol || "$"} ({invoice.currency_code || "USD"})</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {(invoice.items || []).map((it: InvoiceItemDTO, idx: number) => (
                <div key={idx} className="py-3 grid grid-cols-12 gap-3 text-sm">
                  <div className="col-span-6">{it.description}</div>
                  <div className="col-span-2 text-right">{Number(it.quantity).toFixed(2)}</div>
                  <div className="col-span-2 text-right">{Number(it.rate).toFixed(2)}</div>
                  <div className="col-span-2 text-right font-medium">{Number(it.amount).toFixed(2)}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-col items-end space-y-1 text-sm">
              <div className="flex gap-8"><span className="text-muted-foreground">Subtotal</span><span className="text-right w-24">{totals.sub.toFixed(2)}</span></div>
              <div className="flex gap-8"><span className="text-muted-foreground">Tax</span><span className="text-right w-24">{totals.tax.toFixed(2)}</span></div>
              <div className="flex gap-8 text-base font-semibold"><span>Total</span><span className="text-right w-24">{totals.total.toFixed(2)}</span></div>
            </div>
          </CardContent>
        </Card>

        {invoice.notes && (
          <Card>
            <CardHeader>
              <CardTitle>Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm text-muted-foreground">{invoice.notes}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
