import React from "react";
import {
  Cpu,
  Terminal,
  Cloud,
  Code2,
  Monitor,
  Server,
  Bot,
  Database,
  Settings2,
} from "lucide-react";

const Skills = () => {
  const stack = [
    {
      category: "Languages",
      icon: <Code2 className="w-5 h-5" />,
      skills: [
        "Python",
        "Java",
        "JavaScript",
        "TypeScript",
        "ABAP",
        "HTML",
        "CSS",
      ],
    },
    {
      category: "Frontend",
      icon: <Monitor className="w-5 h-5" />,
      skills: ["React", "Next.js", "Remix.js"],
    },
    {
      category: "Backend & APIs",
      icon: <Server className="w-5 h-5" />,
      skills: [
        "FastAPI",
        "Node.js",
        "RESTful Application Programming",
        "ABAP Core Data Services",
      ],
    },
    {
      category: "AI & Agentic Frameworks",
      icon: <Bot className="w-5 h-5" />,
      skills: [
        "LangChain",
        "LangGraph",
        "Agentic AI",
        "RAG",
        "Chroma DB",
        "FAISS",
        "MCP",
      ],
    },
    {
      category: "Databases & Messaging",
      icon: <Database className="w-5 h-5" />,
      skills: ["MySQL", "PostgreSQL", "MongoDB", "Redis", "Apache Kafka"],
    },
    {
      category: "DevOps & Tools",
      icon: <Settings2 className="w-5 h-5" />,
      skills: ["Docker", "GitHub", "GitHub Actions", "AWS", "Kubernetes"],
    },
  ];

  return (
    <section id="skills" className="mx-auto max-w-6xl px-6 py-28">
      <div className="flex flex-col gap-5 md:grid-cols-[1fr_1.2fr] md:items-start">
        <div>
          <div className="font-mono text-xs uppercase tracking-widest text-neon">
            / Stack
          </div>
          <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight md:text-5xl">
            The stack I reach for.
          </h2>
          <p className="mt-6 text-muted-foreground">
            I pick boring tech where it matters and sharp tools where it counts.
            My default is a typed monorepo, streaming APIs, and observable
            agents.
          </p>
          <div className="mt-8 flex items-center gap-4">
            <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary">
              <Cpu className="h-6 w-6 text-neon animate-spin-slow" />
            </div>
            <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary">
              <Terminal className="h-6 w-6 text-neon-2" />
            </div>
            <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary">
              <Cloud className="h-6 w-6 text-neon" />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {stack.map((item) => (
            <div
              key={item.category}
              className="group relative flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-neon/50 hover:bg-white/10 hover:shadow-[0_0_20px_rgba(var(--neon-color),0.15)]"
            >
              <div className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300 opacity-0 group-hover:opacity-100 shadow-[inset_0_0_20px_rgba(var(--neon-color),0.05)]"></div>
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center rounded-xl bg-white/5 p-2 text-white/70 transition-colors duration-300 group-hover:bg-neon/10 group-hover:text-neon">
                  {item.icon}
                </div>
                <h3 className="text-sm font-semibold tracking-wide text-white/90 transition-colors duration-300 group-hover:text-white">
                  {item.category}
                </h3>
              </div>
              <div className="flex flex-wrap gap-2.5 mt-1">
                {item.skills.map((skill) => (
                  <span
                    key={skill}
                    className="glass cursor-default rounded-full border border-white/5 px-3.5 py-1.5 text-xs font-medium text-white/70 transition-all duration-300 hover:-translate-y-0.5 hover:border-neon/60 hover:bg-neon/10 hover:text-neon hover:shadow-[0_0_10px_rgba(var(--neon-color),0.2)]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Skills;
