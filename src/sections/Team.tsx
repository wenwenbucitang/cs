import { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useI18n } from "@/contexts/i18n-context";

gsap.registerPlugin(ScrollTrigger);

const teamIds = ["1", "2", "3", "4", "5", "6", "7", "8"];
const teamImages: Record<string, string> = {
  "1": "/images/team-1.jpg",
  "2": "/images/team-2.jpg",
  "3": "/images/team-3.jpg",
  "4": "/images/team-4.jpg",
  "5": "/images/team-5.jpg",
  "6": "/images/team-6.jpg",
  "7": "/images/team-7.jpg",
  "8": "/images/team-8.jpg",
};

export default function Team() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const { t } = useI18n();

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      cardsRef.current.forEach((card, i) => {
        if (!card) return;
        gsap.fromTo(card,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: "power2.out",
            scrollTrigger: {
              trigger: card,
              start: "20% bottom",
              toggleActions: "play none none none",
            },
            delay: i * 0.08,
          }
        );
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="team"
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
          {t("team.label")}
        </span>
        <h2
          className="text-white font-light"
          style={{
            fontSize: "clamp(36px, 6vw, 72px)",
            fontWeight: 300,
            lineHeight: 1,
          }}
        >
          {t("team.title")}
        </h2>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {teamIds.map((id, i) => (
          <div
            key={id}
            ref={(el) => { cardsRef.current[i] = el; }}
            className="group opacity-0 border border-transparent hover:border-[rgba(196,167,125,0.3)] transition-all duration-300"
          >
            <div className="aspect-square overflow-hidden mb-4">
              <img
                src={teamImages[id]}
                alt={t(`team.${id}.name`)}
                className="w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 transition-all duration-500"
              />
            </div>
            <div className="px-2 pb-4">
              <h3 className="text-white" style={{ fontSize: "16px", fontWeight: 400 }}>
                {t(`team.${id}.name`)}
              </h3>
              <p className="text-[#C4A77D] mt-0.5" style={{ fontSize: "12px" }}>
                {t(`team.${id}.role`)}
              </p>
              <p className="text-white/50 mt-1" style={{ fontSize: "11px" }}>
                {t(`team.${id}.specialty`)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
