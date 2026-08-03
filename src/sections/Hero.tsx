import { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useI18n } from "@/contexts/i18n-context";

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const { t } = useI18n();

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const label = labelRef.current;
    const title = titleRef.current;
    const subtitle = subtitleRef.current;
    const cta = ctaRef.current;
    const scrollIndicator = scrollIndicatorRef.current;
    const content = contentRef.current;
    if (!section || !label || !title || !subtitle || !cta || !scrollIndicator || !content) return;

    const ctx = gsap.context(() => {
      // Entry animations
      gsap.fromTo(label,
        { opacity: 0 },
        { opacity: 1, duration: 0.6, delay: 0.4, ease: "power2.out" }
      );
      gsap.fromTo(title,
        { opacity: 0, y: 60 },
        { opacity: 1, y: 0, duration: 1, delay: 0.6, ease: "power3.out" }
      );
      gsap.fromTo(subtitle,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.8, delay: 1.2, ease: "power2.out" }
      );
      gsap.fromTo(cta,
        { opacity: 0 },
        { opacity: 1, duration: 0.8, delay: 1.6, ease: "power2.out" }
      );

      // Scroll indicator animation
      const dot = scrollIndicator.querySelector(".scroll-dot");
      if (dot) {
        gsap.fromTo(dot,
          { y: 0, opacity: 1 },
          { y: 44, opacity: 0, duration: 2, ease: "power1.in", repeat: -1 }
        );
      }

      // Parallax on scroll
      const st = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "50% top",
        scrub: true,
        onUpdate: (self) => {
          const progress = self.progress;
          gsap.set(content, {
            y: -150 * progress,
            opacity: 1 - progress,
          });
        },
      });

      return () => { st.kill(); };
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden"
      style={{ height: "100vh" }}
    >
      {/* Background Video */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source src="/videos/hero-skyscraper.mp4" type="video/mp4" />
      </video>

      {/* Gradient Overlay */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(to bottom, rgba(26,26,26,0.3) 0%, rgba(26,26,26,0.1) 40%, rgba(26,26,26,0.6) 100%)",
        }}
      />

      {/* Content */}
      <div
        ref={contentRef}
        className="relative z-10 flex flex-col justify-center h-full"
        style={{
          paddingLeft: "clamp(24px, 4vw, 80px)",
          paddingRight: "clamp(24px, 4vw, 80px)",
        }}
      >
        <div ref={labelRef} className="opacity-0 mb-6">
          <span
            className="text-[#C4A77D] font-medium uppercase"
            style={{ fontSize: "10px", letterSpacing: "0.1em" }}
          >
            {t("hero.est")}
          </span>
        </div>

        <h1
          ref={titleRef}
          className="text-white font-light uppercase leading-none mb-8 opacity-0"
          style={{
            fontSize: "clamp(48px, 8vw, 120px)",
            fontWeight: 300,
            letterSpacing: "-0.03em",
          }}
        >
          {t("hero.title")}
        </h1>

        <p
          ref={subtitleRef}
          className="text-white/80 mb-10 opacity-0"
          style={{
            fontSize: "18px",
            maxWidth: "480px",
            lineHeight: 1.8,
          }}
        >
          {t("hero.subtitle")}
        </p>

        <a
          ref={ctaRef}
          href="#projects"
          onClick={(e) => {
            e.preventDefault();
            document.querySelector("#projects")?.scrollIntoView({ behavior: "smooth" });
          }}
          className="inline-block text-white text-xs tracking-[0.05em] uppercase border border-white px-10 py-3.5 w-fit hover:bg-white hover:text-[#1A1A1A] transition-all duration-400 opacity-0"
        >
          {t("hero.cta")}
        </a>
      </div>

      {/* Scroll Indicator */}
      <div
        ref={scrollIndicatorRef}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center"
      >
        <div className="relative w-px h-[60px] bg-white/30">
          <div className="scroll-dot absolute top-0 left-1/2 -translate-x-1/2 w-[5px] h-[5px] rounded-full bg-white" />
        </div>
      </div>
    </section>
  );
}
