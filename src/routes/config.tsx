import React from "react";
import type { Role } from "@/lib/auth-context";

// Lazy pages
const Index = React.lazy(() => import("@/pages/Index"));
const Login = React.lazy(() => import("@/pages/Login"));
const Register = React.lazy(() => import("@/pages/Register"));
const Marketing = React.lazy(() => import("@/pages/Marketing"));
const Clients = React.lazy(() => import("@/pages/Clients"));
const Leads = React.lazy(() => import("@/pages/Leads"));
const ClientDetail = React.lazy(() => import("@/pages/ClientDetail"));
const Projects = React.lazy(() => import("@/pages/Projects"));
const ProjectDetail = React.lazy(() => import("@/pages/ProjectDetail"));
const InvoicesRouter = React.lazy(() => import("@/pages/InvoicesRouter"));
const Assets = React.lazy(() => import("@/pages/Assets"));
const Settings = React.lazy(() => import("@/pages/Settings"));
const ShareInvoice = React.lazy(() => import("@/pages/ShareInvoice"));
const NotFound = React.lazy(() => import("@/pages/NotFound"));
const Flows = React.lazy(() => import("@/pages/Flows"));
const ResetPassword = React.lazy(() => import("@/pages/ResetPassword"));
const ClientForm = React.lazy(() => import("@/pages/ClientForm"));
const ProjectForm = React.lazy(() => import("@/pages/ProjectForm"));
const Contracts = React.lazy(() => import("@/pages/Contracts"));
const ContractBuilder = React.lazy(() => import("@/pages/ContractBuilder"));
const ContractDetail = React.lazy(() => import("@/pages/ContractDetail"));
const Branding = React.lazy(() => import("@/pages/Branding"));
const Health = React.lazy(() => import("@/pages/Health"));
const Notifications = React.lazy(() => import("@/pages/Notifications"));
const Tasks = React.lazy(() => import("@/pages/Tasks"));
const Reports = React.lazy(() => import("@/pages/Reports"));
const Team = React.lazy(() => import("@/pages/Team"));

// Role type imported from auth-context

export interface RouteConfig {
  path: string;
  element?: React.ReactNode;
  lazyElement?: React.ReactNode;
  public?: boolean;
  roles?: Role[]; // if set, requires one of roles
  children?: RouteConfig[];
}

export const routes: RouteConfig[] = [
  // Public
  { path: "/", lazyElement: <Marketing />, public: true },
  { path: "/login", lazyElement: <Login />, public: true },
  { path: "/register", lazyElement: <Register />, public: true },
  { path: "/reset-password", lazyElement: <ResetPassword />, public: true },
  { path: "/share/:token", lazyElement: <ShareInvoice />, public: true },
  { path: "/flows", lazyElement: <Flows /> },

  // Protected app
  {
    path: "/app",
    lazyElement: <Index />,
  },
  { path: "/clients", lazyElement: <Clients /> },
  { path: "/leads", lazyElement: <Leads /> },
  // Allow nested inner routes for client detail tabs (e.g., /clients/:id/projects)
  { path: "/clients/:id/*", lazyElement: <ClientDetail /> },
  // Client create/edit
  { path: "/clients/new", lazyElement: <ClientForm /> },
  { path: "/clients/:id/edit", lazyElement: <ClientForm /> },
  { path: "/projects", lazyElement: <Projects /> },
  // Allow nested inner routes for project detail tabs (e.g., /projects/:id/overview)
  { path: "/projects/:id/*", lazyElement: <ProjectDetail /> },
  // Project create/edit
  { path: "/projects/new", lazyElement: <ProjectForm /> },
  { path: "/projects/:id/edit", lazyElement: <ProjectForm /> },
  // Consolidated invoices inner router: /invoices/list, /invoices/create, /invoices/builder
  { path: "/invoices/*", lazyElement: <InvoicesRouter /> },
  { path: "/assets", lazyElement: <Assets /> },
  { path: "/notifications", lazyElement: <Notifications /> },
  { path: "/tasks", lazyElement: <Tasks />, roles: ["designer", "superadmin"] },
  { path: "/reports", lazyElement: <Reports />, roles: ["designer", "superadmin"] },
  { path: "/team", lazyElement: <Team />, roles: ["designer", "superadmin"] },

  // Contracts & Branding
  { path: "/contracts", lazyElement: <Contracts /> },
  { path: "/contracts/builder", lazyElement: <ContractBuilder /> },
  { path: "/contracts/:id", lazyElement: <ContractDetail /> },
  { path: "/branding", lazyElement: <Branding /> },

  // Role-gated
  // Allow nested inner routes for settings subsections (e.g., /settings/billing)
  { path: "/settings/*", lazyElement: <Settings />, roles: ["superadmin", "designer"] },

  // System
  { path: "/health", lazyElement: <Health />, public: true },

  // Catch-all
  { path: "*", lazyElement: <NotFound />, public: true },
];
