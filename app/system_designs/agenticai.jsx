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
// LAYOUT ENGINE (rank-based, via dagre) — same approach as the other
// diagrams. Edges flagged data.isLoopBack are drawn but excluded from rank
// computation (they'd otherwise drag an early node down to a late rank).
// =========================================================================

const NODE_DIMENSIONS = {
  neon: { width: 200, height: 78 },
  tool: { width: 168, height: 46 },
  db: { width: 172, height: 58 },
  external: { width: 190, height: 60 },
};

function getLayoutedElements(nodes, edges, direction = "TB") {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({
    rankdir: direction,
    ranksep: 95,
    nodesep: 54,
    marginx: 40,
    marginy: 40,
  });

  nodes.forEach((node) => {
    const { width, height } = NODE_DIMENSIONS[node.type] ?? NODE_DIMENSIONS.neon;
    dagreGraph.setNode(node.id, { width, height });
  });

  edges.forEach((edge) => {
    if (!edge.data?.isLoopBack) {
      dagreGraph.setEdge(edge.source, edge.target);
    }
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const { x, y } = dagreGraph.node(node.id);
    const { width, height } = NODE_DIMENSIONS[node.type] ?? NODE_DIMENSIONS.neon;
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
      <Handle type="target" position={Position.Top} className="h-2 w-2 border-none bg-white/40" />
    )}
    <div className="flex flex-col items-center justify-center text-center">
      <span className={`font-mono text-xs font-bold tracking-wider ${data.textColor}`}>
        {data.label}
      </span>
      {data.subtext && (
        <span className="mt-1 text-[10px] text-muted-foreground opacity-80">{data.subtext}</span>
      )}
    </div>
    {data.showSource !== false && (
      <Handle type="source" position={Position.Bottom} className="h-2 w-2 border-none bg-white/40" />
    )}
  </div>
);

// Small chip for a guardrail sub-check
const ToolNode = ({ data }) => (
  <div className="relative min-w-[150px] rounded-full border border-dashed border-slate-500/50 bg-slate-900/50 px-3 py-2 backdrop-blur-md">
    <Handle type="target" position={Position.Top} className="h-1.5 w-1.5 border-none bg-slate-400/60" />
    <div className="flex items-center justify-center gap-1.5 text-center">
      <span className="text-[10px] text-slate-400">🛡</span>
      <span className="font-mono text-[10px] font-semibold tracking-wide text-slate-300">
        {data.label}
      </span>
    </div>
  </div>
);

// Persistence layer (audit log)
const DbNode = ({ data }) => (
  <div className="relative min-w-[150px] rounded-t-lg rounded-b-[999px] border border-blue-500/50 bg-blue-950/20 px-3 py-2.5 backdrop-blur-md">
    <Handle type="target" position={Position.Top} className="h-1.5 w-1.5 border-none bg-blue-400/60" />
    <div className="flex flex-col items-center justify-center text-center">
      <span className="font-mono text-[10px] font-bold text-blue-300">{data.label}</span>
      {data.subtext && <span className="mt-0.5 text-[9px] text-blue-400/60">{data.subtext}</span>}
    </div>
    {data.showSource && (
      <Handle type="source" position={Position.Bottom} className="h-1.5 w-1.5 border-none bg-blue-400/60" />
    )}
  </div>
);

// External system outside our app boundary (live SAP landscape)
const ExternalNode = ({ data }) => (
  <div className="relative min-w-[170px] rounded-lg border border-dashed border-orange-500/50 bg-orange-950/20 px-3 py-2.5 backdrop-blur-md">
    <Handle type="target" position={Position.Top} className="h-1.5 w-1.5 border-none bg-orange-400/60" />
    <div className="flex flex-col items-center justify-center text-center">
      <span className="text-[9px] uppercase tracking-widest text-orange-500/70">external</span>
      <span className="font-mono text-[10px] font-bold text-orange-300">{data.label}</span>
      {data.subtext && <span className="mt-0.5 text-[9px] text-orange-400/60">{data.subtext}</span>}
    </div>
  </div>
);

const nodeTypes = { neon: NeonNode, tool: ToolNode, db: DbNode, external: ExternalNode };

// =========================================================================
// GRAPH DATA
// =========================================================================

const CYAN = ["border-cyan-500/50", "text-cyan-400"]; // chat / UI channel
const GUARDRAIL = ["border-purple-500/50", "text-purple-400"]; // safety boundary
const FLOW = ["border-green-500/50", "text-green-400"]; // agent / pipeline step

const EDGE_FLOW = { stroke: "#00ff9d" };
const EDGE_GUARDRAIL = { stroke: "#b534ff" };
const EDGE_GUARDRAIL_DASHED = { stroke: "#b534ff", strokeDasharray: "4 4" };
const EDGE_DB = { stroke: "#3b82f6", strokeDasharray: "4 4" };
const EDGE_EXT = { stroke: "#f97316", strokeDasharray: "3 3" };
const EDGE_TOOL = { stroke: "#64748b", strokeDasharray: "2 3" };
const EDGE_RESPONSE = { stroke: "#00f0ff", strokeDasharray: "4 4" };
const labelStyle = { fill: "#aaa", fontSize: 10 };
const labelBgStyle = { fill: "#1a1a1a" };

const initialNodes = [
  { id: "chat_interface", type: "neon", data: { label: "Chat Interface", subtext: "Natural Language Request", borderColor: CYAN[0], textColor: CYAN[1] } },

  { id: "input_guardrails", type: "neon", data: { label: "Input Guardrails", subtext: "Pre-Routing Safety Layer", borderColor: GUARDRAIL[0], textColor: GUARDRAIL[1] } },
  { id: "chip_injection", type: "tool", data: { label: "Prompt Injection Check" } },
  { id: "chip_pii", type: "tool", data: { label: "PII / Data Scope Filter" } },
  { id: "chip_rbac", type: "tool", data: { label: "Role Permission Check" } },

  { id: "supervisor", type: "neon", data: { label: "SAP Supervisor", subtext: "LangGraph Router", borderColor: FLOW[0], textColor: FLOW[1] } },

  { id: "agent_approval", type: "neon", data: { label: "Approval Agent", borderColor: FLOW[0], textColor: FLOW[1] } },
  { id: "agent_dp", type: "neon", data: { label: "DP Creator", borderColor: FLOW[0], textColor: FLOW[1] } },
  { id: "agent_graph", type: "neon", data: { label: "Graph Creator", borderColor: FLOW[0], textColor: FLOW[1] } },
  { id: "agent_code", type: "neon", data: { label: "Code Review", borderColor: FLOW[0], textColor: FLOW[1] } },
  { id: "agent_po", type: "neon", data: { label: "PO Creator", borderColor: FLOW[0], textColor: FLOW[1] } },
  { id: "agent_matdoc", type: "neon", data: { label: "Material Document", borderColor: FLOW[0], textColor: FLOW[1] } },

  { id: "hitl_gate", type: "neon", data: { label: "Human-in-the-Loop Gate", subtext: "Confirms Writes: PO, MatDoc, DP…", borderColor: GUARDRAIL[0], textColor: GUARDRAIL[1] } },

  { id: "api_handler", type: "neon", data: { label: "API Handler", subtext: "Session · CSRF Token · Retry w/ Backoff", borderColor: FLOW[0], textColor: FLOW[1] } },
  { id: "fiori_agent", type: "neon", data: { label: "Fiori Translation Agent", subtext: "Selenium · Circuit Breaker on Flaky UI", borderColor: FLOW[0], textColor: FLOW[1] } },

  { id: "audit_log", type: "db", data: { label: "Audit Log", subtext: "Every Action + Diff, Immutable", showSource: true } },

  { id: "sap_backend", type: "external", data: { label: "SAP S/4HANA & OpenText VIM", subtext: "Tables · TRs · Workflow · MM · FI" } },
  { id: "fiori_launchpad", type: "external", data: { label: "Fiori Launchpad", subtext: "Live SAP UI" } },
];

const initialEdges = [
  { id: "e-chat-guardrails", source: "chat_interface", target: "input_guardrails", animated: true, label: "Natural Language Request", style: EDGE_FLOW, labelBgStyle, labelStyle },

  { id: "e-guardrails-injection", source: "input_guardrails", target: "chip_injection", style: EDGE_TOOL },
  { id: "e-guardrails-pii", source: "input_guardrails", target: "chip_pii", style: EDGE_TOOL },
  { id: "e-guardrails-rbac", source: "input_guardrails", target: "chip_rbac", style: EDGE_TOOL },

  { id: "e-guardrails-supervisor", source: "input_guardrails", target: "supervisor", animated: true, style: EDGE_FLOW },

  { id: "e-sup-approval", source: "supervisor", target: "agent_approval", animated: true, label: "Delegates Task", style: EDGE_FLOW, labelBgStyle, labelStyle },
  { id: "e-sup-dp", source: "supervisor", target: "agent_dp", animated: true, style: EDGE_FLOW },
  { id: "e-sup-graph", source: "supervisor", target: "agent_graph", animated: true, style: EDGE_FLOW },
  { id: "e-sup-code", source: "supervisor", target: "agent_code", animated: true, style: EDGE_FLOW },
  { id: "e-sup-po", source: "supervisor", target: "agent_po", animated: true, style: EDGE_FLOW },
  { id: "e-sup-matdoc", source: "supervisor", target: "agent_matdoc", animated: true, style: EDGE_FLOW },
  { id: "e-sup-hitl-fallback", source: "supervisor", target: "hitl_gate", label: "Low-Confidence / Ambiguous Intent", style: EDGE_GUARDRAIL_DASHED, labelBgStyle, labelStyle },

  { id: "e-approval-hitl", source: "agent_approval", target: "hitl_gate", animated: true, style: EDGE_FLOW },
  { id: "e-dp-hitl", source: "agent_dp", target: "hitl_gate", animated: true, style: EDGE_FLOW },
  { id: "e-graph-hitl", source: "agent_graph", target: "hitl_gate", animated: true, style: EDGE_FLOW },
  { id: "e-code-hitl", source: "agent_code", target: "hitl_gate", animated: true, style: EDGE_FLOW },
  { id: "e-po-hitl", source: "agent_po", target: "hitl_gate", animated: true, style: EDGE_FLOW },
  { id: "e-matdoc-hitl", source: "agent_matdoc", target: "hitl_gate", animated: true, style: EDGE_FLOW },

  { id: "e-hitl-api", source: "hitl_gate", target: "api_handler", animated: true, label: "Approved · OData Available", style: EDGE_FLOW, labelBgStyle, labelStyle },
  { id: "e-hitl-fiori", source: "hitl_gate", target: "fiori_agent", animated: true, label: "Approved · No API Route", style: EDGE_FLOW, labelBgStyle, labelStyle },
  { id: "e-hitl-audit", source: "hitl_gate", target: "audit_log", type: "straight", label: "Logs Decision", style: EDGE_GUARDRAIL, labelBgStyle, labelStyle },

  { id: "e-api-audit", source: "api_handler", target: "audit_log", type: "straight", label: "Logs API Call", style: EDGE_DB, labelBgStyle, labelStyle },
  { id: "e-fiori-audit", source: "fiori_agent", target: "audit_log", type: "straight", label: "Logs UI Action", style: EDGE_DB, labelBgStyle, labelStyle },

  { id: "e-api-sap", source: "api_handler", target: "sap_backend", type: "straight", label: "OData REST API Calls", style: EDGE_EXT, labelBgStyle, labelStyle },
  { id: "e-fiori-launchpad", source: "fiori_agent", target: "fiori_launchpad", type: "straight", label: "Browser Automation", style: EDGE_EXT, labelBgStyle, labelStyle },

  { id: "e-audit-chat", source: "audit_log", target: "chat_interface", type: "smoothstep", label: "Result / Confirmation", style: EDGE_RESPONSE, labelBgStyle, labelStyle, data: { isLoopBack: true } },
];

const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
  initialNodes,
  initialEdges,
);

// =========================================================================
// LEGEND
// =========================================================================

const LEGEND = [
  { swatch: "bg-cyan-400", label: "Chat channel" },
  { swatch: "bg-purple-400", label: "Guardrail / HITL" },
  { swatch: "bg-green-400", label: "Agent / pipeline step" },
  { swatch: "bg-slate-400", label: "Guardrail sub-check" },
  { swatch: "bg-blue-400", label: "Audit / persistence" },
  { swatch: "bg-orange-400", label: "External SAP system" },
];

function Legend() {
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-white/10 bg-black/60 p-3 backdrop-blur-md">
      {LEGEND.map((item) => (
        <div key={item.label} className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${item.swatch}`} />
          <span className="font-mono text-[10px] text-white/60">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

// =========================================================================
// COMPONENT
// =========================================================================

export default function SapAgentArchitectureFlow() {
  const [nodes, setNodes, onNodesChange] = useNodesState(layoutedNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(layoutedEdges);

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge({ ...params, animated: true }, eds)),
    [setEdges],
  );

  const minimapColors = useMemo(
    () => ({
      chat_interface: "#00f0ff",
      input_guardrails: "#b534ff",
      hitl_gate: "#b534ff",
      audit_log: "#3b82f6",
      sap_backend: "#f97316",
      fiori_launchpad: "#f97316",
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
          nodeColor={(n) => minimapColors[n.id] ?? (n.type === "tool" ? "#64748b" : "#00ff9d")}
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