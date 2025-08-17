import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Receipt, DollarSign, Clock, Pencil, Trash2, Share2, CreditCard } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useData } from "@/lib/use-data";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { InvoiceForm, type InvoiceFormValues } from "@/components/invoices/InvoiceForm";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

const Invoices = () => {
  const navigate = useNavigate();
  const { invoices, addInvoice, updateInvoice, deleteInvoice } = useData();
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<(typeof invoices)[number] | null>(null);
  const totalOutstanding = invoices.filter(i => i.status !== "paid").reduce((sum, i) => sum + i.amount, 0);
  const paidThisMonth = invoices.filter(i => i.status === "paid").reduce((sum, i) => sum + i.amount, 0);

  const onCreate = async (values: InvoiceFormValues) => {
    const amount = values.items.reduce((s, it) => s + (Number(it.amount) || 0), 0);
    const tax = Math.round(amount * 0.16 * 100) / 100;
    addInvoice({
      clientId: values.clientId,
      client: "",
      projectId: values.projectId || undefined,
      project: "",
      amount,
      tax,
      status: values.status,
      dueDate: values.dueDate,
      paidDate: values.paidDate || undefined,
      items: values.items.map((it) => ({
        id: crypto.randomUUID(),
        description: it.description,
        quantity: Number(it.quantity),
        rate: Number(it.rate),
        amount: Number(it.amount),
      })),
      notes: values.notes,
    });
    // Also persist to server
    try {
      await api.createInvoice({
        clientId: values.clientId,
        projectId: values.projectId || undefined,
        invoiceNumber: undefined,
        currency_code: "USD",
        currency_symbol: "$",
        amount,
        tax,
        status: values.status,
        due_date: values.dueDate,
        paid_date: values.paidDate || undefined,
        notes: values.notes,
        items: values.items.map((it) => ({ description: it.description, quantity: Number(it.quantity), rate: Number(it.rate), amount: Number(it.amount) })),
      });
    } catch (e) {
      // Non-blocking
    }
    setOpen(false);
    toast({
      title: "Invoice created",
      description: "The invoice has been added.",
    });
  };

  const onEditOpen = (invoiceId: string) => {
    const inv = invoices.find((i) => i.id === invoiceId) || null;
    setSelectedInvoice(inv);
    setEditOpen(true);
  };

  const onDeleteOpen = (invoiceId: string) => {
    const inv = invoices.find((i) => i.id === invoiceId) || null;
    setSelectedInvoice(inv);
    setDeleteOpen(true);
  };

  const onEdit = (values: InvoiceFormValues) => {
    if (!selectedInvoice) return;
    const amount = values.items.reduce((s, it) => s + (Number(it.amount) || 0), 0);
    const tax = Math.round(amount * 0.16 * 100) / 100;
    updateInvoice(selectedInvoice.id, {
      clientId: values.clientId,
      projectId: values.projectId || undefined,
      status: values.status,
      dueDate: values.dueDate,
      paidDate: values.paidDate || undefined,
      items: values.items.map((it) => ({
        id: crypto.randomUUID(),
        description: it.description,
        quantity: Number(it.quantity),
        rate: Number(it.rate),
        amount: Number(it.amount),
      })),
      amount,
      tax,
      notes: values.notes,
    });
    setEditOpen(false);
    setSelectedInvoice(null);
    toast({
      title: "Invoice updated",
      description: `${selectedInvoice.invoiceNumber} has been updated.`,
    });
  };

  const exportInvoicePdf = (invoiceId: string) => {
    const inv = invoices.find((i) => i.id === invoiceId);
    if (!inv) return;
    const subtotal = inv.items?.reduce((s, it) => s + (it.amount || 0), 0) ?? inv.amount;
    const tax = inv.tax ?? 0;
    const total = subtotal + tax;
    const itemsRows = (inv.items || [])
      .map(
        (it) => `
          <tr>
            <td style="padding:8px;border:1px solid #e5e7eb">${it.description}</td>
            <td style="padding:8px;border:1px solid #e5e7eb;text-align:right">${it.quantity}</td>
            <td style="padding:8px;border:1px solid #e5e7eb;text-align:right">$${it.rate.toFixed(2)}</td>
            <td style="padding:8px;border:1px solid #e5e7eb;text-align:right">$${it.amount.toFixed(2)}</td>
          </tr>`
      )
      .join("");
    const html = `
      <html>
      <head>
        <meta charset="utf-8" />
        <title>${inv.invoiceNumber}</title>
        <style>
          body{font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Noto Sans","Apple Color Emoji","Segoe UI Emoji";color:#0f172a;}
          .container{max-width:800px;margin:40px auto;padding:24px;border:1px solid #e5e7eb;border-radius:8px}
          .muted{color:#64748b}
          h1{font-size:24px;margin:0}
          table{width:100%;border-collapse:collapse;margin-top:16px}
        </style>
      </head>
      <body>
        <div class="container">
          <div style="display:flex;justify-content:space-between;align-items:start">
            <div>
              <h1>Invoice ${inv.invoiceNumber}</h1>
              <div class="muted">Status: ${inv.status}</div>
            </div>
            <div style="text-align:right">
              <div class="muted">Due: ${inv.dueDate}</div>
              ${inv.paidDate ? `<div class="muted">Paid: ${inv.paidDate}</div>` : ""}
            </div>
          </div>
          <hr style="margin:16px 0;border-color:#e5e7eb"/>
          <div style="display:flex;justify-content:space-between">
            <div>
              <div class="muted">Bill To</div>
              <div>${inv.client}</div>
              ${inv.project ? `<div class="muted">Project: ${inv.project}</div>` : ""}
            </div>
            <div style="text-align:right">
              <div class="muted">Created: ${inv.createdAt}</div>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th style="padding:8px;border:1px solid #e5e7eb;text-align:left">Description</th>
                <th style="padding:8px;border:1px solid #e5e7eb;text-align:right">Qty</th>
                <th style="padding:8px;border:1px solid #e5e7eb;text-align:right">Rate</th>
                <th style="padding:8px;border:1px solid #e5e7eb;text-align:right">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${itemsRows}
            </tbody>
          </table>
          <div style="margin-top:16px;display:flex;justify-content:flex-end">
            <table style="width:320px;border-collapse:collapse">
              <tbody>
                <tr>
                  <td style="padding:8px;border:1px solid #e5e7eb">Subtotal</td>
                  <td style="padding:8px;border:1px solid #e5e7eb;text-align:right">$${subtotal.toFixed(2)}</td>
                </tr>
                <tr>
                  <td style="padding:8px;border:1px solid #e5e7eb">Tax</td>
                  <td style="padding:8px;border:1px solid #e5e7eb;text-align:right">$${tax.toFixed(2)}</td>
                </tr>
                <tr>
                  <td style="padding:8px;border:1px solid #e5e7eb"><strong>Total</strong></td>
                  <td style="padding:8px;border:1px solid #e5e7eb;text-align:right"><strong>$${total.toFixed(2)}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <script>window.onload = () => { window.print(); };</script>
      </body>
      </html>
    `;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.open();
    w.document.write(html);
    w.document.close();
  };

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display">Invoices</h1>
            <p className="text-body text-muted-foreground mt-1">
              Manage your invoices and payments
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => navigate("/invoices/builder")}>Open Builder</Button>
            <Dialog open={open} onOpenChange={setOpen}>
              <Button onClick={() => setOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                New Invoice
              </Button>
              <DialogContent className="max-w-3xl">
                <DialogHeader>
                  <DialogTitle>New Invoice</DialogTitle>
                </DialogHeader>
                <InvoiceForm onSubmit={onCreate} />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Outstanding</p>
                  <p className="text-2xl font-bold">${totalOutstanding.toLocaleString()}</p>
                </div>
                <Clock className="h-8 w-8 text-chart-1" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Paid This Month</p>
                  <p className="text-2xl font-bold">${paidThisMonth.toLocaleString()}</p>
                </div>
                <DollarSign className="h-8 w-8 text-chart-2" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Invoices</p>
                  <p className="text-2xl font-bold">{invoices.length}</p>
                </div>
                <Receipt className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Invoices</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {invoices.map((invoice) => (
                <div key={invoice.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div>
                    <p className="font-medium">{invoice.invoiceNumber}</p>
                    <p className="text-sm text-muted-foreground">{invoice.client}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="font-semibold">${invoice.amount.toLocaleString()}</p>
                      <Badge className={invoice.status === "paid" ? "status-active" : invoice.status === "overdue" ? "status-overdue" : "status-pending"}>
                        {invoice.status}
                      </Badge>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => onEditOpen(invoice.id)}>
                      <Pencil className="h-4 w-4 mr-1" /> Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        try {
                          const { token } = await api.createShareLink(invoice.id);
                          const url = `${window.location.origin}/share/${token}`;
                          await navigator.clipboard.writeText(url);
                          toast({ title: "Share link copied", description: url });
                        } catch (e) {
                          toast({ title: "Failed to create share link" });
                        }
                      }}
                    >
                      <Share2 className="h-4 w-4 mr-1" /> Share
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        try {
                          const successUrl = `${window.location.origin}/invoices?status=success`;
                          const cancelUrl = `${window.location.origin}/invoices?status=cancel`;
                          const { url } = await api.stripeCheckout({ invoiceId: invoice.id, successUrl, cancelUrl });
                          window.location.href = url;
                        } catch (e) {
                          toast({ title: "Stripe checkout failed" });
                        }
                      }}
                    >
                      <CreditCard className="h-4 w-4 mr-1" /> Pay
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        const phone = prompt("Enter phone number for M-Pesa STK push");
                        if (!phone) return;
                        try {
                          await api.mpesaStkPush({ invoiceId: invoice.id, phone });
                          toast({ title: "STK push initiated", description: phone });
                        } catch (e) {
                          toast({ title: "M-Pesa initiation failed" });
                        }
                      }}
                    >
                      Mpesa
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => exportInvoicePdf(invoice.id)}>Export PDF</Button>
                    <Button variant="destructive" size="sm" onClick={() => onDeleteOpen(invoice.id)}>
                      <Trash2 className="h-4 w-4 mr-1" /> Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Edit Invoice Dialog */}
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Edit Invoice</DialogTitle>
            </DialogHeader>
            {selectedInvoice && (
              <InvoiceForm
                defaultValues={{
                  clientId: selectedInvoice.clientId,
                  projectId: selectedInvoice.projectId,
                  status: selectedInvoice.status,
                  dueDate: selectedInvoice.dueDate,
                  paidDate: selectedInvoice.paidDate,
                  items: (selectedInvoice.items || []).map((it) => ({
                    description: it.description,
                    quantity: Number(it.quantity),
                    rate: Number(it.rate),
                    amount: Number(it.amount),
                  })),
                  notes: selectedInvoice.notes,
                }}
                onSubmit={onEdit}
              />
            )}
          </DialogContent>
        </Dialog>

        {/* Delete Invoice Confirmation */}
        <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete invoice?</AlertDialogTitle>
            </AlertDialogHeader>
            <p className="text-sm text-muted-foreground">This action cannot be undone.</p>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => {
                  if (!selectedInvoice) return;
                  deleteInvoice(selectedInvoice.id);
                  setDeleteOpen(false);
                  setSelectedInvoice(null);
                  toast({
                    title: "Invoice deleted",
                    description: "The invoice has been removed.",
                  });
                }}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Layout>
  );
};

export default Invoices;