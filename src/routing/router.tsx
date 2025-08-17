import { BrowserRouter, Routes, Route } from 'react-router-dom';
import React, { Suspense } from 'react';
import { routes, type RouteConfig } from '@/routes/config';
import { ProtectedRoute, RoleRoute } from '@/routes/guards';

function wrap(node: React.ReactNode) {
  return <Suspense fallback={<div className="p-6">Loading…</div>}>{node}</Suspense>;
}

function renderRoute(cfg: RouteConfig): React.ReactElement {
  const element = cfg.element ?? cfg.lazyElement ?? null;
  const wrapped = wrap(element);

  if (cfg.public) return <Route key={cfg.path} path={cfg.path} element={wrapped} />;
  if (cfg.roles?.length) {
    return (
      <Route key={cfg.path} element={<ProtectedRoute />}>
        <Route element={<RoleRoute allow={cfg.roles} />}>
          <Route path={cfg.path} element={wrapped} />
        </Route>
      </Route>
    );
  }
  return (
    <Route key={cfg.path} element={<ProtectedRoute />}>
      <Route path={cfg.path} element={wrapped} />
    </Route>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>{routes.map((r) => renderRoute(r))}</Routes>
    </BrowserRouter>
  );
}
