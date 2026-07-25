"use client";

import React, { useMemo, useCallback } from "react";
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  Panel,
  useNodesState,
  useEdgesState,
  addEdge,
  Handle,
  Position,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
// npm install @dagrejs/dagre
import dagre from "@dagrejs/dagre";

const NODE_DIMENSIONS = {
  neon: { width: 196, height: 78 },
  tool: { width: 150, height: 46 },
  external: { width: 176, height: 58 },
  db: { width: 168, height: 56 },
  terminal: { width: 104, height: 36 },
};

function getLayoutedElements(nodes, edges, direction = "TB") {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({
    rankdir: direction,
    ranksep: 90,
    nodesep: 56,
    marginx: 40,
    marginy: 40,
  });

  nodes.forEach((node) => {
    const { width, height } =
      NODE_DIMENSIONS[node.type] ?? NODE_DIMENSIONS.neon;
    dagreGraph.setNode(node.id, { width, height });
  });

  edges.forEach((edge) => {
    // Retry / loop-back edges shouldn't drag their target back up a rank.
    if (!edge.data?.isLoopBack) {
      dagreGraph.setEdge(edge.source, edge.target);
    }
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const { x, y } = dagreGraph.node(node.id);
    const { width, height } =
      NODE_DIMENSIONS[node.type] ?? NODE_DIMENSIONS.neon;
    return {
      ...node,
      position: { x: x - width / 2, y: y - height / 2 },
      targetPosition: Position.Top,
      sourcePosition: Position.Bottom,
    };
  });

  return { nodes: layoutedNodes, edges };
}

// =========================================================================
// CUSTOM NODES
// =========================================================================

// Primary pipeline step (glass / neon aesthetic)
const NeonNode = ({ data }) => (
  <div
    className={`relative min-w-[180px] rounded-2xl border bg-black/40 p-4 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] ${data.borderColor}`}
  >
    {data.showTarget !== false && (
      <Handle
        type="target"
        position={Position.Top}
        className="h-2 w-2 border-none bg-white/40"
      />
    )}
    <div className="flex flex-col items-center justify-center text-center">
      <span
        className={`font-mono text-xs font-bold tracking-wider ${data.textColor}`}
      >
        {data.label}
      </span>
      {data.subtext && (
        <span className="mt-1 text-[10px] text-muted-foreground opacity-80">
          {data.subtext}
        </span>
      )}
    </div>
    {data.showSource !== false && (
      <Handle
        type="source"
        position={Position.Bottom}
        className="h-2 w-2 border-none bg-white/40"
      />
    )}
  </div>
);

// Small chip representing a tool exposed to the ReAct agent
const ToolNode = ({ data }) => (
  <div className="relative min-w-[130px] rounded-full border border-dashed border-slate-500/50 bg-slate-900/50 px-3 py-2 backdrop-blur-md">
    <Handle
      type="target"
      position={Position.Top}
      className="h-1.5 w-1.5 border-none bg-slate-400/60"
    />
    <div className="flex items-center justify-center gap-1.5 text-center">
      <span className="text-[10px] text-slate-400">⚙</span>
      <span className="font-mono text-[10px] font-semibold tracking-wide text-slate-300">
        {data.label}
      </span>
    </div>
    <Handle
      type="source"
      position={Position.Bottom}
      className="h-1.5 w-1.5 border-none bg-slate-400/60"
    />
  </div>
);

// External system the pipeline calls out to (GitHub API, object storage…)
const ExternalNode = ({ data }) => (
  <div className="relative min-w-[160px] rounded-lg border border-dashed border-orange-500/50 bg-orange-950/20 px-3 py-2.5 backdrop-blur-md">
    <Handle
      type="target"
      position={Position.Top}
      className="h-1.5 w-1.5 border-none bg-orange-400/60"
    />
    <div className="flex flex-col items-center justify-center text-center">
      <span className="text-[9px] uppercase tracking-widest text-orange-500/70">
        external
      </span>
      <span className="font-mono text-[10px] font-bold text-orange-300">
        {data.label}
      </span>
    </div>
  </div>
);

// Persistence layer (checkpointer / store / postgres)
const DbNode = ({ data }) => (
  <div className="relative min-w-[150px] rounded-t-lg rounded-b-[999px] border border-blue-500/50 bg-blue-950/20 px-3 py-2.5 backdrop-blur-md">
    {data.showTarget !== false && (
      <Handle
        type="target"
        position={Position.Top}
        className="h-1.5 w-1.5 border-none bg-blue-400/60"
      />
    )}
    <div className="flex flex-col items-center justify-center text-center">
      <span className="font-mono text-[10px] font-bold text-blue-300">
        {data.label}
      </span>
      {data.subtext && (
        <span className="mt-0.5 text-[9px] text-blue-400/60">
          {data.subtext}
        </span>
      )}
    </div>
    {data.showSource && (
      <Handle
        type="source"
        position={Position.Bottom}
        className="h-1.5 w-1.5 border-none bg-blue-400/60"
      />
    )}
  </div>
);

// START / END markers for the LangGraph state machine
const TerminalNode = ({ data }) => {
  const isStart = data.kind === "start";
  return (
    <div
      className={`relative flex h-9 min-w-[96px] items-center justify-center rounded-full border bg-black/60 font-mono text-[10px] font-bold tracking-widest backdrop-blur-md ${
        isStart
          ? "border-emerald-400/70 text-emerald-300"
          : "border-fuchsia-400/70 text-fuchsia-300"
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="h-1.5 w-1.5 border-none bg-white/40"
      />
      {data.label}
      {isStart && (
        <Handle
          type="source"
          position={Position.Bottom}
          className="h-1.5 w-1.5 border-none bg-white/40"
        />
      )}
    </div>
  );
};

const nodeTypes = {
  neon: NeonNode,
  tool: ToolNode,
  external: ExternalNode,
  db: DbNode,
  terminal: TerminalNode,
};

// =========================================================================
// GRAPH DATA
// =========================================================================

const FLOW = "border-green-500/50 text-green-400"; // pipeline step
const GUARDRAIL = "border-purple-500/50 text-purple-400"; // validation boundary
const RETRY = "border-amber-500/50 text-amber-400"; // retry / scoring loop
const EDGE_FLOW = { stroke: "#00ff9d" };
const EDGE_GUARDRAIL = { stroke: "#b534ff" };
const EDGE_UI = { stroke: "#00f0ff" };
const EDGE_RETRY = { stroke: "#f59e0b", strokeDasharray: "4 4" };
const EDGE_DB = { stroke: "#3b82f6", strokeDasharray: "4 4" };
const EDGE_TOOL = { stroke: "#64748b", strokeDasharray: "2 3" };
const EDGE_EXT = { stroke: "#f97316", strokeDasharray: "3 3" };
const labelStyle = { fill: "#aaa", fontSize: 10 };
const labelBgStyle = { fill: "#1a1a1a" };

const initialNodes = [
  {
    id: "ui",
    type: "neon",
    data: {
      label: "Next.js Chat UI",
      subtext: "SSE & Payload Input",
      borderColor: "border-cyan-500/50",
      textColor: "text-cyan-400",
      showTarget: false,
    },
  },
  {
    id: "api",
    type: "neon",
    data: {
      label: "FastAPI Microservice",
      subtext: "Input Guardrails",
      borderColor: GUARDRAIL.split(" ")[0],
      textColor: GUARDRAIL.split(" ")[1],
    },
  },
  { id: "start", type: "terminal", data: { label: "START", kind: "start" } },
  {
    id: "router",
    type: "neon",
    data: {
      label: "LangGraph Router",
      subtext: "Conditional Edges",
      borderColor: FLOW.split(" ")[0],
      textColor: FLOW.split(" ")[1],
    },
  },

  // Left branch — resume generation
  {
    id: "extract_jd",
    type: "neon",
    data: {
      label: "Extract Job Desc.",
      subtext: "Formatter",
      borderColor: FLOW.split(" ")[0],
      textColor: FLOW.split(" ")[1],
    },
  },
  {
    id: "prep_router",
    type: "neon",
    data: {
      label: "Prep Router",
      subtext: "Parallel Execution",
      borderColor: FLOW.split(" ")[0],
      textColor: FLOW.split(" ")[1],
    },
  },
  {
    id: "resume_ext",
    type: "neon",
    data: {
      label: "Resume Extract",
      subtext: "Vector DB",
      borderColor: FLOW.split(" ")[0],
      textColor: FLOW.split(" ")[1],
    },
  },
  {
    id: "github_ext",
    type: "neon",
    data: {
      label: "GitHub Parse",
      subtext: "API Fetch",
      borderColor: FLOW.split(" ")[0],
      textColor: FLOW.split(" ")[1],
    },
  },
  {
    id: "pii",
    type: "neon",
    data: {
      label: "PII Detector",
      subtext: "Anonymizer",
      borderColor: FLOW.split(" ")[0],
      textColor: FLOW.split(" ")[1],
    },
  },
  {
    id: "resume_create",
    type: "neon",
    data: {
      label: "Resume Creation",
      subtext: "Markdown Gen",
      borderColor: FLOW.split(" ")[0],
      textColor: FLOW.split(" ")[1],
    },
  },
  {
    id: "ats",
    type: "neon",
    data: {
      label: "ATS Checker",
      subtext: "Retry Loop",
      borderColor: RETRY.split(" ")[0],
      textColor: RETRY.split(" ")[1],
    },
  },
  {
    id: "skill_gap",
    type: "neon",
    data: {
      label: "Skill Gap Analyzer",
      subtext: "Ranks Missing Skills",
      borderColor: RETRY.split(" ")[0],
      textColor: RETRY.split(" ")[1],
    },
  },

  // Right branch — general chat / ReAct agent
  {
    id: "general",
    type: "neon",
    data: {
      label: "ReAct Agent",
      subtext: "General Query & Tools",
      borderColor: FLOW.split(" ")[0],
      textColor: FLOW.split(" ")[1],
    },
  },
  { id: "tool_resume", type: "tool", data: { label: "resume_extraction" } },
  { id: "tool_github", type: "tool", data: { label: "github_readme" } },
  { id: "tool_ats", type: "tool", data: { label: "get_ats_score" } },
  { id: "tool_skillgap", type: "tool", data: { label: "analyze_skill_gap" } },
  { id: "tool_jobsearch", type: "tool", data: { label: "job_search" } },

  // Output & persistence
  {
    id: "output",
    type: "neon",
    data: {
      label: "Output Guardrails",
      subtext: "Final Validation",
      borderColor: GUARDRAIL.split(" ")[0],
      textColor: GUARDRAIL.split(" ")[1],
    },
  },
  { id: "end", type: "terminal", data: { label: "END", kind: "end" } },

  {
    id: "checkpointer",
    type: "db",
    data: {
      label: "Checkpointer",
      subtext: "thread-scoped state",
      showSource: true,
    },
  },
  {
    id: "store",
    type: "db",
    data: { label: "Store", subtext: "cross-thread memory", showSource: true },
  },
  {
    id: "postgres",
    type: "db",
    data: { label: "PostgreSQL", subtext: "checkpoints + store k/v" },
  },

  // External systems
  { id: "ext_github", type: "external", data: { label: "GitHub API" } },
  {
    id: "ext_storage",
    type: "external",
    data: { label: "Resume Store (S3 / MinIO)" },
  },
];

const initialEdges = [
  {
    id: "e-ui-api",
    source: "ui",
    target: "api",
    animated: true,
    style: EDGE_UI,
  },
  { id: "e-api-start", source: "api", target: "start", style: EDGE_GUARDRAIL },
  {
    id: "e-start-router",
    source: "start",
    target: "router",
    animated: true,
    style: EDGE_FLOW,
  },

  {
    id: "e-router-left",
    source: "router",
    target: "extract_jd",
    animated: true,
    label: "create_resume",
    style: EDGE_FLOW,
    labelBgStyle,
    labelStyle,
  },
  {
    id: "e-router-right",
    source: "router",
    target: "general",
    animated: true,
    label: "general_chat",
    style: EDGE_FLOW,
    labelBgStyle,
    labelStyle,
  },

  {
    id: "e-ext-prep",
    source: "extract_jd",
    target: "prep_router",
    animated: true,
    style: EDGE_FLOW,
  },
  {
    id: "e-prep-resume",
    source: "prep_router",
    target: "resume_ext",
    animated: true,
    style: EDGE_FLOW,
  },
  {
    id: "e-prep-github",
    source: "prep_router",
    target: "github_ext",
    animated: true,
    style: EDGE_FLOW,
  },
  {
    id: "e-resume-pii",
    source: "resume_ext",
    target: "pii",
    animated: true,
    style: EDGE_FLOW,
  },
  {
    id: "e-github-pii",
    source: "github_ext",
    target: "pii",
    animated: true,
    style: EDGE_FLOW,
  },
  {
    id: "e-pii-create",
    source: "pii",
    target: "resume_create",
    animated: true,
    style: EDGE_FLOW,
  },
  {
    id: "e-create-ats",
    source: "resume_create",
    target: "ats",
    animated: true,
    style: EDGE_FLOW,
  },
  {
    id: "e-ats-skillgap",
    source: "ats",
    target: "skill_gap",
    animated: true,
    label: "pass",
    style: EDGE_FLOW,
    labelBgStyle,
    labelStyle,
  },
  {
    id: "e-ats-retry",
    source: "ats",
    target: "resume_create",
    type: "smoothstep",
    label: "retry on low score",
    style: EDGE_RETRY,
    labelBgStyle,
    labelStyle,
    data: { isLoopBack: true },
  },
  {
    id: "e-skillgap-out",
    source: "skill_gap",
    target: "output",
    animated: true,
    style: EDGE_FLOW,
  },
  {
    id: "e-general-out",
    source: "general",
    target: "output",
    animated: true,
    style: EDGE_FLOW,
  },
  { id: "e-out-end", source: "output", target: "end", style: EDGE_GUARDRAIL },

  // ReAct tool exposure (dashed, not part of the linear flow)
  {
    id: "e-general-tool-resume",
    source: "general",
    target: "tool_resume",
    style: EDGE_TOOL,
  },
  {
    id: "e-general-tool-github",
    source: "general",
    target: "tool_github",
    style: EDGE_TOOL,
  },
  {
    id: "e-general-tool-ats",
    source: "general",
    target: "tool_ats",
    style: EDGE_TOOL,
  },
  {
    id: "e-general-tool-skillgap",
    source: "general",
    target: "tool_skillgap",
    style: EDGE_TOOL,
  },
  {
    id: "e-general-tool-jobsearch",
    source: "general",
    target: "tool_jobsearch",
    style: EDGE_TOOL,
  },

  // Persistence
  {
    id: "e-api-checkpointer",
    source: "api",
    target: "checkpointer",
    type: "straight",
    style: EDGE_DB,
  },
  {
    id: "e-general-checkpointer",
    source: "general",
    target: "checkpointer",
    type: "straight",
    style: EDGE_DB,
  },
  {
    id: "e-general-store",
    source: "general",
    target: "store",
    type: "straight",
    style: EDGE_DB,
  },
  {
    id: "e-checkpointer-postgres",
    source: "checkpointer",
    target: "postgres",
    type: "straight",
    style: EDGE_DB,
  },
  {
    id: "e-store-postgres",
    source: "store",
    target: "postgres",
    type: "straight",
    style: EDGE_DB,
  },

  // External calls
  {
    id: "e-github-ext",
    source: "github_ext",
    target: "ext_github",
    type: "straight",
    style: EDGE_EXT,
  },
  {
    id: "e-tool-github-ext",
    source: "tool_github",
    target: "ext_github",
    type: "straight",
    style: EDGE_EXT,
  },
  {
    id: "e-resume-ext-storage",
    source: "resume_ext",
    target: "ext_storage",
    type: "straight",
    style: EDGE_EXT,
  },
  {
    id: "e-tool-resume-ext",
    source: "tool_resume",
    target: "ext_storage",
    type: "straight",
    style: EDGE_EXT,
  },
];

const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
  initialNodes,
  initialEdges,
);

// =========================================================================
// LEGEND
// =========================================================================

const LEGEND = [
  { swatch: "bg-cyan-400", label: "UI layer" },
  { swatch: "bg-purple-400", label: "Guardrail" },
  { swatch: "bg-green-400", label: "Pipeline step" },
  { swatch: "bg-amber-400", label: "Scoring / retry" },
  { swatch: "bg-slate-400", label: "Agent tool" },
  { swatch: "bg-orange-400", label: "External system" },
  { swatch: "bg-blue-400", label: "Persistence" },
];

function Legend() {
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-white/10 bg-black/60 p-3 backdrop-blur-md">
      {LEGEND.map((item) => (
        <div key={item.label} className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${item.swatch}`} />
          <span className="font-mono text-[10px] text-white/60">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
}

// =========================================================================
// COMPONENT
// =========================================================================

export default function CareerArchitectureFlow() {
  const [nodes, setNodes, onNodesChange] = useNodesState(layoutedNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(layoutedEdges);

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge({ ...params, animated: true }, eds)),
    [setEdges],
  );

  const minimapColors = useMemo(
    () => ({
      ui: "#00f0ff",
      api: "#b534ff",
      output: "#b534ff",
      checkpointer: "#3b82f6",
      store: "#3b82f6",
      postgres: "#3b82f6",
      ext_github: "#f97316",
      ext_storage: "#f97316",
      ats: "#f59e0b",
      skill_gap: "#f59e0b",
    }),
    [],
  );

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
        className="bg-[#0a0a0a]"
      >
        <Background color="#ffffff" gap={20} size={1} opacity={0.05} />
        <Controls className="border-white/10! bg-black/50! [&>button]:border-white/10! [&>button]:bg-transparent! [&>button]:fill-white! hover:[&>button]:bg-white/10!" />
        <MiniMap
          nodeColor={(n) =>
            minimapColors[n.id] ?? (n.type === "tool" ? "#64748b" : "#00ff9d")
          }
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
