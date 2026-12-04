import { Hero } from "@/components/hero/Hero";
import { About } from "@/components/layout/About";
import { Work } from "@/components/projects/Work";
import { Experience } from "@/components/experience/Experience";
import { Skills } from "@/components/skills/Skills";
import { Contact } from "@/components/contact/Contact";
import { Marquee } from "@/components/layout/Marquee";
import { Motion } from "@/components/motion/Motion";
import { ZoomTransition } from "@/components/motion/ZoomTransition";

export default function Home() {
  return (
    <>
      <Hero />
      <ZoomTransition text="About" focus={2} accent="me." label="01 / About" from="ink" to="paper" />
      <About />
      <Marquee />
      <Work />
      <Experience />
      <Skills />
      <Contact />
      <Motion />
    </>
  );
}
