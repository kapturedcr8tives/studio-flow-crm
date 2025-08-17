import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export default function Contracts() {
  const nav = useNavigate();
  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display">Contracts</h1>
            <p className="text-body text-muted-foreground mt-1">Manage your templates and agreements</p>
          </div>
          <Button onClick={() => nav("/contracts/builder")}>New Contract</Button>
        </div>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Templates</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground">Templates listing placeholder</div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
