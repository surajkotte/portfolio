import React from "react";
import { Calendar } from "lucide-react";

const Experience = () => {
  const experiences = [
    {
      role: "Software Engineer",
      company: "OpenText",
      period: "Jan 2024 — Apr 2026",
      desc: "Built a Supervised Agentic AI solution with LangGraph automating approval graph generation, invoice approval, and data synthesis, boosting team productivity by 50%. Built LangGraph-orchestrated RAG pipelines that cut support ticket resolution time by 40%, and collaborated on a modular React UI for plug-and-play AI agent integration.",
      highlights: [
        "LangGraph",
        "LangChain",
        "RAG",
        "Agentic AI",
        "React",
        "RESTful APIs",
      ],
    },
    {
      role: "Associate Software Engineer",
      company: "OpenText",
      period: "Apr 2022 — Jan 2024",
      desc: "Worked on Vendor Invoice Management (VIM) in Hyderabad, applying logic modules, module pool programming, and function modules to streamline invoice workflows. Built ALV reports and dialog programming solutions, developed a custom ALV report comparing CDS vs. non-CDS views to cut QA effort, and led deployment and support of the VIM Web Approval Portal.",
      highlights: ["SAP", "ABAP", "VIM", "ALV Reports", "CDS Views"],
    },
    {
      role: "Development Engineer Intern",
      company: "OpenText",
      period: "Jan 2022 — Mar 2022",
      desc: "Used OpenText File Intelligence to identify, collect, and analyze data from multiple sources for data-driven decision-making. Designed Selenium-based automation scripts in Java to improve test coverage, reliability, and repeatability across environments.",
      highlights: ["Selenium", "Java", "Test Automation", "File Intelligence"],
    },
  ];
  return (
    <section id="experience" className="mx-auto max-w-6xl px-6 py-28">
      <div className="mb-14">
        <div className="font-mono text-xs uppercase tracking-widest text-neon">
          / experience
        </div>
        <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight md:text-5xl">
          Where I've spent my time.
        </h2>
      </div>

      <div className="relative">
        <div className="absolute left-4 top-0 bottom-0 w-px bg-gradient-to-b from-neon/60 via-neon-2/40 to-transparent md:left-1/2 md:-translate-x-1/2" />

        {experiences.map((exp, i) => (
          <div
            key={exp.company+i}
            className="relative mb-12 last:mb-0 md:mb-0 md:grid md:grid-cols-2 md:gap-8"
          >
            <div
              className={[
                "animate-on-scroll pl-12 md:pl-0",
                i % 2 === 0
                  ? "md:pr-12 md:text-right"
                  : "md:col-start-2 md:pl-12",
              ].join(" ")}
            >
              <div className="glass relative rounded-2xl p-6 transition-all duration-500 hover:-translate-y-1 hover:border-neon/40">
                <div className="mb-2 flex items-center gap-2 font-mono text-xs text-neon">
                  <Calendar className="h-3.5 w-3.5" />
                  {exp.period}
                </div>
                <h3 className="font-display text-xl font-semibold tracking-tight">
                  {exp.role}
                </h3>
                <div className="mt-1 text-sm font-medium text-muted-foreground">
                  {exp.company}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {exp.desc}
                </p>
                <div
                  className={`mt-4 flex flex-wrap gap-2 ${i % 2 === 0 ? "md:justify-end" : ""}`}
                >
                  {exp.highlights.map((h) => (
                    <span
                      key={h}
                      className="rounded-md bg-secondary px-2 py-1 text-[11px] font-mono text-muted-foreground"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="absolute left-4 top-6 h-3 w-3 -translate-x-1/2 rounded-full bg-neon shadow-glow md:left-1/2 md:top-8" />
          </div>
        ))}
      </div>
    </section>
  );
};

export default Experience;
