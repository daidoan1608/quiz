import React, { Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthProvider";
import ProtectedRoute from "./context/ProtectedRoute";
import GuestOnlyRoute from "./context/GuestOnlyRoute";
import { ThemeProvider } from "./context/ThemeContext";
import { ADMIN_BASENAME } from "./config/env";
import { AdminErrorBoundary } from "./components/common/AdminErrorBoundary";
import { OfflineBanner } from "./components/common/OfflineBanner";
import PageLoading from "./components/common/PageLoading";

const Login = React.lazy(() => import("./pages/Login"));
const Display = React.lazy(() => import("./layouts/Display"));

function normalizeAdminPath() {
  const { pathname, search, hash } = window.location;

  if (ADMIN_BASENAME === "/" || ADMIN_BASENAME === "") return;

  if (pathname === "/login" || pathname.startsWith("/login/")) {
    window.history.replaceState(null, "", `${ADMIN_BASENAME}${pathname}${search}${hash}`);
  }
}

function App() {
  normalizeAdminPath();

  return (
    <Router basename={ADMIN_BASENAME}>
      <AuthProvider>
        <ThemeProvider>
          <OfflineBanner />
          <AdminErrorBoundary>
            <Suspense fallback={<PageLoading />}>
              <Routes>
                <Route
                  path="/login"
                  element={
                    <GuestOnlyRoute>
                      <Login />
                    </GuestOnlyRoute>
                  }
                />
                <Route
                  path="*"
                  element={
                    <ProtectedRoute>
                      <Display />
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </Suspense>
          </AdminErrorBoundary>
        </ThemeProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
