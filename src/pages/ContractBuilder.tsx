import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export default function ContractBuilder() {
  const nav = useNavigate();
  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display">Contract Builder</h1>
            <p className="text-body text-muted-foreground mt-1">Compose a contract with placeholders</p>
          </div>
          <Button variant="outline" onClick={() => nav("/contracts")}>Back to Contracts</Button>
        </div>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Editor</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground">Title</label>
              <input className="w-full border rounded px-3 py-2 bg-background" placeholder="Design Services Agreement" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Body</label>
              <textarea className="w-full border rounded px-3 py-2 bg-background" rows={14} placeholder="Dear {{ClientName}}, ..." />
            </div>
            <div className="flex gap-2">
              <Button>Save</Button>
              <Button variant="outline">Preview</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
