import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";

export default function InvoiceDetail() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [status, setStatus] = useState("draft");
  const [loading] = useState(false);

  const id = params.get("id") || "";

  useEffect(() => {
    // TODO: fetch invoice by id from API
  }, [id]);

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display">Invoice {id ? `#${id}` : ""}</h1>
            <p className="text-body text-muted-foreground mt-1">Download, share and manage invoice status</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => nav("/invoices")}>Back to Invoices</Button>
            <Button onClick={() => nav(`/share/${id || "demo-token"}`)}>Share</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border rounded h-[720px] grid place-items-center text-sm text-muted-foreground">
                Invoice preview will render here
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full" variant="outline">Download PDF</Button>
                <Button className="w-full" onClick={() => nav(`/share/${id || "demo-token"}`)}>Copy Share Link</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <select
                  className="w-full border rounded px-3 py-2 bg-background"
                  value={status}
                  onChange={(e)=>setStatus(e.target.value)}
                  data-testid="invoice-status-select"
                >
                  <option value="draft">Draft</option>
                  <option value="sent">Sent</option>
                  <option value="viewed">Viewed</option>
                  <option value="paid">Paid</option>
                </select>
                <Button className="w-full" disabled={loading} data-testid="invoice-status-save">
                  {loading ? "Saving..." : "Save Status"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
