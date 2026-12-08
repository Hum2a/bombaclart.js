import { Component, lazy, StrictMode, Suspense, useEffect, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes, useLocation } from "react-router";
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

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

class RouteErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <p className="px-4 py-10 text-muted-foreground">
          This page failed to load.{" "}
          <button type="button" className="underline" onClick={() => window.location.reload()}>
            Reload
          </button>
        </p>
      );
    }
    return this.props.children;
  }
}

function PageRoutes() {
  const { pathname } = useLocation();
  return (
    <RouteErrorBoundary key={pathname}>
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
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </RouteErrorBoundary>
  );
}

function NotFound() {
  return (
    <p className="mx-auto max-w-6xl px-4 py-16 text-muted-foreground">
      That page is not in the docs. The soundboard is on the home page.
    </p>
  );
}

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
              <ScrollToTop />
              <SiteHeader />
              <main id="content" className="flex-1">
                <PageRoutes />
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
