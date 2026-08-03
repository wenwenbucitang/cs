import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import "./index.css";
import { TRPCProvider } from "@/providers/trpc";
import { I18nProvider } from "@/contexts/i18n";
import { AppErrorBoundary } from "@/components/AppErrorBoundary";
import App from "./App.tsx";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Application root element was not found");
}

createRoot(rootElement).render(
  <StrictMode>
    <AppErrorBoundary>
      <BrowserRouter>
        <TRPCProvider>
          <I18nProvider>
            <App />
          </I18nProvider>
        </TRPCProvider>
      </BrowserRouter>
    </AppErrorBoundary>
  </StrictMode>,
);
