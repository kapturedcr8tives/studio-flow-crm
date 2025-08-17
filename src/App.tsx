import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DataProvider } from "@/lib/store";
import { AuthProvider } from "@/lib/auth";
import { ProtectedRoute, RoleRoute } from "@/routes/guards";
import { routes, RouteConfig } from "@/routes/config";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import React, { Suspense } from "react";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <DataProvider>
          <BrowserRouter>
            <Routes>
              {routes.map((r) => renderRoute(r))}
            </Routes>
          </BrowserRouter>
        </DataProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

function wrapWithSuspenseAndBoundary(node: React.ReactNode) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<div className="p-6">Loading…</div>}>{node}</Suspense>
    </ErrorBoundary>
  );
}

function renderRoute(cfg: RouteConfig): React.ReactElement {
  const element = cfg.element ?? cfg.lazyElement ?? null;
  const wrapped = wrapWithSuspenseAndBoundary(element);

  // Public route (no auth needed)
  if (cfg.public) {
    return <Route key={cfg.path} path={cfg.path} element={wrapped} />;
  }

  // Role-gated route
  if (cfg.roles && cfg.roles.length) {
    return (
      <Route key={cfg.path} element={<ProtectedRoute />}>
        <Route element={<RoleRoute allow={cfg.roles} />}>
          <Route path={cfg.path} element={wrapped} />
        </Route>
      </Route>
    );
  }

  // Auth-protected route (no specific role)
  return (
    <Route key={cfg.path} element={<ProtectedRoute />}>
      <Route path={cfg.path} element={wrapped} />
    </Route>
  );
}

export default App;

