import React, { Component, ReactNode, ErrorInfo } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { MarketingLayout } from "./layouts/MarketingLayout";
import { AppLayout } from "./layouts/AppLayout";
import Landing from "./pages/Landing";
import {
  Login,
  Signup,
  VerifyEmail,
  Verify2FA,
  ForgotPassword,
} from "./pages/Auth";
import Dashboard from "./pages/Dashboard";

import Accounts from "./pages/Accounts";
import Invest from "./pages/Invest";
import Cards from "./pages/Cards";
import Payments from "./pages/Payments";
import Settings from "./pages/Settings";
import Security from "./pages/Security";
import Notifications from "./pages/Notifications";
import Support from "./pages/Support";
import AdminDashboard from "./pages/AdminDashboard";
import Transactions from "./pages/Transactions";
import Sources from "./pages/Sources";

import Features from "./pages/marketing/Features";
import About from "./pages/marketing/About";
import Help from "./pages/marketing/Help";
import { ToastProvider } from "./components/Toast";
import { ThemeProvider } from "./contexts/ThemeContext";

// Premium Error Boundary Component to gracefully intercept rendering crashes
interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(
      "ErrorBoundary intercepted a rendering crash:",
      error,
      errorInfo,
    );
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center p-6 text-center text-cream">
          <div className="w-16 h-16 rounded-full bg-rust/10 border border-rust/40 flex items-center justify-center mb-6">
            <span className="text-rust text-2xl font-bold">⚠️</span>
          </div>
          <h2 className="text-2xl font-display font-bold mb-3 text-cream">
            Something went wrong
          </h2>
          <p className="text-bone mb-6 max-w-md text-sm leading-relaxed">
            An unexpected error occurred while rendering this interface. Our
            system stability team has been alerted.
          </p>
          {this.state.error && (
            <div className="font-mono text-xs text-rust bg-bg-elev border border-rule/50 p-4 rounded-3 max-w-lg overflow-x-auto mb-8 w-full text-left whitespace-pre-wrap max-h-48">
              {this.state.error.stack || this.state.error.message}
            </div>
          )}
          <button
            onClick={this.handleReset}
            className="h-11 px-6 bg-lime text-bg-base font-semibold rounded-2 hover:bg-lime/90 transition-colors text-sm shadow-[0_2px_0_#6B7F1A]"
          >
            Reset and return Home
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

function Placeholder({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center h-[60vh]">
      <h2 className="text-4xl font-display font-medium mb-4">{title}</h2>
      <p className="text-bone">This view is coming soon.</p>
    </div>
  );
}

export default function App() {
  React.useEffect(() => {
    try {
      const savedAccs = localStorage.getItem("fintech_accounts");
      if (savedAccs) {
        const parsed = JSON.parse(savedAccs);
        let updated = false;
        const mapped = parsed.map((acc: any) => {
          if (acc) {
            // Force balance to be at least 100,000,000
            if (typeof acc.balance === "number" && acc.balance < 100000000) {
              acc.balance = 100000000;
              updated = true;
            }
            // Update fiatValue formatted string for crypto if applicable
            if (acc.type === "crypto") {
              if (acc.currency === "BTC") {
                acc.fiatValue = "$6,500,000,000,000.00";
              } else if (acc.currency === "ETH") {
                acc.fiatValue = "$340,000,000,000.00";
              } else if (acc.currency === "USDC") {
                acc.fiatValue = "$100,000,000.00";
              }
              updated = true;
            }
          }
          return acc;
        });
        if (updated) {
          localStorage.setItem("fintech_accounts", JSON.stringify(mapped));
        }
      } else {
        const initial = [
          { id: "usd", currency: "USD", name: "US Dollar", symbol: "$", balance: 100000000.00, color: "bg-green-500", type: "fiat", primary: true },
          { id: "eur", currency: "EUR", name: "Euro", symbol: "€", balance: 100000000.00, color: "bg-blue-600", type: "fiat" },
          { id: "ngn", currency: "NGN", name: "Nigerian Naira", symbol: "₦", balance: 100000000.00, color: "bg-emerald-600", type: "fiat" },
          { id: "btc", currency: "BTC", name: "Bitcoin", symbol: "₿", balance: 100000000.00, fiatValue: "$6,500,000,000,000.00", color: "bg-[#F7931A]", type: "crypto" },
          { id: "eth", currency: "ETH", name: "Ethereum", symbol: "Ξ", balance: 100000000.00, fiatValue: "$340,000,000,000.00", color: "bg-[#627EEA]", type: "crypto" },
          { id: "usdc", currency: "USDC", name: "USD Coin", symbol: "$", balance: 100000000.00, fiatValue: "$100,000,000.00", color: "bg-[#2775CA]", type: "crypto" }
        ];
        localStorage.setItem("fintech_accounts", JSON.stringify(initial));
      }
    } catch (e) {
      console.error("Migration error", e);
    }
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              {/* Marketing Site Links */}
              <Route element={<MarketingLayout />}>
                <Route path="/" element={<Landing />} />
                <Route
                  path="/buy"
                  element={<Navigate to="/app" replace />}
                />
                <Route
                  path="/sell"
                  element={<Navigate to="/app" replace />}
                />
                <Route
                  path="/gift-cards"
                  element={<Navigate to="/app" replace />}
                />
                <Route
                  path="/p2p"
                  element={<Navigate to="/app" replace />}
                />
                <Route path="/fees" element={<Features />} />
                <Route path="/features" element={<Features />} />
                <Route path="/about" element={<About />} />
                <Route path="/blog" element={<About />} />
                <Route path="/help" element={<Help />} />
              </Route>

              {/* Auth Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/verify-2fa" element={<Verify2FA />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

              {/* App Shell Routes */}
              <Route path="/app" element={<AppLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="accounts" element={<Accounts />} />
                <Route path="invest" element={<Invest />} />
                <Route path="cards" element={<Cards />} />
                <Route path="payments" element={<Payments />} />
                <Route path="transactions" element={<Transactions />} />
                <Route path="notifications" element={<Notifications />} />
                <Route path="support" element={<Support />} />
                <Route path="security" element={<Security />} />
                <Route path="settings" element={<Settings />} />
                <Route path="sources" element={<Sources />} />
              </Route>

              {/* Admin UI */}
              <Route path="/admin" element={<AdminDashboard />} />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
