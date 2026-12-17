"use client";

import About from "./sections/about";
import Hero from "./sections/hero";
import Projects from "./sections/projects";
import Skills from "./sections/skills";
import Contact from "./sections/contact";
import Experience from "./sections/experience";
export default function Home() {
  return (
    <main className="flex flex-col">
      <About />
      <Projects />
      <Hero />
      <Skills />
      <Experience />
      <Contact />
    </main>
  );
}
