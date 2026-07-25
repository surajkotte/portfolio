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

// =========================================================================
// LAYOUT ENGINE (rank-based, via dagre) — same approach as the career-flow
// diagram, so both stay visually and structurally consistent.
// =========================================================================

const NODE_DIMENSIONS = {
  neon: { width: 198, height: 78 },
  tool: { width: 130, height: 46 },
  external: { width: 176, height: 58 },
  db: { width: 168, height: 56 },
  queue: { width: 170, height: 60 },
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

  edges.forEach((edge) => dagreGraph.setEdge(edge.source, edge.target));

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

// Small chip for a configurable model backend
const ToolNode = ({ data }) => (
  <div className="relative min-w-[110px] rounded-full border border-dashed border-slate-500/50 bg-slate-900/50 px-3 py-2 backdrop-blur-md">
    <Handle
      type="target"
      position={Position.Top}
      className="h-1.5 w-1.5 border-none bg-slate-400/60"
    />
    <div className="flex items-center justify-center gap-1.5 text-center">
      <span className="text-[10px] text-slate-400">◆</span>
      <span className="font-mono text-[10px] font-semibold tracking-wide text-slate-300">
        {data.label}
      </span>
    </div>
  </div>
);

// External system outside the app boundary — can be a source (mail inbox)
// or a sink, controlled via data.showTarget / data.showSource.
const ExternalNode = ({ data }) => (
  <div className="relative min-w-[160px] rounded-lg border border-dashed border-orange-500/50 bg-orange-950/20 px-3 py-2.5 backdrop-blur-md">
    {data.showTarget !== false && (
      <Handle
        type="target"
        position={Position.Top}
        className="h-1.5 w-1.5 border-none bg-orange-400/60"
      />
    )}
    <div className="flex flex-col items-center justify-center text-center">
      <span className="text-[9px] uppercase tracking-widest text-orange-500/70">
        external
      </span>
      <span className="font-mono text-[10px] font-bold text-orange-300">
        {data.label}
      </span>
    </div>
    {data.showSource && (
      <Handle
        type="source"
        position={Position.Bottom}
        className="h-1.5 w-1.5 border-none bg-orange-400/60"
      />
    )}
  </div>
);

// Persistence layer (S3 / MySQL)
const DbNode = ({ data }) => (
  <div className="relative min-w-[150px] rounded-t-lg rounded-b-[999px] border border-blue-500/50 bg-blue-950/20 px-3 py-2.5 backdrop-blur-md">
    <Handle
      type="target"
      position={Position.Top}
      className="h-1.5 w-1.5 border-none bg-blue-400/60"
    />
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

// Async job queue
const QueueNode = ({ data }) => (
  <div className="relative min-w-[150px] rounded-lg border border-indigo-500/50 bg-indigo-950/20 px-3 py-2.5 backdrop-blur-md">
    <Handle
      type="target"
      position={Position.Top}
      className="h-1.5 w-1.5 border-none bg-indigo-400/60"
    />
    <div className="flex flex-col items-center justify-center text-center">
      <span className="text-[10px] text-indigo-400/80">▤▤▤</span>
      <span className="font-mono text-[10px] font-bold text-indigo-300">
        {data.label}
      </span>
      {data.subtext && (
        <span className="mt-0.5 text-[9px] text-indigo-400/60">
          {data.subtext}
        </span>
      )}
    </div>
    <Handle
      type="source"
      position={Position.Bottom}
      className="h-1.5 w-1.5 border-none bg-indigo-400/60"
    />
  </div>
);

const nodeTypes = {
  neon: NeonNode,
  tool: ToolNode,
  external: ExternalNode,
  db: DbNode,
  queue: QueueNode,
};

// =========================================================================
// GRAPH DATA
// =========================================================================

const FLOW = ["border-green-500/50", "text-green-400"]; // pipeline step
const GUARDRAIL = ["border-purple-500/50", "text-purple-400"]; // ingestion boundary
const AI = ["border-fuchsia-500/50", "text-fuchsia-400"]; // model / agent step
const CYAN = ["border-cyan-500/50", "text-cyan-400"]; // UI layer

const EDGE_FLOW = { stroke: "#00ff9d" };
const EDGE_DB = { stroke: "#3b82f6", strokeDasharray: "4 4" };
const EDGE_EXT = { stroke: "#f97316", strokeDasharray: "3 3" };
const EDGE_TOOL = { stroke: "#64748b", strokeDasharray: "2 3" };
const EDGE_QUEUE = { stroke: "#6366f1", strokeDasharray: "4 4" };
const EDGE_AI = { stroke: "#d946ef", strokeDasharray: "4 4" };
const labelStyle = { fill: "#aaa", fontSize: 10 };
const labelBgStyle = { fill: "#1a1a1a" };

const initialNodes = [
  {
    id: "finance_inbox",
    type: "external",
    data: {
      label: "Finance Inbox (IMAP)",
      showTarget: false,
      showSource: true,
    },
  },
  {
    id: "web_ui",
    type: "neon",
    data: {
      label: "React.js Web UI",
      subtext: "Chat + Upload Client",
      borderColor: CYAN[0],
      textColor: CYAN[1],
      showTarget: false,
    },
  },

  {
    id: "imap_daemon",
    type: "neon",
    data: {
      label: "IMAP Daemon",
      subtext: "Watches Inbox",
      borderColor: FLOW[0],
      textColor: FLOW[1],
    },
  },
  {
    id: "s3_bucket",
    type: "db",
    data: {
      label: "AWS S3 Bucket",
      subtext: "Object Storage",
      showSource: true,
    },
  },
  {
    id: "bullmq",
    type: "queue",
    data: { label: "BullMQ (Redis)", subtext: "Job Queue" },
  },
  {
    id: "layout_recognizer",
    type: "neon",
    data: {
      label: "Layout Recognizer",
      subtext: "Template Matching",
      borderColor: FLOW[0],
      textColor: FLOW[1],
    },
  },
  {
    id: "mysql_db",
    type: "db",
    data: { label: "MySQL DB", subtext: "Layout Templates" },
  },
  {
    id: "payload_builder",
    type: "neon",
    data: {
      label: "Payload Builder",
      subtext: "Assembles Prompt Context",
      borderColor: FLOW[0],
      textColor: FLOW[1],
    },
  },

  {
    id: "agentic_ai",
    type: "neon",
    data: {
      label: "Agentic AI",
      subtext: "Chat / RAG",
      borderColor: AI[0],
      textColor: AI[1],
    },
  },
  {
    id: "llm_router",
    type: "neon",
    data: {
      label: "Configured LLM Router",
      subtext: "Model Selection",
      borderColor: AI[0],
      textColor: AI[1],
    },
  },
  { id: "tool_openai", type: "tool", data: { label: "OpenAI" } },
  { id: "tool_anthropic", type: "tool", data: { label: "Anthropic" } },
  { id: "tool_ollama", type: "tool", data: { label: "Ollama (local)" } },

  {
    id: "backend_ingestion",
    type: "neon",
    data: {
      label: "Default Backend Ingestion",
      subtext: "Final Ingestion",
      borderColor: GUARDRAIL[0],
      textColor: GUARDRAIL[1],
    },
  },
];

const initialEdges = [
  {
    id: "e-inbox-imap",
    source: "finance_inbox",
    target: "imap_daemon",
    label: "Strips Attachment",
    style: EDGE_EXT,
    labelBgStyle,
    labelStyle,
  },
  {
    id: "e-imap-s3",
    source: "imap_daemon",
    target: "s3_bucket",
    type: "straight",
    label: "Save",
    style: EDGE_DB,
    labelBgStyle,
    labelStyle,
  },
  {
    id: "e-ui-s3",
    source: "web_ui",
    target: "s3_bucket",
    type: "straight",
    label: "Upload",
    style: EDGE_DB,
    labelBgStyle,
    labelStyle,
  },
  {
    id: "e-s3-bullmq",
    source: "s3_bucket",
    target: "bullmq",
    type: "straight",
    label: "Passes S3 Object Key",
    style: EDGE_QUEUE,
    labelBgStyle,
    labelStyle,
  },

  {
    id: "e-ui-agent",
    source: "web_ui",
    target: "agentic_ai",
    animated: true,
    label: "Chat / RAG",
    style: EDGE_FLOW,
    labelBgStyle,
    labelStyle,
  },

  {
    id: "e-bullmq-layout",
    source: "bullmq",
    target: "layout_recognizer",
    animated: true,
    label: "Worker Pulls Job",
    style: EDGE_FLOW,
    labelBgStyle,
    labelStyle,
  },
  {
    id: "e-layout-mysql",
    source: "layout_recognizer",
    target: "mysql_db",
    type: "straight",
    label: "Match?",
    style: EDGE_DB,
    labelBgStyle,
    labelStyle,
  },
  {
    id: "e-layout-payload",
    source: "layout_recognizer",
    target: "payload_builder",
    animated: true,
    style: EDGE_FLOW,
  },
  {
    id: "e-mysql-payload",
    source: "mysql_db",
    target: "payload_builder",
    type: "straight",
    label: "Injects Model, Prompt, Schema & Lang",
    style: EDGE_DB,
    labelBgStyle,
    labelStyle,
  },
  {
    id: "e-payload-agent",
    source: "payload_builder",
    target: "agentic_ai",
    type: "smoothstep",
    label: "Injects Extracted Context",
    style: EDGE_AI,
    labelBgStyle,
    labelStyle,
  },

  {
    id: "e-payload-router",
    source: "payload_builder",
    target: "llm_router",
    animated: true,
    style: EDGE_FLOW,
  },
  {
    id: "e-router-openai",
    source: "llm_router",
    target: "tool_openai",
    style: EDGE_TOOL,
  },
  {
    id: "e-router-anthropic",
    source: "llm_router",
    target: "tool_anthropic",
    style: EDGE_TOOL,
  },
  {
    id: "e-router-ollama",
    source: "llm_router",
    target: "tool_ollama",
    style: EDGE_TOOL,
  },

  {
    id: "e-router-backend",
    source: "llm_router",
    target: "backend_ingestion",
    animated: true,
    label: "Extracted JSON & Translated",
    style: EDGE_FLOW,
    labelBgStyle,
    labelStyle,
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
  { swatch: "bg-orange-400", label: "External system" },
  { swatch: "bg-green-400", label: "Pipeline step" },
  { swatch: "bg-indigo-400", label: "Job queue" },
  { swatch: "bg-blue-400", label: "Persistence" },
  { swatch: "bg-fuchsia-400", label: "AI / Model" },
  { swatch: "bg-slate-400", label: "Configurable backend" },
  { swatch: "bg-purple-400", label: "Ingestion boundary" },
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

export default function InvoiceCaptureArchitectureFlow() {
  const [nodes, setNodes, onNodesChange] = useNodesState(layoutedNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(layoutedEdges);

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge({ ...params, animated: true }, eds)),
    [setEdges],
  );

  const minimapColors = useMemo(
    () => ({
      web_ui: "#00f0ff",
      finance_inbox: "#f97316",
      s3_bucket: "#3b82f6",
      mysql_db: "#3b82f6",
      bullmq: "#6366f1",
      agentic_ai: "#d946ef",
      llm_router: "#d946ef",
      backend_ingestion: "#b534ff",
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
