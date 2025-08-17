import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export default function ClientForm() {
  const nav = useNavigate();
  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display">Client</h1>
            <p className="text-body text-muted-foreground mt-1">Create or edit client details</p>
          </div>
          <Button variant="outline" onClick={() => nav("/clients")}>Back to Clients</Button>
        </div>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Client Details</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-muted-foreground">Name</label>
              <input className="w-full border rounded px-3 py-2 bg-background" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Company</label>
              <input className="w-full border rounded px-3 py-2 bg-background" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Email</label>
              <input className="w-full border rounded px-3 py-2 bg-background" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Phone</label>
              <input className="w-full border rounded px-3 py-2 bg-background" />
            </div>
            <div className="md:col-span-2">
              <label className="text-sm text-muted-foreground">Billing Info</label>
              <textarea className="w-full border rounded px-3 py-2 bg-background" rows={4} />
            </div>
            <div className="md:col-span-2 flex gap-2">
              <Button>Save</Button>
              <Button variant="outline" onClick={() => nav(-1)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
