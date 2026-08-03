import { useState } from "react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc-client";
import { useI18n } from "@/contexts/i18n-context";
import { ArrowLeft } from "lucide-react";

function getOAuthUrl(): string | null {
  const kimiAuthUrl = import.meta.env.VITE_KIMI_AUTH_URL?.trim();
  const appID = import.meta.env.VITE_APP_ID?.trim();
  if (!kimiAuthUrl || !appID) return null;

  const redirectUri = `${window.location.origin}/api/oauth/callback`;
  const state = btoa(redirectUri);

  try {
    const url = new URL("/api/oauth/authorize", kimiAuthUrl);
    url.searchParams.set("client_id", appID);
    url.searchParams.set("redirect_uri", redirectUri);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", "profile");
    url.searchParams.set("state", state);

    return url.toString();
  } catch {
    return null;
  }
}

export default function Login() {
  const { t } = useI18n();
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    username: "",
    password: "",
    displayName: "",
    email: "",
  });
  const [error, setError] = useState("");
  const oauthUrl = getOAuthUrl();

  const loginMutation = trpc.localAuth.login.useMutation({
    onSuccess: (data) => {
      localStorage.setItem("local_auth_token", data.token);
      window.location.href = "/";
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const registerMutation = trpc.localAuth.register.useMutation({
    onSuccess: () => {
      setIsRegister(false);
      setError("");
      setForm((current) => ({ ...current, password: "" }));
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const username = form.username.trim();
    if (isRegister) {
      registerMutation.mutate({
        username,
        password: form.password,
        displayName: form.displayName.trim() || undefined,
        email: form.email.trim() || undefined,
      });
    } else {
      loginMutation.mutate({
        username,
        password: form.password,
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#141414] flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        {/* Back Link */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-white/50 text-xs tracking-wide hover:text-[#C4A77D] transition-colors mb-12"
        >
          <ArrowLeft size={14} />
          {t("login.back")}
        </Link>

        {/* Header */}
        <div className="mb-10">
          <h1 className="text-white text-2xl font-light mb-2">{t("login.title")}</h1>
          <p className="text-white/50 text-sm">{t("login.subtitle")}</p>
        </div>

        {/* OAuth Button */}
        {oauthUrl ? (
          <button
            onClick={() => {
              window.location.assign(oauthUrl);
            }}
            className="w-full bg-white text-[#141414] py-3 text-xs tracking-[0.08em] uppercase font-medium hover:bg-[#C4A77D] transition-colors duration-300 mb-8"
          >
            {t("login.oauth")}
          </button>
        ) : (
          <p className="text-white/35 text-xs mb-8">
            {t("login.oauthUnavailable")}
          </p>
        )}

        {/* Divider */}
        <div className="flex items-center gap-4 mb-8">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-white/30 text-[10px] uppercase tracking-wide">
            {isRegister ? t("login.register.title") : t("login.local.title")}
          </span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        {/* Error */}
        {error && (
          <p className="text-red-400 text-xs mb-4">{error}</p>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label className="text-white/50 uppercase block mb-2" style={{ fontSize: "10px", letterSpacing: "0.1em" }}>
              {t("login.local.username")}
            </label>
            <input
              type="text"
              required
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="w-full bg-transparent border-b border-white/10 text-white py-2 focus:border-[#C4A77D] outline-none transition-colors duration-300"
              style={{ fontSize: "14px" }}
            />
          </div>

          {isRegister && (
            <>
              <div>
                <label className="text-white/50 uppercase block mb-2" style={{ fontSize: "10px", letterSpacing: "0.1em" }}>
                  {t("login.register.displayName")}
                </label>
                <input
                  type="text"
                  value={form.displayName}
                  onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                  className="w-full bg-transparent border-b border-white/10 text-white py-2 focus:border-[#C4A77D] outline-none transition-colors duration-300"
                  style={{ fontSize: "14px" }}
                />
              </div>
              <div>
                <label className="text-white/50 uppercase block mb-2" style={{ fontSize: "10px", letterSpacing: "0.1em" }}>
                  {t("login.register.email")}
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full bg-transparent border-b border-white/10 text-white py-2 focus:border-[#C4A77D] outline-none transition-colors duration-300"
                  style={{ fontSize: "14px" }}
                />
              </div>
            </>
          )}

          <div>
            <label className="text-white/50 uppercase block mb-2" style={{ fontSize: "10px", letterSpacing: "0.1em" }}>
              {t("login.local.password")}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full bg-transparent border-b border-white/10 text-white py-2 focus:border-[#C4A77D] outline-none transition-colors duration-300"
              style={{ fontSize: "14px" }}
            />
          </div>

          <button
            type="submit"
            disabled={loginMutation.isPending || registerMutation.isPending}
            className="w-full bg-[#C4A77D] text-[#1A1A1A] py-3.5 text-xs tracking-[0.08em] uppercase font-medium hover:bg-white transition-colors duration-300 disabled:opacity-50 mt-2"
          >
            {isRegister
              ? registerMutation.isPending
                ? "..."
                : t("login.local.register")
              : loginMutation.isPending
              ? "..."
              : t("login.local.signIn")}
          </button>
        </form>

        {/* Toggle */}
        <div className="mt-6 text-center">
          <button
            onClick={() => { setIsRegister(!isRegister); setError(""); }}
            className="text-white/40 text-xs hover:text-[#C4A77D] transition-colors"
          >
            {isRegister ? t("login.switchToLogin") : t("login.switchToRegister")}
          </button>
        </div>
      </div>
    </div>
  );
}
