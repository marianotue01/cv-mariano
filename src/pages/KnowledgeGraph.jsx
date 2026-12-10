import React, { useEffect, useRef, useState } from "react";
import ForceGraph2D from "react-force-graph-2d";
import { knowledgeGraph, nodeColors } from "../data/knowledgeGraph";

const graphHeight = 680;

// Horizontal position of each type, so the graph reads left to right:
// Skills <- Roles -> Companies <- Projects -> Technologies
const columnX = { Skill: -360, Role: -180, Company: 0, Project: 180, Technology: 360 };

// Custom d3 force that pulls each node towards its type's column
function columnForce(strength) {
  let nodes = [];
  const force = alpha => {
    for (const node of nodes) {
      const x = columnX[node.type];
      if (x !== undefined) node.vx += (x - node.x) * strength * alpha;
      node.vy += (0 - node.y) * 0.03 * alpha;
    }
  };
  force.initialize = newNodes => { nodes = newNodes; };
  return force;
}

export default function KnowledgeGraph() {
  const graphRef = useRef();
  const [selectedNode, setSelectedNode] = useState(null);
  const [activeType, setActiveType] = useState("All");

  useEffect(() => {
    const fg = graphRef.current;
    if (!fg) return;
    fg.d3Force("column", columnForce(0.15));
    fg.d3Force("charge").strength(-140);
    fg.d3Force("link").distance(70);
    fg.d3ReheatSimulation();
  }, []);

  const visibleNodes = activeType === "All"
    ? knowledgeGraph.nodes
    : knowledgeGraph.nodes.filter(node => node.type === activeType);
  const visibleIds = new Set(visibleNodes.map(node => node.id));
  const visibleLinks = knowledgeGraph.links.filter(
    link => visibleIds.has(link.source.id || link.source) && visibleIds.has(link.target.id || link.target)
  );

  // Neighbours of the selected node, used to dim unrelated nodes and links
  const getId = end => (typeof end === "object" ? end.id : end);
  const neighborIds = selectedNode
    ? new Set(
        knowledgeGraph.links.flatMap(link => {
          const s = getId(link.source);
          const t = getId(link.target);
          if (s === selectedNode.id) return [t];
          if (t === selectedNode.id) return [s];
          return [];
        })
      )
    : null;
  const isDimmed = node => neighborIds !== null && node.id !== selectedNode.id && !neighborIds.has(node.id);
  // Companies, technologies and skills always show their label; others show it when zoomed in or highlighted
  const alwaysLabelled = type => type === "Company" || type === "Technology" || type === "Skill";

  const focusNode = node => {
    setSelectedNode(node);
    graphRef.current?.centerAt(node.x, node.y, 600);
    graphRef.current?.zoom(4, 600);
  };

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-6 text-slate-100 md:px-8">
      <div className="mx-auto max-w-7xl">
        <section className="mb-6 overflow-hidden rounded-[32px] border border-white/10 bg-white/5 p-6 shadow-[0_20px_80px_rgba(15,23,42,0.7)] backdrop-blur-xl sm:p-8 lg:p-10">
          <div className="mb-6 flex items-center gap-3 text-sm uppercase tracking-[0.22em] text-cyan-300">
            <span className="h-px w-10 bg-cyan-400" />
            Knowledge Graph PoC
          </div>

          <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <h1 className="flex items-center gap-3 text-4xl font-black tracking-tight text-white sm:text-5xl">
                <span>Mariano's professional graph</span>
                <img src="/kg.png" alt="" className="h-10 w-10 shrink-0 object-contain sm:h-12 sm:w-12" />
              </h1>
              <p className="mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
                Companies, roles, projects, technologies and skills from Mariano's career, and how they connect. Click a node to see what it links to.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-cyan-400/30 bg-cyan-500/10 px-4 py-3 text-sm text-cyan-100">
              <span className="text-xl">✨</span>
              Semantic layer
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 px-4 py-3">
            <span className="mr-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Filter</span>
            {["All", ...Object.keys(nodeColors)].map(type => (
              <button
                key={type}
                type="button"
                onClick={() => { setActiveType(type); setSelectedNode(null); }}
                className={`rounded-full border px-3 py-1 text-xs transition ${activeType === type ? "border-cyan-300 bg-cyan-300 text-slate-950" : "border-slate-700 text-slate-300 hover:border-slate-400"}`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="relative bg-[#08131d]" style={{ height: graphHeight }}>
            <ForceGraph2D
              ref={graphRef}
              width={typeof window === "undefined" ? 900 : window.innerWidth > 768 ? Math.min(window.innerWidth - 64, 1200) : window.innerWidth - 32}
              height={graphHeight}
              graphData={{ nodes: visibleNodes, links: visibleLinks }}
              backgroundColor="#08131d"
              nodeLabel={node => `${node.label} (${node.type})`}
              nodeColor={node => nodeColors[node.type] || "#94a3b8"}
              nodeVal={node => node.type === "Company" ? 11 : 5}
              linkColor={link => {
                if (!selectedNode) return "rgba(148, 163, 184, 0.35)";
                const touches = getId(link.source) === selectedNode.id || getId(link.target) === selectedNode.id;
                return touches ? "rgba(148, 163, 184, 0.8)" : "rgba(148, 163, 184, 0.05)";
              }}
              linkLabel={link => link.type}
              onNodeClick={focusNode}
              nodeCanvasObject={(node, ctx, globalScale) => {
                const label = node.label;
                const fontSize = Math.max(10 / globalScale, 2.5);
                const isSelected = node === selectedNode || (selectedNode && node.id === selectedNode.id);
                ctx.globalAlpha = isDimmed(node) ? 0.15 : 1;
                ctx.font = `${fontSize}px sans-serif`;
                ctx.fillStyle = nodeColors[node.type] || "#94a3b8";
                ctx.beginPath();
                ctx.arc(node.x, node.y, node.type === "Company" ? 7 : 4.5, 0, 2 * Math.PI, false);
                ctx.fill();
                if (alwaysLabelled(node.type) || globalScale > 1.1 || isSelected || (neighborIds && neighborIds.has(node.id))) {
                  ctx.textAlign = "center";
                  ctx.textBaseline = "middle";
                  ctx.fillStyle = "#e2e8f0";
                  ctx.fillText(label, node.x, node.y + 12);
                }
                ctx.globalAlpha = 1;
              }}
            />
            <div className="pointer-events-none absolute bottom-4 left-4 text-xs text-slate-500">
              Drag nodes to rearrange · scroll to zoom · click a node for details
            </div>
          </div>
        </section>

        <div className="mt-8 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-4 text-sm text-slate-300 shadow-lg">
          <span className="font-semibold uppercase tracking-[0.16em] text-slate-500">Nodos visibles</span>
          <strong className="text-2xl leading-none text-white">{visibleNodes.length}</strong>
        </div>

        {selectedNode && (
          <aside className="mt-4 rounded-2xl border border-cyan-900 bg-slate-900 p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: nodeColors[selectedNode.type] }}>{selectedNode.type}</p>
                <h2 className="mt-1 text-xl font-semibold text-white">{selectedNode.label}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">{selectedNode.description}</p>
              </div>
              <button type="button" onClick={() => setSelectedNode(null)} className="text-sm text-slate-500 hover:text-white" aria-label="Close details">Close</button>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              {knowledgeGraph.links.filter(link => (link.source.id || link.source) === selectedNode.id || (link.target.id || link.target) === selectedNode.id).length} connected relationships
            </p>
          </aside>
        )}
      </div>
    </main>
  );
}
