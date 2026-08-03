import { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useI18n } from "@/contexts/i18n-context";

gsap.registerPlugin(ScrollTrigger);

const projectIds = ["1", "2", "3", "4"];
const projectImages: Record<string, string> = {
  "1": "/images/project-1.jpg",
  "2": "/images/project-2.jpg",
  "3": "/images/project-3.jpg",
  "4": "/images/project-4.jpg",
};

export default function Projects() {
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
          { opacity: 0, y: 60 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power2.out",
            scrollTrigger: {
              trigger: card,
              start: "20% bottom",
              toggleActions: "play none none none",
            },
            delay: i * 0.15,
          }
        );
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="projects"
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
          {t("projects.label")}
        </span>
        <h2
          className="text-white font-light uppercase"
          style={{
            fontSize: "clamp(36px, 6vw, 72px)",
            fontWeight: 300,
            lineHeight: 1,
          }}
        >
          {t("projects.title")}
        </h2>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {projectIds.map((id, i) => (
          <div
            key={id}
            ref={(el) => { cardsRef.current[i] = el; }}
            className="group cursor-pointer opacity-0"
          >
            {/* Image */}
            <div
              className="relative overflow-hidden mb-5"
              style={{ aspectRatio: "16 / 10" }}
            >
              <img
                src={projectImages[id]}
                alt={t(`project.${id}.name`)}
                className="w-full h-full object-cover transition-transform ease-out group-hover:scale-105"
                style={{ transitionDuration: "800ms" }}
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: "linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 50%)",
                }}
              />
              <span
                className="absolute top-4 left-4 text-[#C4A77D] font-medium"
                style={{ fontSize: "11px", letterSpacing: "0.1em" }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>

            {/* Info */}
            <h3
              className="text-white font-light mb-1"
              style={{ fontSize: "28px", fontWeight: 300 }}
            >
              {t(`project.${id}.name`)}
            </h3>
            <p className="text-[#C4A77D] mb-3" style={{ fontSize: "12px" }}>
              {t(`project.${id}.location`)}
            </p>
            <p className="text-white/70" style={{ fontSize: "14px" }}>
              {t(`project.${id}.desc`)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
