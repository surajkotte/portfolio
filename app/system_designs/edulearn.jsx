"use client";

/**
 * LMS Architecture Flow — @xyflow/react + dagre auto-layout
 * -------------------------------------------------------------
 * Renders the full domain + runtime architecture for the
 * Multi-Tenant LMS: actors, curriculum hierarchy, cohort/group
 * assignment, exam runtime (cached questions, autosave, Kafka
 * submission pipeline), and the AI layer (question generation,
 * answer explanations, parent insight stats).
 *
 * Visual language ported over from CareerArchitectureFlow: dark
 * glass/neon cards, Tailwind utility classes, semantic node
 * shapes (domain entity vs. infra pill vs. AI-generated dashed
 * node), animated colored edges, and a Panel-based legend.
 *
 * Setup (standalone component for your own project — these
 * packages aren't available inside Claude's in-chat artifact
 * preview, so run it locally):
 *
 *   npm install @xyflow/react @dagrejs/dagre
 *
 * Usage:
 *   import LMSArchitectureFlow from "./LMSArchitectureFlow";
 *   export default function App() { return <LMSArchitectureFlow />; }
 * -------------------------------------------------------------
 */

import React, { useCallback, useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Panel,
  ReactFlowProvider,
  addEdge,
  useEdgesState,
  useNodesState,
  Handle,
  MarkerType,
  Position,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import dagre from "@dagrejs/dagre";

/* ---------------------------------------------------------------- */
/* Category palette (dark/neon)                                      */
/* ---------------------------------------------------------------- */

const CATEGORY_STYLES = {
  actor: {
    border: "border-indigo-500/50",
    text: "text-indigo-400",
    dot: "bg-indigo-400",
    glow: "hover:shadow-[0_0_20px_rgba(99,102,241,0.25)]",
    label: "Actor / Role",
  },
  tenant: {
    border: "border-emerald-500/50",
    text: "text-emerald-400",
    dot: "bg-emerald-400",
    glow: "hover:shadow-[0_0_20px_rgba(16,185,129,0.25)]",
    label: "Tenant / Org",
  },
  curriculum: {
    border: "border-orange-500/50",
    text: "text-orange-400",
    dot: "bg-orange-400",
    glow: "hover:shadow-[0_0_20px_rgba(249,115,22,0.25)]",
    label: "Curriculum",
  },
  group: {
    border: "border-fuchsia-500/50",
    text: "text-fuchsia-400",
    dot: "bg-fuchsia-400",
    glow: "hover:shadow-[0_0_20px_rgba(192,38,211,0.25)]",
    label: "Cohort / Group",
  },
  runtime: {
    border: "border-blue-500/50",
    text: "text-blue-400",
    dot: "bg-blue-400",
    glow: "hover:shadow-[0_0_20px_rgba(59,130,246,0.25)]",
    label: "Exam Runtime / Infra",
  },
  ai: {
    border: "border-red-500/50",
    text: "text-red-400",
    dot: "bg-red-400",
    glow: "hover:shadow-[0_0_20px_rgba(239,68,68,0.25)]",
    label: "AI Layer",
  },
  parent: {
    border: "border-amber-500/50",
    text: "text-amber-400",
    dot: "bg-amber-400",
    glow: "hover:shadow-[0_0_20px_rgba(245,158,11,0.25)]",
    label: "Parent Loop",
  },
};

const EDGE_COLOR = {
  actor: "#818cf8",
  tenant: "#34d399",
  curriculum: "#fb923c",
  group: "#e879f9",
  runtime: "#60a5fa",
  ai: "#f87171",
  parent: "#fbbf24",
};

const NODE_DIMENSIONS = {
  entity: { width: 210, height: 76 },
  infra: { width: 190, height: 60 },
  ai: { width: 196, height: 72 },
};

/* ---------------------------------------------------------------- */
/* Custom nodes                                                       */
/* ---------------------------------------------------------------- */

// Domain entity — actors, tenant, curriculum, groups, parent loop
function EntityNode({ data }) {
  const s = CATEGORY_STYLES[data.category] || CATEGORY_STYLES.runtime;
  return (
    <div
      className={`relative min-w-[190px] rounded-2xl border bg-black/40 p-3.5 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 ${s.border} ${s.glow}`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="h-2 w-2 border-none bg-white/40"
      />
      <div className="flex flex-col">
        <span
          className={`font-mono text-[9.5px] font-bold uppercase tracking-widest ${s.text}`}
        >
          {data.icon} {s.label}
        </span>
        <span className="mt-1 text-[13px] font-bold text-white/90">
          {data.title}
        </span>
        {data.subtitle && (
          <span className="mt-0.5 text-[11px] text-white/50">
            {data.subtitle}
          </span>
        )}
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="h-2 w-2 border-none bg-white/40"
      />
    </div>
  );
}

// Infra / runtime pill — cache, queue, autosave, grading worker
function InfraNode({ data }) {
  const s = CATEGORY_STYLES.runtime;
  return (
    <div
      className={`relative min-w-[170px] rounded-full border bg-blue-950/20 px-4 py-2.5 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 ${s.border} ${s.glow}`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="h-1.5 w-1.5 border-none bg-blue-400/60"
      />
      <div className="flex flex-col items-center text-center">
        <span className="font-mono text-[9px] uppercase tracking-widest text-blue-400/70">
          {data.icon} infra
        </span>
        <span className="font-mono text-[11px] font-bold text-blue-200">
          {data.title}
        </span>
        {data.subtitle && (
          <span className="mt-0.5 text-[9.5px] text-blue-300/60">
            {data.subtitle}
          </span>
        )}
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="h-1.5 w-1.5 border-none bg-blue-400/60"
      />
    </div>
  );
}

// AI-generated / probabilistic node — dashed border, distinct from deterministic entities
function AINode({ data }) {
  const s = CATEGORY_STYLES.ai;
  return (
    <div
      className={`relative min-w-[176px] rounded-xl border border-dashed bg-red-950/20 px-3.5 py-3 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 ${s.border} ${s.glow}`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="h-1.5 w-1.5 border-none bg-red-400/60"
      />
      <div className="flex flex-col">
        <span className="font-mono text-[9.5px] font-bold uppercase tracking-widest text-red-400">
          {data.icon} AI-generated
        </span>
        <span className="mt-1 text-[12.5px] font-bold text-red-100">
          {data.title}
        </span>
        {data.subtitle && (
          <span className="mt-0.5 text-[10.5px] text-red-300/60">
            {data.subtitle}
          </span>
        )}
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="h-1.5 w-1.5 border-none bg-red-400/60"
      />
    </div>
  );
}

const nodeTypes = { entity: EntityNode, infra: InfraNode, ai: AINode };

/* ---------------------------------------------------------------- */
/* Raw graph data (no manual x/y — dagre computes layout)             */
/* ---------------------------------------------------------------- */

const rawNodes = [
  {
    id: "orgAdmin",
    type: "entity",
    category: "actor",
    icon: "🛡️",
    title: "Org Admin",
    subtitle: "Governs tenant, RBAC",
  },
  {
    id: "teacher",
    type: "entity",
    category: "actor",
    icon: "🧑‍🏫",
    title: "Teacher",
    subtitle: "Authors content, configures tests",
  },
  {
    id: "student",
    type: "entity",
    category: "actor",
    icon: "🎓",
    title: "Student",
    subtitle: "Takes assessments",
  },
  {
    id: "parent",
    type: "entity",
    category: "actor",
    icon: "👪",
    title: "Parent",
    subtitle: "Read-only monitoring",
  },

  {
    id: "organization",
    type: "entity",
    category: "tenant",
    icon: "🏢",
    title: "Organization",
    subtitle: "School / Bootcamp / University",
  },

  {
    id: "group",
    type: "entity",
    category: "group",
    icon: "👥",
    title: "Cohort / Group",
    subtitle: '"Fall 2026 – CS101 Sec A"',
  },

  {
    id: "module",
    type: "entity",
    category: "curriculum",
    icon: "📦",
    title: "Module",
    subtitle: "Structured learning track unit",
  },
  {
    id: "topic",
    type: "entity",
    category: "curriculum",
    icon: "📄",
    title: "Topic",
    subtitle: "1..N per Module",
  },
  {
    id: "test",
    type: "entity",
    category: "curriculum",
    icon: "📝",
    title: "Test / Assessment",
    subtitle: "Timer 45m · Retries 2 · Cooldown",
  },

  {
    id: "questionCache",
    type: "infra",
    category: "runtime",
    icon: "⚡",
    title: "Question Cache",
    subtitle: "Redis — same rendered set for all attempts",
  },
  {
    id: "autosave",
    type: "infra",
    category: "runtime",
    icon: "💾",
    title: "Autosave Service",
    subtitle: "Periodic answer snapshot",
  },
  {
    id: "kafka",
    type: "infra",
    category: "runtime",
    icon: "📨",
    title: "Kafka / Message Queue",
    subtitle: "SubmissionEvent, AutosaveEvent",
  },
  {
    id: "gradingWorker",
    type: "infra",
    category: "runtime",
    icon: "⚙️",
    title: "Submission & Auto-Grading Worker",
    subtitle: "Consumes queue, scores, persists Attempt",
  },

  {
    id: "aiQuestionGen",
    type: "ai",
    category: "ai",
    icon: "🤖",
    title: "AI Question Generator",
    subtitle: "Generates questions from content",
  },
  {
    id: "aiExplain",
    type: "ai",
    category: "ai",
    icon: "💡",
    title: "AI Explanation Engine",
    subtitle: "Per-answer explanations post-submit",
  },
  {
    id: "aiParentInsights",
    type: "ai",
    category: "ai",
    icon: "📊",
    title: "AI Parent Insight Service",
    subtitle: "Trends, risk flags, suggestions",
  },

  {
    id: "parentDashboard",
    type: "entity",
    category: "parent",
    icon: "📈",
    title: "Parent Dashboard",
    subtitle: "Attendance · History · Score trend · AI stats",
  },
];

const rawEdges = [
  {
    source: "orgAdmin",
    target: "organization",
    label: "Governs",
    cat: "actor",
  },
  {
    source: "organization",
    target: "teacher",
    label: "Employs",
    cat: "tenant",
  },
  {
    source: "organization",
    target: "student",
    label: "Enrolls",
    cat: "tenant",
  },
  {
    source: "organization",
    target: "parent",
    label: "Registers",
    cat: "tenant",
  },
  {
    source: "student",
    target: "parent",
    label: "Linked ↔",
    cat: "actor",
    dashed: true,
  },

  { source: "teacher", target: "module", label: "Authors", cat: "curriculum" },
  { source: "module", target: "topic", label: "Contains", cat: "curriculum" },
  { source: "module", target: "test", label: "Contains", cat: "curriculum" },

  {
    source: "teacher",
    target: "group",
    label: "Bulk-assigns Module/Test",
    cat: "group",
  },
  { source: "group", target: "student", label: "Assigned To", cat: "group" },

  {
    source: "test",
    target: "questionCache",
    label: "Pre-warms on publish",
    cat: "runtime",
  },
  {
    source: "student",
    target: "questionCache",
    label: "Fetch cached questions",
    cat: "runtime",
  },
  {
    source: "student",
    target: "autosave",
    label: "Periodic save",
    cat: "runtime",
  },
  {
    source: "autosave",
    target: "kafka",
    label: "Publish AutosaveEvent",
    cat: "runtime",
  },
  {
    source: "student",
    target: "kafka",
    label: "Publish SubmissionEvent",
    cat: "runtime",
  },
  {
    source: "kafka",
    target: "gradingWorker",
    label: "Consume & auto-grade",
    cat: "runtime",
  },
  {
    source: "gradingWorker",
    target: "test",
    label: "Persist Attempt/Score",
    cat: "runtime",
  },

  {
    source: "module",
    target: "aiQuestionGen",
    label: "Source content",
    cat: "ai",
    dashed: true,
  },
  {
    source: "topic",
    target: "aiQuestionGen",
    label: "Source content",
    cat: "ai",
    dashed: true,
  },
  {
    source: "aiQuestionGen",
    target: "questionCache",
    label: "Writes generated questions",
    cat: "ai",
  },
  {
    source: "gradingWorker",
    target: "aiExplain",
    label: "Attempt → explain answers",
    cat: "ai",
  },
  {
    source: "aiExplain",
    target: "student",
    label: "Explanation shown",
    cat: "ai",
    dashed: true,
  },
  {
    source: "gradingWorker",
    target: "aiParentInsights",
    label: "Score/attempt history",
    cat: "ai",
  },
  {
    source: "aiParentInsights",
    target: "parentDashboard",
    label: "AI-generated stats",
    cat: "ai",
  },
  {
    source: "parent",
    target: "parentDashboard",
    label: "Views (read-only)",
    cat: "parent",
  },
];

/* ---------------------------------------------------------------- */
/* Dagre auto-layout                                                  */
/* ---------------------------------------------------------------- */

function layoutWithDagre(nodes, edges, direction = "TB") {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: direction,
    nodesep: 60,
    ranksep: 90,
    marginx: 30,
    marginy: 30,
  });

  nodes.forEach((n) => {
    const { width, height } = NODE_DIMENSIONS[n.type] ?? NODE_DIMENSIONS.entity;
    g.setNode(n.id, { width, height });
  });
  edges.forEach((e) => g.setEdge(e.source, e.target));

  dagre.layout(g);

  const isHorizontal = direction === "LR";

  return nodes.map((n) => {
    const { x, y } = g.node(n.id);
    const { width, height } = NODE_DIMENSIONS[n.type] ?? NODE_DIMENSIONS.entity;
    return {
      id: n.id,
      type: n.type,
      position: { x: x - width / 2, y: y - height / 2 },
      targetPosition: isHorizontal ? Position.Left : Position.Top,
      sourcePosition: isHorizontal ? Position.Right : Position.Bottom,
      data: {
        title: n.title,
        subtitle: n.subtitle,
        icon: n.icon,
        category: n.category,
      },
    };
  });
}

function buildEdges() {
  return rawEdges.map((e, i) => {
    const color = EDGE_COLOR[e.cat] || "#64748b";
    const style = e.dashed
      ? { stroke: color, strokeDasharray: "4 4", opacity: 0.85 }
      : { stroke: color };
    return {
      id: `e${i}-${e.source}-${e.target}`,
      source: e.source,
      target: e.target,
      label: e.label,
      animated: !!e.dashed,
      labelStyle: { fill: "#cbd5e1", fontSize: 10.5, fontWeight: 600 },
      labelBgStyle: { fill: "#0a0a0a", fillOpacity: 0.85 },
      style,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color,
        width: 18,
        height: 18,
      },
    };
  });
}

/* ---------------------------------------------------------------- */
/* Legend                                                             */
/* ---------------------------------------------------------------- */

function Legend() {
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-white/10 bg-black/60 p-3 backdrop-blur-md">
      <span className="mb-1 font-mono text-[11px] font-bold uppercase tracking-widest text-white/70">
        LMS Architecture
      </span>
      {Object.entries(CATEGORY_STYLES).map(([key, s]) => (
        <div key={key} className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${s.dot}`} />
          <span className="font-mono text-[10px] text-white/60">{s.label}</span>
        </div>
      ))}
      <div className="mt-1 flex items-center gap-2 border-t border-white/10 pt-1.5">
        <span className="h-2 w-4 rounded-full border border-dashed border-white/40" />
        <span className="font-mono text-[9.5px] text-white/45">
          dashed = async / AI-derived
        </span>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Main component                                                     */
/* ---------------------------------------------------------------- */

function Flow() {
  const initialNodes = useMemo(
    () => layoutWithDagre(rawNodes, rawEdges, "TB"),
    [],
  );
  const initialEdges = useMemo(buildEdges, []);

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge({ ...params, animated: true }, eds)),
    [setEdges],
  );

  const minimapColors = useMemo(() => {
    const map = {};
    rawNodes.forEach((n) => {
      map[n.id] = EDGE_COLOR[n.category] || "#94a3b8";
    });
    return map;
  }, []);

  return (
    <div className="h-full w-full overflow-hidden rounded-3xl border border-white/10 bg-[#0a0a0a]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.15 }}
        minZoom={0.3}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
        className="bg-[#0a0a0a]"
      >
        <Background color="#ffffff" gap={20} size={1} opacity={0.05} />
        <Controls className="border-white/10! bg-black/50! [&>button]:border-white/10! [&>button]:bg-transparent! [&>button]:fill-white! hover:[&>button]:bg-white/10!" />
        <MiniMap
          nodeColor={(n) => minimapColors[n.id] || "#94a3b8"}
          maskColor="rgba(0, 0, 0, 0.7)"
          className="border-white/10! bg-black/80!"
        />
        <Panel position="top-left">
          <Legend />
        </Panel>
      </ReactFlow>
    </div>
  );
}

export default function LMSArchitectureFlow() {
  return (
    <ReactFlowProvider>
      <Flow />
    </ReactFlowProvider>
  );
}
