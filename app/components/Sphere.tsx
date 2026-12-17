"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

const tau = 2 * Math.PI;
const { sin, cos } = Math;

export default function Sphere() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState<boolean | null>(null);
  const [ring, setRing] = useState(false);
  const blend = useRef(0);
  const phase = useRef(0);

  useEffect(() => {
    const element = canvas.current!;
    const ctx = element.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const reset = () => setPlaying(!reduced.matches);
    if (playing === null) reset();
    reduced.addEventListener("change", reset);

    let frame = 0, last = 0, tilt = 0, target = 0;
    const stars = Array.from({length: 480}, (_, i) => [
      sin(i * 438.71) * 355, cos(i * 79.14) * 350, 0.4 + (i % 7) / 5
    ]);

    function draw(c: CanvasRenderingContext2D) {
      const t = phase.current;
      const goal = Number(ring);
      blend.current = playing ? blend.current + (goal - blend.current) * .11 : goal;
      const mix = blend.current;
      c.clearRect(-360,-360,720,720);
      c.fillStyle = "#90bdff";
      for (const [x,y,size] of stars) {
        c.globalAlpha = .32 + .26 * sin(t + x);
        c.fillRect(x,y,size,size);
      }
      c.globalAlpha = 1;
      c.save();
      c.rotate(-.43 + tilt);
      c.globalCompositeOperation = "lighter";
      const color = c.createLinearGradient(-160,-210,140,230);
      color.addColorStop(0,"#85faff");
      color.addColorStop(.33,"#319aff");
      color.addColorStop(.66,"#405aff");
      color.addColorStop(1,"#aa72ff");
      c.fillStyle = color;
      // Project rippling rings of latitude, fading points on the far hemisphere.
      const pitch = mix * .85 + .32 * sin(t * .46) + tilt;
      const cp = cos(pitch), sp = sin(pitch);
      for (let row = -70; row <= 70; row++) {
        const lat = row * Math.PI / 142;
        const radius = 224 * cos(lat);
        const count = Math.ceil(1.65 * radius);
        const height = 224 * sin(lat);
        const tube = 75 + 12 * sin(lat * 6 + t);
        const ringRadius = 177 + tube * cos(2 * lat);
        const ringHeight = tube * sin(2 * lat);
        for (let j = 0; j < count; j++) {
          const a = j * tau / count + t * .12;
          const wave = sin(3*a + 4*lat + t) + .55*cos(5*a - 7*lat - .7*t);
          const r = radius * (1 + .095*wave) * (1-mix) + mix * (ringRadius + 10*wave);
          const y = (height + radius * .18 * wave) * (1-mix) + mix * (ringHeight + 23*wave);
          const z = r * cos(a);
          const depth = (z*cp + y*sp) / 270;
          const scale = 1 + depth * .13;
          const size = 1.15 + .72 * depth + (j % 9 === 0 ? .55 : 0);
          c.globalAlpha = Math.min(1,.49 + .42*depth);
          c.fillRect(r*sin(a)*scale,(y*cp-z*sp)*scale,size,size);
        }
      }
      c.restore();
      for (let i=0; i<3; i++) {
        c.save();
        c.rotate([-.49,.68,-1.2][i] + tilt*.6 + .08*sin(t*.4+i));
        const rx = 325-i*15, ry = 99+i*48;
        c.strokeStyle = "#729fff55";
        c.lineWidth = .8;
        c.beginPath();
        c.ellipse(0,0,rx,ry,0,0,tau);
        c.stroke();
        const angle = t*.25 + [3.38,.35,1.9][i];
        c.shadowColor = "#378aff";
        c.shadowBlur = 16;
        c.fillStyle = "#e9fcff";
        c.beginPath();
        c.arc(rx*cos(angle), ry*sin(angle), 3.6, 0, tau);
        c.fill();
        c.fill();
        c.restore();
      }
    }

    function tick(now: number) {
      if (now-last >= 32) {
        phase.current += Math.min(now-last,60)/1000;
        last = now;
        tilt += (target-tilt)*.07;
        draw(ctx!);
      }
      frame = requestAnimationFrame(tick);
    }
    const resize = new ResizeObserver(() => {
      const width = Math.round(element.clientWidth * Math.min(devicePixelRatio,2));
      element.width = element.height = width;
      ctx.setTransform(width/720,0,0,width/720,width/2,width/2);
      draw(ctx);
    });
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (playing && entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    const move = (e: PointerEvent) => { target = (e.clientX/innerWidth-.5)*.65; };
    window.addEventListener("pointermove",move);
    resize.observe(element);
    visibility.observe(element);
    return () => {
      resize.disconnect();
      visibility.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove",move);
      reduced.removeEventListener("change",reset);
    };
  }, [playing, ring]);

  return <>
    <canvas className="sphere" ref={canvas} aria-hidden="true"/>
    <div className="controls">
    <button className="shape micro" aria-label="Switch particle shape" aria-pressed={ring} onClick={() => setRing(!ring)}>
      {ring ? "02 / Ring" : "01 / Sphere"} <span>⇄</span>
    </button>
    <button className="motion" aria-label={playing ? "Pause animation" : "Play animation"} onClick={() => setPlaying(!playing)}>
      {playing ? <Pause size={15}/> : <Play size={15}/>}
    </button>
    </div>
  </>;
}
