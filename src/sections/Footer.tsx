import { useI18n } from "@/contexts/i18n-context";
import { ArrowUp } from "lucide-react";

export default function Footer() {
  const { t } = useI18n();

  return (
    <footer
      className="relative py-16 border-t border-white/10"
      style={{
        paddingLeft: "clamp(24px, 4vw, 80px)",
        paddingRight: "clamp(24px, 4vw, 80px)",
      }}
    >
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        {/* Left */}
        <div>
          <span className="text-white/40 text-xs tracking-[0.15em] uppercase">
            {t("footer.copyright")}
          </span>
        </div>

        {/* Right */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="text-white/40 text-xs tracking-[0.08em] uppercase hover:text-[#C4A77D] transition-colors duration-300 flex items-center gap-1"
          >
            {t("footer.backToTop")}
            <ArrowUp size={12} />
          </button>
          <span className="text-white/20">|</span>
          <span className="text-white/40 text-xs hover:text-[#C4A77D] transition-colors duration-300 cursor-pointer">
            {t("footer.privacy")}
          </span>
          <span className="text-white/20">|</span>
          <span className="text-white/40 text-xs hover:text-[#C4A77D] transition-colors duration-300 cursor-pointer">
            {t("footer.terms")}
          </span>
        </div>
      </div>
    </footer>
  );
}
