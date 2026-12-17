import React from "react";
import { Bot, Code2, Cloud, Zap } from "lucide-react";
const Hero = () => {
  const capabilities = [
    {
      icon: Bot,
      title: "Agentic AI Systems",
      desc: "Design multi-agent architectures with planning, memory, tool use, and human-in-the-loop guardrails.",
    },
    {
      icon: Code2,
      title: "Full-Stack Product",
      desc: "Ship polished web apps end-to-end — from schema and API design to accessible, delightful UI.",
    },
    {
      icon: Cloud,
      title: "Cloud & Infra",
      desc: "Deploy resilient services on AWS with observability, edge caching, and cost-aware scaling.",
    },
    {
      icon: Zap,
      title: "Performance",
      desc: "Profile, batch, and stream. Sub-second TTIs and streaming LLM UIs that feel instant.",
    },
  ];
  return (
    <section id="capabilities" className="mx-auto max-w-6xl px-6 py-28">
      <div className="mb-14 flex items-end justify-between gap-6">
        <div>
          <div className="font-mono text-xs uppercase tracking-widest text-neon">
            / capabilities
          </div>
          <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight md:text-5xl">
            What I build, end to end.
          </h2>
        </div>
        <p className="hidden max-w-sm text-sm text-muted-foreground md:block">
          Deep in the stack, close to the product. Comfortable moving from a
          blank Figma file to a deployed multi-agent pipeline.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {capabilities.map((c, i) => {
          const Icon = c.icon;
          return (
            <div
              key={c.title}
              className="group relative overflow-hidden rounded-2xl glass p-6 transition-all duration-500 hover:-translate-y-1 hover:border-neon/40"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-neon/10 blur-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <div className="relative">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-neon transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold">
                  {c.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {c.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Hero;
