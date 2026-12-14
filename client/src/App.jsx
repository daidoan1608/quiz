import React from "react";
import { AppErrorBoundary } from "./components/common/AppErrorBoundary";
import { AppMessageHost } from "./components/common/AppMessageHost";
import { AppProviders } from "./context/AppProviders";
import AppRouter from "./routes/AppRouter";

function App() {
  return (
    <AppProviders>
      <AppErrorBoundary>
        <AppRouter />
      </AppErrorBoundary>
      <AppMessageHost />
    </AppProviders>
  );
}

export default App;
