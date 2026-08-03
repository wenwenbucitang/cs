import { useState, useEffect } from "react";
import { Link } from "react-router";
import { useI18n } from "@/contexts/i18n-context";
import { useAuth } from "@/hooks/useAuth";
import { Menu, X, Globe, ChevronDown, Shield } from "lucide-react";

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const { t, lang, setLang } = useI18n();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 100);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { href: "#projects", label: t("nav.projects") },
    { href: "#philosophy", label: t("nav.philosophy") },
    { href: "#team", label: t("nav.team") },
    { href: "#awards", label: t("nav.awards") },
    { href: "#contact", label: t("nav.contact") },
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
    setMobileOpen(false);
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-[#141414]/95 backdrop-blur-xl border-b border-white/5"
            : "bg-transparent"
        }`}
        style={{ height: "72px" }}
      >
        <div
          className="flex items-center justify-between h-full mx-auto"
          style={{
            paddingLeft: "clamp(24px, 4vw, 80px)",
            paddingRight: "clamp(24px, 4vw, 80px)",
          }}
        >
          {/* Logo */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="text-white text-xs font-medium tracking-[0.15em] uppercase hover:text-[#C4A77D] transition-colors duration-300"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            MERIDIAN
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="text-white/70 text-[10px] font-normal tracking-[0.08em] uppercase hover:text-[#C4A77D] transition-colors duration-300 cursor-pointer"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Right Section */}
          <div className="hidden lg:flex items-center gap-4">
            {/* Language Switcher */}
            <div className="relative">
              <button
                onClick={() => setLangOpen(!langOpen)}
                className="flex items-center gap-1 text-white/70 text-[10px] tracking-[0.08em] uppercase hover:text-[#C4A77D] transition-colors duration-300"
              >
                <Globe size={12} />
                {lang === "en" ? "EN" : "中"}
                <ChevronDown size={10} />
              </button>
              {langOpen && (
                <div className="absolute top-full right-0 mt-2 py-1 glass-panel rounded min-w-[80px]">
                  <button
                    onClick={() => { setLang("en"); setLangOpen(false); }}
                    className={`block w-full text-left px-3 py-1.5 text-[11px] tracking-wide ${
                      lang === "en" ? "text-[#C4A77D]" : "text-white/70 hover:text-white"
                    }`}
                  >
                    English
                  </button>
                  <button
                    onClick={() => { setLang("zh"); setLangOpen(false); }}
                    className={`block w-full text-left px-3 py-1.5 text-[11px] tracking-wide ${
                      lang === "zh" ? "text-[#C4A77D]" : "text-white/70 hover:text-white"
                    }`}
                  >
                    中文
                  </button>
                </div>
              )}
            </div>

            {/* Admin Link */}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="text-[#C4A77D] text-[10px] tracking-[0.08em] uppercase hover:text-white transition-colors duration-300 flex items-center gap-1"
              >
                <Shield size={12} />
                {t("nav.admin")}
              </Link>
            )}

            {/* Auth */}
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <span className="text-white/50 text-[10px]">{user?.name}</span>
                <button
                  onClick={logout}
                  className="text-white/70 text-[10px] tracking-[0.08em] uppercase border border-white/20 px-4 py-2 hover:bg-white hover:text-[#141414] transition-all duration-400"
                >
                  {t("nav.logout")}
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="text-white/70 text-[10px] tracking-[0.08em] uppercase border border-white/20 px-4 py-2 hover:bg-white hover:text-[#141414] transition-all duration-400"
              >
                {t("nav.login")}
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden text-white/70 hover:text-white transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-[#141414]/98 backdrop-blur-xl lg:hidden pt-20">
          <div className="flex flex-col items-center gap-6 py-8">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="text-white/80 text-sm tracking-[0.1em] uppercase hover:text-[#C4A77D] transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="flex gap-4 mt-4">
              <button
                onClick={() => setLang("en")}
                className={`text-xs ${lang === "en" ? "text-[#C4A77D]" : "text-white/50"}`}
              >
                EN
              </button>
              <button
                onClick={() => setLang("zh")}
                className={`text-xs ${lang === "zh" ? "text-[#C4A77D]" : "text-white/50"}`}
              >
                中
              </button>
            </div>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="text-[#C4A77D] text-sm tracking-[0.1em] uppercase flex items-center gap-1"
              >
                <Shield size={14} />
                {t("nav.admin")}
              </Link>
            )}
            {isAuthenticated ? (
              <button
                onClick={logout}
                className="text-white/70 text-xs tracking-[0.08em] uppercase border border-white/20 px-6 py-2"
              >
                {t("nav.logout")}
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="text-white/70 text-xs tracking-[0.08em] uppercase border border-white/20 px-6 py-2"
              >
                {t("nav.login")}
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}
