import React from "react";
import { AppErrorBoundary } from "./components/common/AppErrorBoundary";
import { AppMessageHost } from "./components/common/AppMessageHost";
import { OfflineBanner } from "./components/common/OfflineBanner";
import { AppProviders } from "./context/AppProviders";
import AppRouter from "./routes/AppRouter";

function App() {
  return (
    <AppProviders>
      <OfflineBanner />
      <AppErrorBoundary>
        <AppRouter />
      </AppErrorBoundary>
      <AppMessageHost />
    </AppProviders>
  );
}

export default App;
