import { LockGate } from "@/components/layout/LockGate";
import { OfflineBanner } from "@/components/layout/OfflineBanner";
import { ScreenErrorBoundary } from "@/components/layout/ScreenErrorBoundary";
import { UpdateGate } from "@/components/layout/UpdateGate";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { HideValuesProvider } from "@/contexts/hide-values-context";
import { queryClient } from "@/lib/query-client";
import { QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";

const Auth = lazy(() => import("./pages/Auth"));
const Budgets = lazy(() => import("./pages/Budgets"));
const Contacts = lazy(() => import("./pages/Contacts"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const NewPassword = lazy(() => import("./pages/NewPassword"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Reports = lazy(() => import("./pages/Reports"));
const ResetCode = lazy(() => import("./pages/ResetCode"));
const TransactionsList = lazy(() => import("./pages/TransactionsList"));
const Stocks = lazy(() => import("./pages/Stocks"));
const CdbHistory = lazy(() => import("./pages/CdbHistory"));
const VerifyTokenEmail = lazy(() => import("./pages/VerifyTokenEmail"));
const Account = lazy(() => import("./pages/Account"));

const NormalizeSlashes = () => {
  const location = useLocation();

  if (location.pathname.includes("//")) {
    const normalized = location.pathname.replace(/\/+/g, "/");
    return <Navigate to={normalized + location.search} replace />;
  }

  return null;
};

const AppRoutes = () => {
  const location = useLocation();

  return (
    <div key={location.pathname} className="route-transition">
      <NormalizeSlashes />
      <ScreenErrorBoundary>
        <Suspense fallback={<div className="min-h-screen bg-background" />}>
          <Routes location={location}>
            <Route path="/" element={<Navigate to="/auth" replace />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-code" element={<ResetCode />} />
            <Route path="/new-password" element={<NewPassword />} />
            <Route path="/verify-email/:id" element={<VerifyTokenEmail />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/contacts"
              element={
                <ProtectedRoute>
                  <Contacts />
                </ProtectedRoute>
              }
            />
            <Route
              path="/budgets"
              element={
                <ProtectedRoute>
                  <Budgets />
                </ProtectedRoute>
              }
            />
            <Route
              path="/transactions-list"
              element={
                <ProtectedRoute>
                  <TransactionsList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/stocks"
              element={
                <ProtectedRoute>
                  <Stocks />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reports"
              element={
                <ProtectedRoute>
                  <Reports />
                </ProtectedRoute>
              }
            />
            <Route
              path="/cdb-history"
              element={
                <ProtectedRoute>
                  <CdbHistory />
                </ProtectedRoute>
              }
            />
            <Route
              path="/account"
              element={
                <ProtectedRoute>
                  <Account />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </ScreenErrorBoundary>
    </div>
  );
};

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
    <HideValuesProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <OfflineBanner />
          <Sonner position="top-right" />
          <UpdateGate>
            <LockGate>
              <BrowserRouter>
                <AppRoutes />
              </BrowserRouter>
            </LockGate>
          </UpdateGate>
        </TooltipProvider>
      </QueryClientProvider>
    </HideValuesProvider>
  </ThemeProvider>
);

export default App;
