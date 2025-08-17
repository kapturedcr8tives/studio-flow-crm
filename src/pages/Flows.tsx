import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { NavLink } from "react-router-dom";
import {
  Users,
  FolderKanban,
  FileText,
  CreditCard,
  Share2,
  Sparkles,
} from "lucide-react";

export default function Flows() {
  const flows = [
    {
      title: "Clients",
      icon: Users,
      description: "Capture leads, onboard clients, and keep contact details organized.",
      primary: { to: "/clients?new=1", label: "Add Client" },
      secondary: { to: "/clients", label: "View Clients" },
    },
    {
      title: "Projects",
      icon: FolderKanban,
      description: "Scope work, set budgets and timelines, and track progress.",
      primary: { to: "/projects?new=1", label: "New Project" },
      secondary: { to: "/projects", label: "View Projects" },
    },
    {
      title: "Invoices",
      icon: FileText,
      description: "Generate professional invoices from templates and send to clients.",
      primary: { to: "/invoices/create", label: "Create Invoice" },
      secondary: { to: "/invoices", label: "Invoices List" },
    },
    {
      title: "Payments",
      icon: CreditCard,
      description: "Get paid via Stripe or Mpesa, and reconcile transactions.",
      primary: { to: "/settings/billing", label: "Setup Payments" },
      secondary: { to: "/invoices", label: "Collect Payments" },
    },
    {
      title: "Share & Contracts",
      icon: Share2,
      description: "Create share links and manage agreements alongside invoices/projects.",
      primary: { to: "/invoices", label: "Share Invoice" },
      secondary: { to: "/assets", label: "Manage Assets" },
    },
  ];

  return (
    <Layout>
      <div className="space-y-8 animate-fade-in">
        <header className="flex items-start justify-between">
          <div>
            <h1 className="text-display">Flows</h1>
            <p className="text-body text-muted-foreground mt-1">
              Your studio, end-to-end: from client onboarding to getting paid.
            </p>
          </div>
          <Button asChild>
            <NavLink to="/projects?new=1">
              <Sparkles className="mr-2 h-4 w-4" /> Start a Flow
            </NavLink>
          </Button>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {flows.map((f) => (
            <Card key={f.title} className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-md bg-muted grid place-items-center">
                    <f.icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-base">{f.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{f.description}</p>
                <div className="flex gap-2">
                  <Button asChild size="sm">
                    <NavLink to={f.primary.to}>{f.primary.label}</NavLink>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <NavLink to={f.secondary.to}>{f.secondary.label}</NavLink>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </section>
      </div>
    </Layout>
  );
}
