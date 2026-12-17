import { ArrowDown, ArrowUpRight, Mail, MapPin } from "lucide-react";
import Sphere from "../components/Sphere";

export default function About() {
  return (
    <section id="about">
      <div className="wrap intro">
        <div className="copy animate-fade-up">
          <div className="status micro"><i/>Available for work</div>
          <h1>Suraj Kotte<span>.</span></h1>
          <h2>Full-stack engineer &amp; AI builder</h2>
          <p>I build web apps and AI agents that help people find jobs, process invoices, and learn new skills.</p>
          <div className="flex gap-3">
            <a className="action primary" href="#projects">View projects <ArrowUpRight size={18}/></a>
            <a className="action" href="#contact"><Mail size={17}/> Contact me</a>
          </div>
          <div className="social">
            <a href="https://github.com/surajkotte" aria-label="GitHub"><img src="/github.svg" alt=""/></a>
            <a href="https://linkedin.com/in/kottesuraj" aria-label="LinkedIn"><img src="/linkedin.svg" alt=""/></a>
            <span/><MapPin size={16}/> Germany · Remote
          </div>
        </div>
        <Sphere/>
        <a href="#projects" className="scroll micro"><ArrowDown size={16}/> Scroll to explore</a>
      </div>
    </section>
  );
}
