import React, { useState } from "react";
import { ArrowLeft, CheckCircle2, AlertCircle, KeyRound, Mail, Lock } from "lucide-react";
import { ROUTES, useRouter } from "../router/RouterContext";
import { apiClient, HAS_LIVE_COGNITO } from "../api/client";

export default function LoginPage({ onAuthenticated }) {
  const { navigate } = useRouter();
  const [tab, setTab] = useState("signin"); // "signin" | "signup"
  const [awaitingVerification, setAwaitingVerification] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const token = await apiClient.cognitoSignIn(email.trim(), password);
      onAuthenticated(token, email.trim());
    } catch (err) {
      setError(err.message || "Sign in failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      await apiClient.cognitoSignUp(email.trim(), password);
      // Inline transition inside the exact same card — NO separate verify tab card
      setAwaitingVerification(true);
      setInfo(
        HAS_LIVE_COGNITO
          ? `We sent a 6-digit verification code to ${email.trim()}.`
          : `Demo mode: enter any 6-digit code (e.g. 123456) to verify ${email.trim()}.`
      );
    } catch (err) {
      setError(err.message || "Sign up failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await apiClient.cognitoConfirmSignUp(email.trim(), verificationCode);
      const token = await apiClient.cognitoSignIn(email.trim(), password);
      onAuthenticated(token, email.trim());
    } catch (err) {
      setError(err.message || "Invalid verification code");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setTab("signin");
    setAwaitingVerification(false);
    setEmail("dadi_rasoi@strandsofspices.demo");
    setPassword("SpicePass123!");
    setError("");
  };

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-3xl border border-stone-200/80 bg-white p-7 shadow-xl shadow-orange-950/5 sm:p-8">
        <button
          type="button"
          onClick={() => navigate(ROUTES.HOME)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 transition hover:text-orange-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </button>

        <h1
          className="mt-4 text-3xl font-bold text-stone-900"
          style={{ fontFamily: "'Fraunces', Georgia, serif" }}
        >
          {awaitingVerification
            ? "Verify Your Email"
            : tab === "signin"
            ? "Cook Studio Sign In"
            : "Create Your Account"}
        </h1>
        <p className="mt-1.5 text-sm text-stone-500">
          {awaitingVerification
            ? "Confirm your Cognito verification code to open the dashboard."
            : "Access your protected StrandsOfSpices recipe library."}
        </p>

        {/* Only Sign In and Sign Up tabs — NO separate Verify Code tab */}
        {!awaitingVerification && (
          <div className="mt-6 grid grid-cols-2 rounded-xl bg-stone-100 p-1">
            <button
              type="button"
              onClick={() => {
                setTab("signin");
                setError("");
                setInfo("");
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                tab === "signin" ? "bg-white text-stone-900 shadow-sm" : "text-stone-500"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("signup");
                setError("");
                setInfo("");
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                tab === "signup" ? "bg-white text-stone-900 shadow-sm" : "text-stone-500"
              }`}
            >
              Sign Up
            </button>
          </div>
        )}

        {info && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>{info}</span>
          </div>
        )}

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {awaitingVerification ? (
          <form onSubmit={handleVerify} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Verification Code
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-stone-400" />
                <input
                  type="text"
                  required
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  placeholder="Enter 6-digit code"
                  className="w-full rounded-xl border border-stone-300 py-2.5 pl-10 pr-4 text-sm tracking-widest focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/15"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-orange-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Verify & Go to Dashboard"}
            </button>
            <button
              type="button"
              onClick={() => {
                setAwaitingVerification(false);
                setError("");
                setInfo("");
              }}
              className="w-full text-center text-xs font-semibold text-stone-500 hover:text-stone-800"
            >
              Change email address
            </button>
          </form>
        ) : (
          <form
            onSubmit={tab === "signin" ? handleSignIn : handleSignUp}
            className="mt-5 space-y-4"
          >
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-stone-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-stone-300 py-2.5 pl-10 pr-4 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/15"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-stone-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-stone-300 py-2.5 pl-10 pr-4 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/15"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 py-3 text-sm font-semibold text-white shadow-md shadow-orange-600/20 transition hover:brightness-105 disabled:opacity-50"
            >
              {loading
                ? "Please wait..."
                : tab === "signin"
                ? "Sign In to Dashboard"
                : "Sign Up & Send Code"}
            </button>
          </form>
        )}

        {!HAS_LIVE_COGNITO && !awaitingVerification && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-center">
            <p className="text-[11px] text-amber-900">
              Preview mode active (Cognito env vars not set).
            </p>
            <button
              type="button"
              onClick={fillDemo}
              className="mt-1 text-xs font-bold text-orange-700 hover:underline"
            >
              One-click fill demo credentials
            </button>
          </div>
        )}
      </div>
    </div>
  );
}