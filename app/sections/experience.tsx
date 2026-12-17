import type { ReactNode } from "react";
import { Calendar, MapPin } from "lucide-react";

type PositionProps = {
  role: string;
  company: string;
  location?: string;
  period: string;
  highlights: string[];
  children: ReactNode;
};

function Position({
  role,
  company,
  location,
  period,
  highlights,
  children,
}: PositionProps) {
  return (
    <li className="group relative mt-6 pl-5 first:mt-0 sm:pl-10 md:-mt-32 md:w-1/2 md:first:mt-0 md:odd:pr-10 md:odd:pl-0 md:even:ml-auto">
      <span
        aria-hidden="true"
        className="absolute top-8 left-0 h-px w-5 bg-neon/35 sm:w-10 md:group-odd:right-0 md:group-odd:left-auto"
      />
      <span
        aria-hidden="true"
        className="absolute top-8 left-0 size-3 -translate-1/2 rounded-full bg-neon ring-4 ring-background md:group-odd:left-full"
      />
      <article className="glass space-y-4 rounded-2xl p-4 text-left transition-colors hover:border-neon/40 sm:p-6">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-neon">
            <Calendar aria-hidden="true" size={15} />
            {period}
          </div>
          <h3 className="mt-3 font-display text-xl font-semibold leading-tight tracking-tight xl:text-2xl">
            {role}
          </h3>
          <p className="mt-1.5 text-[15px] font-medium">{company}</p>
          {location && (
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin aria-hidden="true" size={14} />
              {location}
            </p>
          )}
        </div>

        <ul className="list-disc space-y-2 pl-4 text-sm leading-relaxed text-slate-300 marker:text-neon [&_strong]:font-semibold [&_strong]:text-foreground">
          {children}
        </ul>

        <ul aria-label="Technologies" className="flex flex-wrap gap-2">
          {highlights.map((name) => (
            <li
              key={name}
              className="rounded-md bg-secondary px-2 py-1 font-mono text-[11px] text-slate-300"
            >
              {name}
            </li>
          ))}
        </ul>
      </article>
    </li>
  );
}

export default function Experience() {
  return (
    <section id="experience" className="mx-auto max-w-6xl px-6 py-28">
      <div className="mb-8 sm:mb-12">
        <div className="font-mono text-xs uppercase tracking-widest text-neon">
          / experience
        </div>
        <h2 className="mt-3 text-balance font-display text-4xl font-semibold tracking-tight md:text-5xl">
          Where I&apos;ve spent my time.
        </h2>
      </div>

      <ol className="relative before:absolute before:top-8 before:bottom-0 before:left-0 before:w-px before:bg-gradient-to-b before:from-neon/60 before:via-neon-2/40 before:to-transparent md:before:left-1/2">
        <Position
          role="Developer & Consultant"
          company="Johannes Auer IT Consulting"
          location="Passau, Germany"
          period="Sep 2026 — Present"
          highlights={["SAP", "AIxVIM", "LLMs", "Azure OpenAI"]}
        >
          <li>
            Developed <strong>AIxVIM</strong>, an LLM-based extraction layer for
            an SAP product. It uses context to identify invoice header fields and
            line items across languages and layouts without OCR templates or
            layout training.
          </li>
          <li>
            Built multilingual review screens and added per-document monitoring
            of process, status, runtime, and usage.
          </li>
          <li>
            Supported cloud deployments with Azure OpenAI and fully on-premises
            installations. AIxVIM processes invoices in
            <strong> about 10 seconds per document</strong>.
          </li>
          <li>
            Advise customers, configure their systems, and develop custom
            features.
          </li>
        </Position>

        <Position
          role="Software Engineer"
          company="OpenText"
          period="Jan 2024 — Apr 2026"
          highlights={[
            "LangGraph",
            "LangChain",
            "RAG",
            "Agentic AI",
            "React",
            "RESTful APIs",
          ]}
        >
          <li>
            Built a supervised agentic AI system with LangGraph to automate
            approval graph generation, invoice approval, and data synthesis,
            increasing team productivity by <strong>50%</strong>.
          </li>
          <li>
            Built retrieval-augmented generation (RAG) pipelines with LangGraph
            that cut support ticket resolution time by <strong>40%</strong>.
          </li>
          <li>
            Collaborated on a modular React interface that made it easier to
            integrate AI agents.
          </li>
        </Position>

        <Position
          role="Associate Software Engineer"
          company="OpenText"
          location="Hyderabad"
          period="Apr 2022 — Jan 2024"
          highlights={["SAP", "ABAP", "VIM", "ALV Reports", "CDS Views"]}
        >
          <li>
            Streamlined Vendor Invoice Management (VIM) workflows using logic
            modules, module pool programming, and function modules.
          </li>
          <li>
            Built ALV reports and dialog programs, including a custom report
            comparing CDS and non-CDS views to reduce QA work.
          </li>
          <li>Led deployment and support of the VIM Web Approval Portal.</li>
        </Position>

        <Position
          role="Development Engineer Intern"
          company="OpenText"
          period="Jan 2022 — Mar 2022"
          highlights={[
            "Selenium",
            "Java",
            "Test Automation",
            "File Intelligence",
          ]}
        >
          <li>
            Used OpenText File Intelligence to identify, collect, and analyze
            data from multiple sources.
          </li>
          <li>
            Wrote Selenium automation scripts in Java to improve test coverage,
            reliability, and repeatability across environments.
          </li>
        </Position>
      </ol>
    </section>
  );
}
