import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import { CLIENT_BASENAME } from 'config/env';
import Layout from 'layouts';
import { layoutRoutes, standaloneRoutes } from './config/routeDefinitions';
import RouteGuard from './guards/RouteGuard';
import RouteSeoManager from './RouteSeoManager';
import ScrollToTop from './ScrollToTop';

const NotFound = lazy(() => import('pages/NotFound'));

const withGuard = ({ element, guard }) =>
  guard ? <RouteGuard mode={guard}>{element}</RouteGuard> : element;

const RouteLoadingFallback = () => (
  <div
    className="flex min-h-[60vh] w-full items-center justify-center bg-[rgb(var(--bg-page))] px-4"
    role="status"
    aria-live="polite"
  >
    <div className="flex flex-col items-center gap-3.5 rounded-2xl border border-[var(--aura-border)]/60 bg-[var(--aura-surface)]/90 px-7 py-5 shadow-sm backdrop-blur-sm">
      <div className="relative flex items-center justify-center">
        <div className="aura-loading-spinner" />
        <span className="absolute h-2 w-2 rounded-full bg-primary/70 animate-pulse" />
      </div>
      <span className="text-sm font-medium text-[var(--aura-muted)]">
        Đang tải trang...
      </span>
    </div>
  </div>
);

const AppRouter = () => (
  <BrowserRouter basename={CLIENT_BASENAME}>
    <ScrollToTop />
    <RouteSeoManager />
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        <Route
          path="/forgot-password"
          element={<Navigate to="/forgot" replace />}
        />

        {standaloneRoutes.map((route) => (
          <Route
            element={withGuard(route)}
            key={route.path}
            path={route.path}
          />
        ))}

        <Route element={<Layout />}>
          {layoutRoutes.map((route) => (
            <Route
              element={withGuard(route)}
              key={route.path}
              path={route.path}
            />
          ))}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  </BrowserRouter>
);

export default AppRouter;
