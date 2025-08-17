import { Navigate, useLocation } from "react-router-dom";
import Invoices from "@/pages/Invoices";
import InvoiceCreate from "@/pages/InvoiceCreate";
import InvoiceBuilder from "@/pages/InvoiceBuilder";
import InvoiceDetail from "@/pages/InvoiceDetail";

// Simple inner router to consolidate /invoices/* paths without changing the global router
export default function InvoicesRouter() {
  const location = useLocation();
  const pathname = location.pathname.replace(/\/+$/, "");

  // Normalize to subpath after /invoices
  const parts = pathname.split("/").filter(Boolean);
  // Find index of 'invoices' to make this router robust regardless of nesting
  const invIdx = parts.findIndex((p) => p === "invoices");
  const after = invIdx >= 0 ? parts.slice(invIdx + 1) : [];
  const sub = after[0];

  // /invoices -> list
  if (!sub) return <Navigate to="/invoices/list" replace />;

  // Known subroutes
  if (sub === "list") return <Invoices />;
  if (sub === "create") return <InvoiceCreate />;
  if (sub === "builder") return <InvoiceBuilder />;
  if (sub === "detail") return <InvoiceDetail />;

  // Treat /invoices/:id[/share]
  const id = sub; // first segment after /invoices
  const maybeShare = after[1];
  if (maybeShare === "share") {
    // redirect to public share page using the id as token for now
    return <Navigate to={`/share/${id}`} replace />;
  }
  // Otherwise, open invoice detail for this id (query param)
  return <Navigate to={`/invoices/detail?id=${encodeURIComponent(id)}`} replace />;

  // Unknown child -> redirect to list
  return <Navigate to="/invoices/list" replace />;
}
