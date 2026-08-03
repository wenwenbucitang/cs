import { useRef, useLayoutEffect, useState, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useI18n } from "@/contexts/i18n-context";

gsap.registerPlugin(ScrollTrigger);

function CountUp({ target, suffix = "", triggered }: { target: number; suffix?: string; triggered: boolean }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!triggered) return;
    let frame: number;
    const duration = 2000;
    const start = performance.now();

    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      }
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [triggered, target]);

  return <span>{count}{suffix}</span>;
}

export default function Philosophy() {
  const sectionRef = useRef<HTMLElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [statsTriggered, setStatsTriggered] = useState(false);
  const { t } = useI18n();

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      // Text reveal
      if (textRef.current) {
        gsap.fromTo(textRef.current,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: textRef.current,
              start: "20% bottom",
              toggleActions: "play none none none",
            },
          }
        );
      }

      // Stats trigger
      if (statsRef.current) {
        ScrollTrigger.create({
          trigger: statsRef.current,
          start: "30% bottom",
          onEnter: () => setStatsTriggered(true),
          once: true,
        });
      }

      // Video autoplay on scroll
      if (videoRef.current) {
        ScrollTrigger.create({
          trigger: videoRef.current,
          start: "20% bottom",
          end: "80% top",
          onEnter: () => videoRef.current?.play(),
          onLeave: () => videoRef.current?.pause(),
          onEnterBack: () => videoRef.current?.play(),
          onLeaveBack: () => videoRef.current?.pause(),
        });
      }
    }, section);

    return () => ctx.revert();
  }, []);

  const stats = [
    { value: 148, suffix: "+", label: t("philosophy.stats.projects") },
    { value: 32, suffix: "", label: t("philosophy.stats.countries") },
    { value: 26, suffix: "", label: t("philosophy.stats.awards") },
  ];

  return (
    <section
      ref={sectionRef}
      id="philosophy"
      className="relative py-32"
      style={{
        paddingLeft: "clamp(24px, 4vw, 80px)",
        paddingRight: "clamp(24px, 4vw, 80px)",
      }}
    >
      {/* Label */}
      <span
        className="text-[#C4A77D] font-medium uppercase block mb-6"
        style={{ fontSize: "10px", letterSpacing: "0.2em" }}
      >
        {t("philosophy.label")}
      </span>

      {/* Two Column Layout */}
      <div ref={textRef} className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 mb-24 opacity-0">
        {/* Left: Title */}
        <h2
          className="text-white font-light"
          style={{
            fontSize: "clamp(28px, 4vw, 48px)",
            fontWeight: 300,
            lineHeight: 1.3,
          }}
        >
          {t("philosophy.title")}
        </h2>

        {/* Right: Description */}
        <div className="flex flex-col gap-6">
          <p
            className="text-white/70"
            style={{ fontSize: "16px", lineHeight: 1.8 }}
          >
            {t("philosophy.p1")}
          </p>
          <p
            className="text-white/70"
            style={{ fontSize: "16px", lineHeight: 1.8 }}
          >
            {t("philosophy.p2")}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div
        ref={statsRef}
        className="grid grid-cols-3 gap-8 mb-24 border-t border-white/10 pt-12"
      >
        {stats.map((stat) => (
          <div key={stat.label} className="text-center lg:text-left">
            <div
              className="text-white font-extralight mb-2"
              style={{
                fontSize: "clamp(36px, 5vw, 60px)",
                fontWeight: 200,
              }}
            >
              <CountUp target={stat.value} suffix={stat.suffix} triggered={statsTriggered} />
            </div>
            <span
              className="text-white/50 uppercase"
              style={{ fontSize: "10px", letterSpacing: "0.1em" }}
            >
              {stat.label}
            </span>
          </div>
        ))}
      </div>

      {/* Video */}
      <div className="w-full" style={{ aspectRatio: "16 / 9" }}>
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          className="w-full h-full object-cover"
        >
          <source src="/videos/philosophy-v3.mp4" type="video/mp4" />
        </video>
      </div>
    </section>
  );
}
