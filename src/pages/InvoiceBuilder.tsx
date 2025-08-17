import { useMemo, useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import templates from "@/data/invoiceTemplates";
import { TemplatePicker } from "@/components/invoices/TemplatePicker";
import { BrandingForm } from "@/components/invoices/BrandingForm";
import { CurrencyTaxForm, CurrencyTaxSettings } from "@/components/invoices/CurrencyTaxForm";
import { InvoiceForm, type InvoiceFormValues } from "@/components/invoices/InvoiceForm";
import { renderInvoiceHtml } from "@/lib/invoiceRenderer";
import { BrandingProfile, InvoiceTemplate } from "@/types/invoiceTemplates";
import { useData } from "@/lib/use-data";
import type { Invoice } from "@/types";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "@/hooks/use-toast";

const defaultBranding: BrandingProfile = {
  primaryColor: "#0ea5e9",
  secondaryColor: "#111827",
  headingFont: "Inter",
  bodyFont: "Inter",
  footerNote: "Thank you for your business.",
  logoUrl: "",
};

const defaultCurrency: CurrencyTaxSettings = {
  currencyCode: "USD",
  currencySymbol: "$",
  taxRate: 0.16,
};

export default function InvoiceBuilder() {
  const navigate = useNavigate();
  const { addInvoice } = useData();
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(templates[0]?.templateId || "");
  const [branding, setBranding] = useState<BrandingProfile>(defaultBranding);
  const [currency, setCurrency] = useState<CurrencyTaxSettings>(defaultCurrency);
  const [draftInvoice, setDraftInvoice] = useState<Invoice | null>(null);
  const [serverInvoiceId, setServerInvoiceId] = useState<string | null>(null);

  const selectedTemplate: InvoiceTemplate | undefined = useMemo(
    () => templates.find((t) => t.templateId === selectedTemplateId) || templates[0],
    [selectedTemplateId]
  );

  const previewHtml = useMemo(() => {
    if (!selectedTemplate)
      return "";
    const inv: Invoice =
      draftInvoice || {
        id: "preview",
        invoiceNumber: "INV-PREVIEW",
        clientId: "",
        client: "Client Name",
        amount: 0,
        tax: 0,
        status: "draft",
        createdAt: new Date().toISOString().slice(0, 10),
        dueDate: new Date().toISOString().slice(0, 10),
        items: [],
      } as Invoice;
    return renderInvoiceHtml(selectedTemplate, inv, {
      branding,
      currencySymbol: currency.currencySymbol,
      taxRate: currency.taxRate,
    });
  }, [selectedTemplate, branding, currency, draftInvoice]);

  const handleSave = (values: InvoiceFormValues) => {
    const amount = values.items.reduce((s, it) => s + (Number(it.amount) || 0), 0);
    const tax = Math.round(amount * currency.taxRate * 100) / 100;
    const saved = addInvoice({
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
    setDraftInvoice(saved);
    toast({
      title: "Invoice saved",
      description: "Saved locally. Syncing to server...",
    });
    // try to persist to backend (non-blocking)
    (async () => {
      try {
        const payload = {
          clientId: saved.clientId,
          projectId: saved.projectId,
          invoiceNumber: saved.invoiceNumber,
          currency_code: currency.currencyCode,
          currency_symbol: currency.currencySymbol,
          amount: saved.amount,
          tax: saved.tax,
          status: saved.status,
          due_date: saved.dueDate,
          paid_date: saved.paidDate,
          notes: saved.notes,
          template_id: selectedTemplate?.templateId,
          branding_profile_id: null,
          items: saved.items?.map((it) => ({ description: it.description, quantity: it.quantity, rate: it.rate, amount: it.amount })) || [],
        };
        const savedOnServer = await api.createInvoice(payload);
        if (savedOnServer?.id) setServerInvoiceId(savedOnServer.id);
        if (savedOnServer?.id) {
          toast({
            title: "Invoice synced",
            description: "Invoice saved to server.",
          });
        }
      } catch (e) {
        // silent fallback to local store
        console.warn("Failed to persist invoice to backend", e);
        toast({
          title: "Server sync failed",
          description: "Invoice saved locally only.",
        });
      }
    })();
  };

  const exportPreview = () => {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.open();
    w.document.write(previewHtml);
    w.document.close();
    // Give time for images/fonts
    setTimeout(() => w.print(), 300);
  };

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display">Invoice Builder</h1>
            <p className="text-body text-muted-foreground mt-1">Design and generate invoices with templates, branding, and tax settings.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate("/invoices")}>Back to Invoices</Button>
            <Button onClick={exportPreview}>Export / Print</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Choose Template</CardTitle>
              </CardHeader>
              <CardContent>
                <TemplatePicker
                  templates={templates}
                  value={selectedTemplateId}
                  onChange={setSelectedTemplateId}
                />
              </CardContent>
            </Card>

            <Tabs defaultValue="branding">
              <TabsList>
                <TabsTrigger value="branding">Branding</TabsTrigger>
                <TabsTrigger value="currency">Currency & Tax</TabsTrigger>
              </TabsList>
              <TabsContent value="branding">
                <Card>
                  <CardHeader>
                    <CardTitle>Branding</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <BrandingForm value={branding} onChange={setBranding} />
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="currency">
                <Card>
                  <CardHeader>
                    <CardTitle>Currency & Tax Settings</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CurrencyTaxForm value={currency} onChange={setCurrency} />
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            <Card>
              <CardHeader>
                <CardTitle>Invoice Details</CardTitle>
              </CardHeader>
              <CardContent>
                <InvoiceForm onSubmit={handleSave} />
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="border rounded overflow-hidden h-[720px]">
                  <iframe title="invoice-preview" className="w-full h-full" srcDoc={previewHtml} />
                </div>
                {draftInvoice && (
                  <div className="mt-3 flex gap-2">
                    <Button
                      variant="outline"
                      onClick={async () => {
                        try {
                          if (!serverInvoiceId) {
                            toast({
                              title: "Syncing...",
                              description: "Please wait for server sync, then try again.",
                            });
                            return;
                          }
                          const res = await api.createShareLink(serverInvoiceId);
                          const url = `${window.location.origin}/share/${res.token}`;
                          await navigator.clipboard.writeText(url);
                          toast({
                            title: "Share link copied",
                            description: url,
                          });
                        } catch (e) {
                          toast({
                            title: "Failed to create share link",
                            description: "Please try again.",
                          });
                        }
                      }}
                    >
                      Create Share Link
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
