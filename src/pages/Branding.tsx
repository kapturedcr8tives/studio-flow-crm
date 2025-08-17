import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Branding() {
  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display">Branding Profiles</h1>
            <p className="text-body text-muted-foreground mt-1">Define colors, logos, and typography for invoices and contracts</p>
          </div>
          <Button>Save Defaults</Button>
        </div>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Brand Settings</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-muted-foreground">Primary Color</label>
              <input type="color" className="w-16 h-10 border rounded bg-background" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Secondary Color</label>
              <input type="color" className="w-16 h-10 border rounded bg-background" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Logo URL</label>
              <input className="w-full border rounded px-3 py-2 bg-background" placeholder="https://..." />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Typography</label>
              <input className="w-full border rounded px-3 py-2 bg-background" placeholder="Inter, 14px" />
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
