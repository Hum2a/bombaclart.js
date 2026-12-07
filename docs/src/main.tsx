import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router";
import { ThemeProvider } from "next-themes";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { PlayerProvider } from "@/components/player";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { HomePage } from "@/pages/home";
import "./index.css";

const GettingStartedPage = lazy(() =>
  import("@/pages/getting-started").then((module) => ({ default: module.GettingStartedPage })),
);
const ApiPage = lazy(() => import("@/pages/api").then((module) => ({ default: module.ApiPage })));
const CliPage = lazy(() => import("@/pages/cli").then((module) => ({ default: module.CliPage })));
const ReactPage = lazy(() => import("@/pages/react-hook").then((module) => ({ default: module.ReactPage })));
const FrameworksPage = lazy(() =>
  import("@/pages/frameworks").then((module) => ({ default: module.FrameworksPage })),
);
const FaqPage = lazy(() => import("@/pages/faq").then((module) => ({ default: module.FaqPage })));
const CreditsPage = lazy(() => import("@/pages/credits").then((module) => ({ default: module.CreditsPage })));

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <TooltipProvider>
        <PlayerProvider>
          <BrowserRouter>
            <a
              href="#content"
              className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
            >
              Skip to content
            </a>
            <div className="flex min-h-svh flex-col">
              <SiteHeader />
              <main id="content" className="flex-1">
                <Suspense fallback={<p className="px-4 py-10 text-muted-foreground">Loading…</p>}>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/getting-started" element={<GettingStartedPage />} />
                    <Route path="/api" element={<ApiPage />} />
                    <Route path="/cli" element={<CliPage />} />
                    <Route path="/react" element={<ReactPage />} />
                    <Route path="/frameworks" element={<FrameworksPage />} />
                    <Route path="/faq" element={<FaqPage />} />
                    <Route path="/credits" element={<CreditsPage />} />
                  </Routes>
                </Suspense>
              </main>
              <SiteFooter />
            </div>
            <Toaster />
          </BrowserRouter>
        </PlayerProvider>
      </TooltipProvider>
    </ThemeProvider>
  );
}

const root = document.getElementById("root");
if (root)
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
