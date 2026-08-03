import { useRef, useLayoutEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useI18n } from "@/contexts/i18n-context";
import { trpc } from "@/providers/trpc-client";
import { MapPin, Phone, Mail, Send, MessageSquare } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const { t } = useI18n();

  const [contactForm, setContactForm] = useState({ name: "", email: "", subject: "general", message: "" });
  const [guestbookForm, setGuestbookForm] = useState({ name: "", email: "", message: "" });
  const [contactSuccess, setContactSuccess] = useState(false);
  const [guestbookSuccess, setGuestbookSuccess] = useState(false);
  const [contactError, setContactError] = useState(false);
  const [guestbookError, setGuestbookError] = useState(false);

  const contactMutation = trpc.contact.submit.useMutation({
    onSuccess: () => {
      setContactError(false);
      setContactSuccess(true);
      setContactForm({ name: "", email: "", subject: "general", message: "" });
      setTimeout(() => setContactSuccess(false), 4000);
    },
    onError: () => setContactError(true),
  });

  const guestbookMutation = trpc.guestbook.create.useMutation({
    onSuccess: () => {
      setGuestbookError(false);
      setGuestbookSuccess(true);
      setGuestbookForm({ name: "", email: "", message: "" });
      utils.guestbook.list.invalidate();
      setTimeout(() => setGuestbookSuccess(false), 4000);
    },
    onError: () => setGuestbookError(true),
  });

  const utils = trpc.useUtils();
  const {
    data: entries,
    isError: isGuestbookLoadError,
  } = trpc.guestbook.list.useQuery();

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      if (formRef.current) {
        gsap.fromTo(formRef.current,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power2.out",
            scrollTrigger: {
              trigger: formRef.current,
              start: "20% bottom",
              toggleActions: "play none none none",
            },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, []);

  const subjects = [
    { key: "general", label: t("subjects.general") },
    { key: "collaboration", label: t("subjects.collaboration") },
    { key: "media", label: t("subjects.media") },
    { key: "career", label: t("subjects.career") },
  ];

  return (
    <section
      ref={sectionRef}
      id="contact"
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
          {t("contact.label")}
        </span>
        <h2
          className="text-white font-light"
          style={{
            fontSize: "clamp(36px, 6vw, 72px)",
            fontWeight: 300,
            lineHeight: 1,
          }}
        >
          {t("contact.title")}
        </h2>
      </div>

      <div ref={formRef} className="grid grid-cols-1 lg:grid-cols-2 gap-16 opacity-0">
        {/* Left: Contact Info + Form */}
        <div>
          {/* Contact Info */}
          <div className="mb-12">
            <h3
              className="text-white/50 uppercase mb-6"
              style={{ fontSize: "10px", letterSpacing: "0.15em" }}
            >
              {t("contact.info.title")}
            </h3>
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3 text-white/70" style={{ fontSize: "14px" }}>
                <MapPin size={14} className="text-[#C4A77D]" />
                {t("contact.info.address")}
              </div>
              <div className="flex items-center gap-3 text-white/70" style={{ fontSize: "14px" }}>
                <Phone size={14} className="text-[#C4A77D]" />
                {t("contact.info.phone")}
              </div>
              <div className="flex items-center gap-3 text-white/70" style={{ fontSize: "14px" }}>
                <Mail size={14} className="text-[#C4A77D]" />
                {t("contact.info.email")}
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setContactError(false);
              contactMutation.mutate({
                name: contactForm.name.trim(),
                email: contactForm.email.trim(),
                message: contactForm.message.trim(),
                subject: subjects.find(s => s.key === contactForm.subject)?.label || contactForm.subject,
              });
            }}
            className="flex flex-col gap-6"
          >
            <div>
              <label className="text-white/50 uppercase block mb-2" style={{ fontSize: "10px", letterSpacing: "0.1em" }}>
                {t("contact.form.name")}
              </label>
              <input
                type="text"
                required
                value={contactForm.name}
                onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                className="w-full bg-transparent border-b border-white/10 text-white py-2 focus:border-[#C4A77D] outline-none transition-colors duration-300"
                style={{ fontSize: "14px" }}
              />
            </div>
            <div>
              <label className="text-white/50 uppercase block mb-2" style={{ fontSize: "10px", letterSpacing: "0.1em" }}>
                {t("contact.form.email")}
              </label>
              <input
                type="email"
                required
                value={contactForm.email}
                onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                className="w-full bg-transparent border-b border-white/10 text-white py-2 focus:border-[#C4A77D] outline-none transition-colors duration-300"
                style={{ fontSize: "14px" }}
              />
            </div>
            <div>
              <label className="text-white/50 uppercase block mb-2" style={{ fontSize: "10px", letterSpacing: "0.1em" }}>
                {t("contact.form.subject")}
              </label>
              <select
                value={contactForm.subject}
                onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                className="w-full bg-transparent border-b border-white/10 text-white py-2 focus:border-[#C4A77D] outline-none transition-colors duration-300"
                style={{ fontSize: "14px" }}
              >
                {subjects.map((s) => (
                  <option key={s.key} value={s.key} className="bg-[#141414]">{s.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-white/50 uppercase block mb-2" style={{ fontSize: "10px", letterSpacing: "0.1em" }}>
                {t("contact.form.message")}
              </label>
              <textarea
                required
                rows={4}
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                className="w-full bg-transparent border-b border-white/10 text-white py-2 focus:border-[#C4A77D] outline-none transition-colors duration-300 resize-none"
                style={{ fontSize: "14px" }}
              />
            </div>
            <button
              type="submit"
              disabled={contactMutation.isPending}
              className="w-full bg-[#C4A77D] text-[#1A1A1A] py-3.5 text-xs tracking-[0.08em] uppercase font-medium hover:bg-white transition-colors duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Send size={12} />
              {contactMutation.isPending ? t("chat.thinking") : t("contact.form.submit")}
            </button>
            {contactSuccess && (
              <p className="text-[#C4A77D] text-xs">{t("contact.form.success")}</p>
            )}
            {contactError && (
              <p className="text-red-400 text-xs" role="alert">
                {t("errors.requestFailed")}
              </p>
            )}
          </form>
        </div>

        {/* Right: Guestbook */}
        <div className="flex flex-col">
          <div className="mb-12">
            <h3
              className="text-white/50 uppercase mb-6"
              style={{ fontSize: "10px", letterSpacing: "0.15em" }}
            >
              {t("guestbook.label")}
            </h3>
          </div>

          {/* Guestbook Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setGuestbookError(false);
              guestbookMutation.mutate({
                name: guestbookForm.name.trim(),
                email: guestbookForm.email.trim(),
                message: guestbookForm.message.trim(),
              });
            }}
            className="flex flex-col gap-6"
          >
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-white/50 uppercase block mb-2" style={{ fontSize: "10px", letterSpacing: "0.1em" }}>
                  {t("guestbook.form.name")}
                </label>
                <input
                  type="text"
                  required
                  value={guestbookForm.name}
                  onChange={(e) => setGuestbookForm({ ...guestbookForm, name: e.target.value })}
                  className="w-full bg-transparent border-b border-white/10 text-white py-2 focus:border-[#C4A77D] outline-none transition-colors duration-300"
                  style={{ fontSize: "14px" }}
                />
              </div>
              <div>
                <label className="text-white/50 uppercase block mb-2" style={{ fontSize: "10px", letterSpacing: "0.1em" }}>
                  {t("guestbook.form.email")}
                </label>
                <input
                  type="email"
                  required
                  value={guestbookForm.email}
                  onChange={(e) => setGuestbookForm({ ...guestbookForm, email: e.target.value })}
                  className="w-full bg-transparent border-b border-white/10 text-white py-2 focus:border-[#C4A77D] outline-none transition-colors duration-300"
                  style={{ fontSize: "14px" }}
                />
              </div>
            </div>
            <div>
              <label className="text-white/50 uppercase block mb-2" style={{ fontSize: "10px", letterSpacing: "0.1em" }}>
                {t("guestbook.form.message")}
              </label>
              <textarea
                required
                rows={4}
                value={guestbookForm.message}
                onChange={(e) => setGuestbookForm({ ...guestbookForm, message: e.target.value })}
                className="w-full bg-transparent border-b border-white/10 text-white py-2 focus:border-[#C4A77D] outline-none transition-colors duration-300 resize-none"
                style={{ fontSize: "14px" }}
              />
            </div>
            <button
              type="submit"
              disabled={guestbookMutation.isPending}
              className="w-full bg-[#C4A77D] text-[#1A1A1A] py-3.5 text-xs tracking-[0.08em] uppercase font-medium hover:bg-white transition-colors duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <MessageSquare size={12} />
              {guestbookMutation.isPending ? t("chat.thinking") : t("guestbook.form.submit")}
            </button>
            {guestbookSuccess && (
              <p className="text-[#C4A77D] text-xs">{t("guestbook.form.success")}</p>
            )}
            {guestbookError && (
              <p className="text-red-400 text-xs" role="alert">
                {t("errors.requestFailed")}
              </p>
            )}
          </form>

          {/* Recent Entries - fills remaining space */}
          <div className="mt-10 flex-1 flex flex-col min-h-0">
            <h4
              className="text-white/50 uppercase mb-4"
              style={{ fontSize: "10px", letterSpacing: "0.15em" }}
            >
              {t("guestbook.entries")}
            </h4>
            <div className="flex-1 overflow-y-auto pr-2">
              <div className="flex flex-col gap-3">
                {entries?.slice(0, 10).map((entry) => (
                  <div key={entry.id} className="border-b border-white/5 pb-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white text-xs font-medium">{entry.name}</span>
                      <span className="text-white/30 text-[10px]">
                        {new Date(entry.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-white/60 text-xs line-clamp-2">{entry.message}</p>
                  </div>
                ))}
                {isGuestbookLoadError ? (
                  <p className="text-red-400/80 text-xs italic" role="alert">
                    {t("guestbook.loadError")}
                  </p>
                ) : !entries?.length ? (
                  <p className="text-white/30 text-xs italic">{t("guestbook.noEntries")}</p>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
