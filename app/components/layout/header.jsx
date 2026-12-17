"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("about");
  useEffect(() => {
    const sections = [...document.querySelectorAll("main > [id]")];
    function update() {
      const current = sections.filter(section => section.getBoundingClientRect().top <= innerHeight * .4).pop();
      setActive(current?.id === "capabilities" ? "skills" : current?.id);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <header className="mast">
      <div className="wrap flex items-center justify-between">
        <a href="#about" className="brand" onClick={() => setOpen(false)} aria-label="Suraj Kotte home">
          SK<span>.</span>
        </a>
        <nav id="links" className={open ? "expanded" : ""}>
          {["About", "Projects", "Skills", "Experience"].map(label =>
            <a aria-current={active === label.toLowerCase() ? "location" : undefined} key={label} href={"#" + label.toLowerCase()} onClick={() => setOpen(false)}>{label}</a>
          )}
        </nav>
        <a href="#contact" className="action" onClick={() => setOpen(false)}>Let’s talk <ArrowUpRight size={17}/></a>
        <button className="md:hidden ml-4" aria-label="Toggle navigation" aria-controls="links" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X/> : <Menu/>}
        </button>
      </div>
    </header>
  );
}
