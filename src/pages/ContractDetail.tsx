import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate, useParams } from "react-router-dom";

export default function ContractDetail() {
  const nav = useNavigate();
  const { id } = useParams();
  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display">Contract {id ? `#${id}` : ""}</h1>
            <p className="text-body text-muted-foreground mt-1">View status, preview, and manage signatures</p>
          </div>
          <Button variant="outline" onClick={() => nav("/contracts")}>Back to Contracts</Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border rounded h-[640px] grid place-items-center text-sm text-muted-foreground">
                Contract preview will render here
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button className="w-full">Send for Signature</Button>
              <Button className="w-full" variant="outline">Download PDF</Button>
              <Button className="w-full" variant="outline">Upload Signed File</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
