import Navigation from "@/components/Navigation";
import ChatWidget from "@/components/ChatWidget";
import Hero from "@/sections/Hero";
import Projects from "@/sections/Projects";
import Philosophy from "@/sections/Philosophy";
import Team from "@/sections/Team";
import Awards from "@/sections/Awards";
import Contact from "@/sections/Contact";
import Footer from "@/sections/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#141414]">
      <Navigation />
      <Hero />
      <Projects />
      <Philosophy />
      <Team />
      <Awards />
      <Contact />
      <Footer />
      <ChatWidget />
    </div>
  );
}
