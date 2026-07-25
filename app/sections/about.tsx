"use client";
import React, { useEffect, useState } from "react";

const ROLES = [
  "Full-Stack Developer",
  "System Desgin",
  "AI Agent Builder",
  "Problem Solver",
];

function useTypewriter(words: string[]) {
  const [text, setText] = useState(words[0]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) return;

    let wordIndex = 0;
    let charIndex = words[0].length;
    let deleting = false;
    let timeout: ReturnType<typeof setTimeout>;

    const tick = () => {
      const current = words[wordIndex];

      if (!deleting) {
        charIndex++;
        if (charIndex > current.length) {
          deleting = true;
          timeout = setTimeout(tick, 1600);
          return;
        }
      } else {
        charIndex--;
        if (charIndex < 1) {
          deleting = false;
          wordIndex = (wordIndex + 1) % words.length;
          timeout = setTimeout(tick, 300);
          return;
        }
      }

      setText(words[wordIndex].slice(0, charIndex));
      timeout = setTimeout(tick, deleting ? 35 : 65);
    };

    timeout = setTimeout(tick, 2200);
    return () => clearTimeout(timeout);
  }, [words]);

  return text;
}

const About = () => {
  const role = useTypewriter(ROLES);

  return (
    <section
      id="about"
      className="relative mx-auto max-w-6xl px-6 pt-20 pb-32 md:pt-28"
    >
      <h1
        className="mt-8 font-display text-5xl font-semibold leading-[1.02] tracking-tight md:text-7xl lg:text-8xl animate-fade-up"
        style={{ animationDelay: "80ms" }}
      >
        Full-stack engineer <br />
        building <span className="text-gradient">agentic</span> software
        <span className="text-neon">.</span>
      </h1>

      <p
        className="mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground animate-fade-up md:text-xl"
        style={{ animationDelay: "160ms" }}
      >
        I&apos;m <span className="text-foreground">Suraj</span> — a software
        developer obsessed with shipping resilient full-stack products and
        autonomous AI agents that actually do the work. From LangGraph pipelines
        to pixel-perfect UIs.
      </p>

      {/* code editor mockup */}
      <div
        className="mt-14 max-w-2xl overflow-hidden rounded-2xl border border-border bg-card shadow-glow animate-fade-up"
        style={{ animationDelay: "240ms" }}
      >
        <div className="flex items-center gap-4 border-b border-border bg-secondary/40 px-4 py-3">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-border" />
            <span className="h-2.5 w-2.5 rounded-full bg-border" />
            <span className="h-2.5 w-2.5 rounded-full bg-border" />
          </div>
          <div className="flex gap-1 font-mono text-xs">
            <span className="flex items-center gap-1.5 rounded-t-md bg-card px-3 py-1 text-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-(--violet)" />
              hero.ts
            </span>
            <span className="rounded-t-md px-3 py-1 text-muted-foreground">
              hero.test.ts
            </span>
          </div>
        </div>

        <div className="flex py-5 font-mono text-sm">
          <div
            className="select-none px-4 text-right text-muted-foreground/50"
            aria-hidden="true"
          >
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <div key={n} className="leading-[26px]">
                {n}
              </div>
            ))}
          </div>

          <div className="flex-1 overflow-x-auto pr-5">
            <div className="leading-6.5 whitespace-pre">
              <span className="text-[var(--rose)]">const</span> developer ={" "}
              {"{"}
            </div>
            <div className="leading-6.5 whitespace-pre">
              &nbsp;&nbsp;<span className="text-[var(--violet)]">name</span>:{" "}
              <span className="text-[var(--amber)]">
                &apos;Suraj Kotte&apos;
              </span>
              ,
            </div>
            <div className="leading-6.5 whitespace-pre">
              &nbsp;&nbsp;<span className="text-[var(--violet)]">role</span>:{" "}
              <span className="text-[var(--amber)]">{role}</span>
              <span className="ml-0.5 inline-block h-4 w-[7px] translate-y-[3px] animate-blink bg-[var(--amber)]" />
              ,
            </div>
            <div className="leading-6.5 whitespace-pre">
              &nbsp;&nbsp;<span className="text-[var(--violet)]">focus</span>: [
              <span className="text-[var(--amber)]">&apos;AI Agents&apos;</span>
              ,{" "}
              <span className="text-[var(--amber)]">
                &apos;Full-Stack&apos;
              </span>
              ,
              <span className="text-[var(--amber)]">
                &apos;System Design&apos;
              </span>
              , <span className="text-[var(--amber)]">&apos;DX&apos;</span>],
            </div>
            <div className="leading-6.5 whitespace-pre">
              &nbsp;&nbsp;<span className="text-[var(--violet)]">location</span>
              : <span className="text-[var(--amber)]">&apos;Germany&apos;</span>
              ,<span className="text-[var(--amber)]">&apos;Remote&apos;</span>,
            </div>
            <div className="leading-6.5 whitespace-pre">
              &nbsp;&nbsp;<span className="text-[var(--violet)]">status</span>:{" "}
              <span className="text-neon">available</span>(),
            </div>
            <div className="leading-6.5 whitespace-pre">{"};"}</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
