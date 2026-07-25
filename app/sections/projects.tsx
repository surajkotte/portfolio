import React, { useState } from "react";
import {
  Bot,
  Receipt,
  BookOpen,
  Activity,
  ArrowUpRight,
  Network,
  X, // Imported X for the close button
} from "lucide-react";
import CareerArchitectureFlow from "../system_designs/career";
import InvoiceCaptureArchitectureFlow from "../system_designs/invoice";
import LMSArchitectureFlow from "../system_designs/edulearn";
import SapAgentArchitectureFlow from "../system_designs/agenticai";
const Projects = () => {
  const [selectedDesign, setSelectedDesign] = useState<string | null>(null);

  const projects = [
    {
      id: "cc",
      title: "AI Career Coach",
      tag: "Agentic AI",
      year: "2024",
      desc: "End-to-end platform that discovers relevant jobs and tailors resumes autonomously. Engineered with a LangGraph workflow, stateful SSE chat, and asynchronous PostgreSQL checkpointing.",
      tech: [
        "Next.js",
        "TypeScript",
        "Python",
        "FastAPI",
        "LangGraph",
        "LangChain",
        "PostgreSQL",
        "MySQL",
        "AWS S3",
      ],
      icon: Bot,
      link: "https://github.com/surajkotte/resume-builder",
    },
    {
      id: "ic",
      title: "Invoice Capture AI",
      tag: "Full-stack AI",
      year: "2024",
      desc: "Automated accounts payable platform with a visual schema engine and LLM observability. Features an autonomous ingestion pipeline built to process multiple document files simultaneously via a resilient BullMQ/Redis queue.",
      tech: [
        "React.js",
        "Node.js",
        "AWS S3",
        "Redis",
        "MySQL",
        "Bull MQ",
        "AI Pipelines",
      ],
      icon: Receipt,
      link: "https://github.com/surajkotte/invoice_capture",
    },
    {
      id: "ed",
      title: "EduLearn LMS",
      tag: "Full-stack AI",
      year: "2023",
      desc: "Multi-tenant learning management system with strict RBAC. Integrates a context-aware AI assessment generator, an interactive AI Tutor, and automated longitudinal student performance analytics.",
      tech: [
        "React",
        "Node.js",
        "MySQL",
        "MongoDB",
        "BullMQ",
        "Redis",
        "Apache Kafka",
        "AI Pipelines",
        "Analytics",
      ],
      icon: BookOpen,
      link: "https://github.com/surajkotte/EduLearn",
    },
    {
      id: "sap",
      title: "Agentic Workflow",
      tag: "Agentic AI",
      year: "2023",
      desc: "A powerful, LLM-driven multi-agent system built with LangGraph and LangChain to automate complex SAP operations. It uses a Supervisor agent to route natural language requests to specialized sub-agents that can interact with SAP via OData APIs and Selenium-powered Fiori UI automation.",
      tech: ["SAP", "ABAP", "LangChain", "LangGraph", "PostgreSQL", "Python"],
      icon: Activity,
      link: "https://github.com/surajkotte/AgenticAI",
    },
  ];

  return (
    <section id="projects" className="mx-auto max-w-6xl px-6 py-28 relative">
      <div className="mb-14">
        <div className="font-mono text-xs uppercase tracking-widest text-neon">
          / Projects
        </div>
        <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight md:text-5xl">
          Things I've worked on recently.
        </h2>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {projects.map((p, i) => {
          const Icon = p.icon;
          return (
            <div
              key={p.id}
              className="group relative flex flex-col overflow-hidden rounded-3xl glass p-8 transition-all duration-500 hover:-translate-y-1"
              style={{ minHeight: 320 }}
            >
              <div
                className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 pointer-events-none"
                style={{
                  background:
                    i % 2 === 0
                      ? "radial-gradient(600px circle at 20% 0%, color-mix(in oklab, var(--neon) 18%, transparent), transparent 50%)"
                      : "radial-gradient(600px circle at 80% 100%, color-mix(in oklab, var(--neon-2) 18%, transparent), transparent 50%)",
                }}
              />

              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-neon">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-border px-3 py-1 text-xs font-mono text-muted-foreground">
                    {p.tag}
                  </span>
                </div>
                <div className="flex gap-2 z-10 relative">
                  <button
                    title="View System Architecture"
                    className="flex gap-2 items-center justify-center rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-muted-foreground transition-all duration-300 hover:border-neon/50 hover:text-neon hover:bg-neon/10 hover:cursor-pointer"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation(); // Prevents click from bubbling up
                      setSelectedDesign(p.id);
                    }}
                  >
                    <Network className="h-4 w-4" />
                    <span className="text-sm font-medium">Design</span>
                  </button>
                </div>
              </div>

              <h3 className="relative mt-8 font-display text-2xl font-semibold tracking-tight md:text-3xl">
                {p.title}
              </h3>
              <p className="relative mt-3 text-sm leading-relaxed text-muted-foreground">
                {p.desc}
              </p>

              {/* Made the bottom section an explicit link to replace the wrapper anchor */}
              <div className="relative mt-auto flex items-end justify-between pt-8">
                <div className="flex flex-wrap gap-2 w-[85%]">
                  {p.tech.map((t) => (
                    <span
                      key={t}
                      className="rounded-md bg-secondary px-2 py-1 text-[11px] font-mono text-muted-foreground"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <a
                  target="_blank"
                  href={p.link}
                  className="p-2 -mr-2 -mb-2 transition-transform duration-300 hover:text-neon hover:-translate-y-1 hover:translate-x-1"
                  aria-label={`View ${p.title} details`}
                >
                  <ArrowUpRight className="h-6 w-6 text-muted-foreground" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* System Architecture Modal Overlay */}
      {selectedDesign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 md:p-8">
          <div className="relative flex flex-col w-full max-w-6xl h-[85vh] overflow-hidden rounded-3xl border border-white/10 bg-[#0a0a0a] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-6 py-4 backdrop-blur-md z-10">
              <div className="flex items-center gap-3">
                <Network className="h-5 w-5 text-neon" />
                <h3 className="font-display text-lg font-semibold text-white">
                  {projects.find((p) => p.id === selectedDesign)?.title} —
                  Architecture
                </h3>
              </div>
              <button
                onClick={() => setSelectedDesign(null)}
                className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="relative flex-1 w-full bg-[#0a0a0a]">
              {selectedDesign === "cc" && <CareerArchitectureFlow />}
              {selectedDesign === "ic" && <InvoiceCaptureArchitectureFlow />}
              {selectedDesign === "ed" && <LMSArchitectureFlow />}
              {selectedDesign === "sap" && <SapAgentArchitectureFlow />}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Projects;
