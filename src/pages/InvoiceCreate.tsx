import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { InvoiceForm, type InvoiceFormValues } from "@/components/invoices/InvoiceForm";
import { useData } from "@/lib/use-data";

const InvoiceCreate = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { addInvoice } = useData();

  const onSubmit = (values: InvoiceFormValues) => {
    // compute totals from items
    const amount = values.items.reduce((sum, it) => sum + (Number(it.amount) || 0), 0);
    const tax = Math.round(amount * 0.16 * 100) / 100; // 16% VAT default
    addInvoice({
      clientId: values.clientId,
      client: "", // will be filled from store in addInvoice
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
    navigate("/invoices");
  };

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/invoices")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-display">Create Invoice</h1>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>Invoice Details</CardTitle>
          </CardHeader>
          <CardContent>
            <InvoiceForm
              onSubmit={onSubmit}
              defaultValues={{
                clientId: params.get("clientId") || undefined,
                projectId: params.get("projectId") || undefined,
              }}
            />
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default InvoiceCreate;