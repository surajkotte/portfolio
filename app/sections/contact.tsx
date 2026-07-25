import React from "react";
import { GitBranch } from "lucide-react";
import { ArrowUpRight, Mail, MapPin } from "lucide-react";
const Contact = () => {
  return (
    <footer
      id="contact"
      className="relative overflow-hidden border-t border-border/60"
    >
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-neon/15 blur-3xl animate-blob" />
        <div
          className="absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-neon-2/15 blur-3xl animate-blob"
          style={{ animationDelay: "-5s" }}
        />
      </div>

      <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <div className="grid gap-12 md:grid-cols-2 md:items-end">
          <div>
            <div className="font-mono text-xs uppercase tracking-widest text-neon">
              / contact
            </div>
            <h2 className="mt-4 font-display text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
              Let's build something{" "}
              <span className="text-gradient">extraordinary</span>.
            </h2>
            <p className="mt-4 max-w-md text-muted-foreground">
              Open to collaborations, freelance projects, and full-time roles.
              Drop a message and I'll get back within 24 hours.
            </p>
          </div>

          <div className="flex flex-col gap-4 md:items-end">
            <a
              href="mailto:vsssurajkotte@gmail.com"
              className="group inline-flex w-full items-center justify-between gap-3 rounded-2xl glass px-6 py-4 transition-all hover:border-neon/40 hover:bg-secondary md:w-80"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-neon">
                  <Mail className="h-5 w-5" />
                </span>
                <div>
                  <div className="text-sm font-medium">Email</div>
                  <div className="text-xs text-muted-foreground">
                    vsssurajkotte@gmail.com
                  </div>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>

            <a
              href="https://github.com/surajkotte"
              target="_blank"
              rel="noreferrer"
              className="group inline-flex w-full items-center justify-between gap-3 rounded-2xl glass px-6 py-4 transition-all hover:border-neon/40 hover:bg-secondary md:w-80"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-neon">
                  <img src="/github.svg" alt="github" className="h-5 w-5" />
                </span>
                <div>
                  <div className="text-sm font-medium">GitHub</div>
                  <div className="text-xs text-muted-foreground">
                    @surajkotte
                  </div>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>

            <a
              href="https://linkedin.com/in/kottesuraj"
              target="_blank"
              rel="noreferrer"
              className="group inline-flex w-full items-center justify-between gap-3 rounded-2xl glass px-6 py-4 transition-all hover:border-neon/40 hover:bg-secondary md:w-80"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-neon">
                  <img src="/linkedin.svg" alt="github" className="h-5 w-5" />
                </span>
                <div>
                  <div className="text-sm font-medium">LinkedIn</div>
                  <div className="text-xs text-muted-foreground">
                    /in/surajkotte
                  </div>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Contact;
