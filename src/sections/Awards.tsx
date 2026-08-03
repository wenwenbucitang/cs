import { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useI18n } from "@/contexts/i18n-context";

gsap.registerPlugin(ScrollTrigger);

const awardIds = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];
const pubIds = ["1", "2", "3", "4", "5", "6"];

export default function Awards() {
  const sectionRef = useRef<HTMLElement>(null);
  const rowsRef = useRef<(HTMLDivElement | null)[]>([]);
  const pubsRef = useRef<(HTMLDivElement | null)[]>([]);
  const { t } = useI18n();

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      [...rowsRef.current, ...pubsRef.current].forEach((row, i) => {
        if (!row) return;
        gsap.fromTo(row,
          { opacity: 0, x: -20 },
          {
            opacity: 1,
            x: 0,
            duration: 0.5,
            ease: "power2.out",
            scrollTrigger: {
              trigger: row,
              start: "20% bottom",
              toggleActions: "play none none none",
            },
            delay: (i % 5) * 0.05,
          }
        );
      });
    }, section);

    return () => ctx.revert();
  }, []);

  const awardYears = ["2024", "2024", "2023", "2023", "2022", "2022", "2021", "2021", "2020", "2020"];
  const pubYears = ["2024", "2023", "2023", "2022", "2021", "2020"];

  return (
    <section
      ref={sectionRef}
      id="awards"
      className="relative py-32"
      style={{
        paddingLeft: "clamp(24px, 4vw, 80px)",
        paddingRight: "clamp(24px, 4vw, 80px)",
      }}
    >
      {/* Header */}
      <div className="mb-20">
        <span
          className="text-[#C4A77D] font-medium uppercase block mb-6"
          style={{ fontSize: "10px", letterSpacing: "0.2em" }}
        >
          {t("awards.label")}
        </span>
        <h2
          className="text-white font-light"
          style={{
            fontSize: "clamp(36px, 6vw, 72px)",
            fontWeight: 300,
            lineHeight: 1,
          }}
        >
          {t("awards.title")}
        </h2>
      </div>

      {/* Two Column */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Awards Column */}
        <div>
          <h3
            className="text-white/50 uppercase mb-8"
            style={{ fontSize: "10px", letterSpacing: "0.15em" }}
          >
            {t("awards.heading")}
          </h3>
          <div className="flex flex-col">
            {awardIds.map((id, i) => (
              <div
                key={id}
                ref={(el) => { rowsRef.current[i] = el; }}
                className="flex items-start gap-6 py-4 border-b border-white/5 hover:bg-white/[0.02] transition-colors duration-200 opacity-0 cursor-default"
              >
                <span
                  className="text-[#C4A77D] shrink-0"
                  style={{ fontSize: "12px", width: "40px" }}
                >
                  {awardYears[i]}
                </span>
                <div>
                  <p className="text-white" style={{ fontSize: "14px" }}>
                    {t(`award.${id}`)}
                  </p>
                  <p className="text-white/50" style={{ fontSize: "12px" }}>
                    {t(`award.${id}.project`)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Publications Column */}
        <div>
          <h3
            className="text-white/50 uppercase mb-8"
            style={{ fontSize: "10px", letterSpacing: "0.15em" }}
          >
            {t("publications.heading")}
          </h3>
          <div className="flex flex-col">
            {pubIds.map((id, i) => (
              <div
                key={id}
                ref={(el) => { pubsRef.current[i] = el; }}
                className="flex items-start gap-6 py-4 border-b border-white/5 hover:bg-white/[0.02] transition-colors duration-200 opacity-0 cursor-default"
              >
                <span
                  className="text-[#C4A77D] shrink-0"
                  style={{ fontSize: "12px", width: "40px" }}
                >
                  {pubYears[i]}
                </span>
                <div>
                  <p className="text-white" style={{ fontSize: "14px" }}>
                    {t(`pub.${id}.title`)}
                  </p>
                  <p className="text-white/50" style={{ fontSize: "12px" }}>
                    {t(`pub.${id}.publisher`)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
