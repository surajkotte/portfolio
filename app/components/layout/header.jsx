"use client";

import React, { useEffect, useState } from "react";
import { Sparkles, ArrowUpRight } from "lucide-react";

const Header = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
        scrolled
          ? "bg-background/80 backdrop-blur-md border-b border-border"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 font-sans">
        <a href="#about" className="flex items-center gap-2.5">
          <span className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg glass">
            <Sparkles className="h-4 w-4 text-neon" />
            <span className="absolute inset-0 rounded-lg animate-pulse-ring" />
          </span>
          <span className="flex items-center text-neon font-bold">
            Suraj Kotte
          </span>
        </a>

        <nav className="hidden md:flex gap-5" id="tabs">
          <a
            href="#about"
            className="hover:text-foreground transition-colors text-muted-foreground"
            data-section="home"
          >
            about.tsx
          </a>
          <a
            href="#skills"
            className="hover:text-foreground transition-colors text-muted-foreground"
            data-section="skills"
          >
            stack.json
          </a>
          <a
            href="#projects"
            className="hover:text-foreground transition-colors text-muted-foreground"
            data-section="projects"
          >
            projects/
          </a>
          <a
            href="#experience"
            className="hover:text-foreground transition-colors text-muted-foreground"
            data-section="about"
          >
            experience
          </a>
          <a
            href="#contact"
            className="hover:text-foreground transition-colors text-muted-foreground"
            data-section="contact"
          >
            contact.sh
          </a>
        </nav>

        <a
          href="#contact"
          className="group inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-transform hover:scale-[1.03]"
        >
          Let's talk
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      </div>
    </header>
  );
};

export default Header;
