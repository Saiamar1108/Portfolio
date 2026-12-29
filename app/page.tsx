import { Hero } from "@/components/hero/Hero";
import { Work } from "@/components/projects/Work";
import { Experience } from "@/components/experience/Experience";
import { Ratings } from "@/components/ratings/Ratings";
import { About } from "@/components/layout/About";
import { Contact } from "@/components/contact/Contact";
import { Motion } from "@/components/motion/Motion";

export default function Home() {
  return (
    <>
      <Hero />
      <Work />
      <Experience />
      <Ratings />
      <About />
      <Contact />
      <Motion />
    </>
  );
}
