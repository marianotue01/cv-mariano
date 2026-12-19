import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ForceGraph2D from "react-force-graph-2d";
import { createGraphData, knowledgeGraph, nodeColors } from "../data/knowledgeGraph";
import BackButton from "../components/BackButton";

const getGraphHeight = () => typeof window === "undefined"
  ? 500
  : Math.max(300, Math.min(500, Math.round(window.innerHeight * (window.innerWidth < 640 ? 0.5 : 0.58))));
const getId = end => (typeof end === "object" ? end.id : end);
const domains = [
  { type: "Company", title: "Companies" },
  { type: "Role", title: "Roles" },
  { type: "Project", title: "Projects" },
  { type: "Technology", title: "Technologies" },
  { type: "Skill", title: "Skills" }
];

function CareerGraph() {
  const graphRef = useRef();
  const containerRef = useRef();
  const detailsRef = useRef();
  const fitPending = useRef(true);
  const fitInProgress = useRef(false);
  const labelZoom = useRef(Infinity);
  const labelBounds = useRef([]);
  const labelQueue = useRef([]);
  const [graphHeight, setGraphHeight] = useState(getGraphHeight);
  const [graphWidth, setGraphWidth] = useState(0);
  const [selectedNode, setSelectedNode] = useState(null);
  const [hoveredNode, setHoveredNode] = useState(null);
  const graphData = useMemo(() => createGraphData(), []);

  const fitGraph = () => {
    if (!graphRef.current) return;
    fitInProgress.current = true;
    graphRef.current.zoomToFit(500, 36);
  };

  useEffect(() => {
    const observer = new ResizeObserver(entries => setGraphWidth(entries[0].contentRect.width));
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateHeight = () => setGraphHeight(getGraphHeight());
    window.addEventListener("resize", updateHeight);
    return () => window.removeEventListener("resize", updateHeight);
  }, []);

  const revealDetails = useCallback(() => {
    if (!detailsRef.current) return;
    const bounds = detailsRef.current.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
      detailsRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, []);

  useEffect(() => {
    if (selectedNode) revealDetails();
  }, [selectedNode, revealDetails]);

  useEffect(() => {
    if (!graphWidth || !graphRef.current) return;
    graphRef.current.d3Force("charge").strength(-200);
    graphRef.current.d3Force("link").distance(115);
    // Keep disconnected components close without creating artificial links.
    graphRef.current.d3Force("cluster", alpha => {
      graphData.nodes.forEach(node => {
        node.vx -= node.x * alpha * 0.04;
        node.vy -= node.y * alpha * 0.04;
      });
    });
    graphRef.current.d3ReheatSimulation();
    const timer = setTimeout(() => {
      if (fitPending.current) fitGraph();
    }, 300);
    return () => clearTimeout(timer);
  }, [graphData, graphWidth]);

  const neighborIds = selectedNode
    ? new Set(knowledgeGraph.links.flatMap(link => {
        const source = getId(link.source);
        const target = getId(link.target);
        if (source === selectedNode.id) return [target];
        if (target === selectedNode.id) return [source];
        return [];
      }))
    : null;
  const isDimmed = node => neighborIds && node.id !== selectedNode.id && !neighborIds.has(node.id);
  const connectedNodes = selectedNode ? graphData.nodes.filter(node => neighborIds.has(node.id)) : [];

  const focusNode = node => {
    fitPending.current = false;
    fitInProgress.current = false;
    if (selectedNode?.id === node.id) revealDetails();
    setSelectedNode(node);
    if (graphRef.current && Number.isFinite(node.x) && Number.isFinite(node.y)) {
      const currentZoom = graphRef.current.zoom();
      if (!Number.isFinite(labelZoom.current)) labelZoom.current = currentZoom * 1.3;
      graphRef.current?.centerAt(node.x, node.y, 500);
      graphRef.current?.zoom(Math.max(currentZoom, Math.min(currentZoom * 1.35, 2.5), labelZoom.current * 1.5), 500);
    }
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-4">
        <div>
          <h2 className="text-xl font-bold text-white">Career connections</h2>
          <p className="mt-1 text-sm text-slate-400">Select a node to zoom in and reveal more names.</p>
        </div>
        <p className="text-xs text-slate-400">{graphData.nodes.length} connected nodes</p>
      </div>

      <div ref={containerRef} className="relative overflow-hidden bg-[#08131d]" style={{ height: graphHeight }}>
        {graphWidth > 0 && <ForceGraph2D
          ref={graphRef}
          width={graphWidth}
          height={graphHeight}
          graphData={graphData}
          backgroundColor="#08131d"
          nodeLabel={node => graphRef.current?.zoom() >= labelZoom.current ? `${node.label} (${node.type})` : ""}
          warmupTicks={0}
          cooldownTicks={180}
          onRenderFramePre={() => {
            labelBounds.current = [];
            labelQueue.current = [];
          }}
          onRenderFramePost={(ctx, scale) => {
            if (scale >= labelZoom.current) {
              labelQueue.current.forEach(({ node, labelX, labelY, below, step }) => {
                if (Math.abs(labelY - below) > step || Math.abs(labelX - node.x) > step) {
                  ctx.strokeStyle = "rgba(148, 163, 184, 0.5)";
                  ctx.lineWidth = 1 / scale;
                  ctx.beginPath();
                  ctx.moveTo(node.x, node.y);
                  ctx.lineTo(labelX, labelY);
                  ctx.stroke();
                }
              });
            }
            ctx.font = `${12 / scale}px sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            labelQueue.current.forEach(({ node, labelX, labelY, bounds }) => {
              ctx.fillStyle = "rgba(8, 19, 29, 0.92)";
              ctx.fillRect(bounds.left, bounds.top, bounds.right - bounds.left, bounds.bottom - bounds.top);
              ctx.fillStyle = "#e2e8f0";
              ctx.fillText(node.label, labelX, labelY);
            });
          }}
          onEngineStop={() => {
            if (fitPending.current) {
              fitPending.current = false;
              fitGraph();
            }
          }}
          onZoomEnd={({ k }) => {
            if (fitInProgress.current) {
              labelZoom.current = k * 1.3;
              fitInProgress.current = false;
            }
          }}
          linkColor={link => {
            if (!selectedNode) return "rgba(148, 163, 184, 0.4)";
            const touches = getId(link.source) === selectedNode.id || getId(link.target) === selectedNode.id;
            return touches ? "rgba(103, 232, 249, 0.9)" : "rgba(148, 163, 184, 0.1)";
          }}
          linkWidth={link => selectedNode && (getId(link.source) === selectedNode.id || getId(link.target) === selectedNode.id) ? 2 : 1}
          linkLabel={link => graphRef.current?.zoom() >= labelZoom.current ? link.type : ""}
          onNodeClick={node => focusNode(node)}
          onNodeHover={setHoveredNode}
          onBackgroundClick={() => setSelectedNode(null)}
          onNodeDragEnd={node => {
            delete node.fx;
            delete node.fy;
          }}
          nodePointerAreaPaint={(node, color, ctx, scale) => {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(node.x, node.y, 10 / scale, 0, 2 * Math.PI);
            ctx.fill();
          }}
          nodeCanvasObject={(node, ctx, scale) => {
            const radius = (node.type === "Company" ? 9 : 7) / scale;
            const isSelected = selectedNode?.id === node.id;
            const isHovered = hoveredNode?.id === node.id;
            ctx.globalAlpha = isDimmed(node) ? 0.35 : 1;
            ctx.fillStyle = nodeColors[node.type] || "#94a3b8";
            ctx.beginPath();
            ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI);
            ctx.fill();
            if (isSelected || isHovered) {
              ctx.strokeStyle = "#e2e8f0";
              ctx.lineWidth = 2 / scale;
              ctx.stroke();
            }
            ctx.globalAlpha = 1;

            if (!graphRef.current || (node.type !== "Company" && scale < labelZoom.current)) return;
            ctx.font = `${12 / scale}px sans-serif`;
            const halfWidth = ctx.measureText(node.label).width / 2 + 4 / scale;
            const topLeft = graphRef.current.screen2GraphCoords(4, 4);
            const bottomRight = graphRef.current.screen2GraphCoords(graphWidth - 4, graphHeight - 4);
            if (node.x < topLeft.x || node.x > bottomRight.x || node.y < topLeft.y || node.y > bottomRight.y) return;
            const clampX = x => Math.max(topLeft.x + halfWidth, Math.min(x, bottomRight.x - halfWidth));
            const centerX = clampX(node.x);
            const leftX = clampX(node.x - radius - halfWidth - 4 / scale);
            const rightX = clampX(node.x + radius + halfWidth + 4 / scale);
            const halfHeight = 9 / scale;
            const step = 18 / scale;
            const below = node.y + radius + halfHeight;
            const above = node.y - radius - halfHeight;
            const positions = [
              [centerX, below], [centerX, above], [rightX, node.y], [leftX, node.y],
              [rightX, below], [leftX, below], [rightX, above], [leftX, above]
            ];
            for (let i = 1; i <= Math.ceil(graphHeight / 18); i += 1) {
              [centerX, rightX, leftX].forEach(x => {
                positions.push([x, below + i * step], [x, above - i * step]);
              });
            }
            const getBounds = (x, y) => ({
              left: x - halfWidth,
              right: x + halfWidth,
              top: y - halfHeight,
              bottom: y + halfHeight
            });
            const position = positions.find(([x, y]) => {
              const bounds = getBounds(x, y);
              return bounds.top >= topLeft.y && bounds.bottom <= bottomRight.y &&
                !labelBounds.current.some(box =>
                  bounds.left < box.right && bounds.right > box.left && bounds.top < box.bottom && bounds.bottom > box.top
                ) && !graphData.nodes.some(other => {
                  if (!Number.isFinite(other.x) || !Number.isFinite(other.y)) return false;
                  if (scale < labelZoom.current && other.type !== "Company") return false;
                  const nodeRadius = (other.type === "Company" ? 9 : 7) / scale;
                  return bounds.left < other.x + nodeRadius && bounds.right > other.x - nodeRadius &&
                    bounds.top < other.y + nodeRadius && bounds.bottom > other.y - nodeRadius;
                });
            }) ?? [centerX, Math.max(topLeft.y + halfHeight, Math.min(below, bottomRight.y - halfHeight))];
            const [labelX, labelY] = position;
            const bounds = getBounds(labelX, labelY);
            labelBounds.current.push(bounds);
            labelQueue.current.push({ node, labelX, labelY, bounds, below, step });
          }}
        />}
        <button type="button" onClick={() => { fitPending.current = false; setSelectedNode(null); fitGraph(); }} className="absolute right-4 top-4 rounded-lg border border-slate-600 bg-slate-900/90 px-3 py-2 text-xs text-slate-200 hover:border-cyan-400" aria-label="Fit graph">
          Fit graph
        </button>
        <div className="pointer-events-none absolute bottom-4 left-4 rounded-lg bg-slate-950/80 px-3 py-2 text-xs text-slate-400">
          Drag nodes · zoom in for names · zoom out for overview
        </div>
      </div>

      {selectedNode && (
        <aside ref={detailsRef} className="border-t border-slate-800 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: nodeColors[selectedNode.type] }}>{selectedNode.type}</p>
              <h3 className="mt-1 text-xl font-semibold text-white">{selectedNode.label}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">{selectedNode.description}</p>
            </div>
            <button type="button" onClick={() => setSelectedNode(null)} className="text-sm text-slate-500 hover:text-white" aria-label="Close details">Close</button>
          </div>
          <p className="mt-4 text-xs text-slate-500">{connectedNodes.length} visible {connectedNodes.length === 1 ? "connection" : "connections"}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {connectedNodes.map(node => (
              <button key={node.id} type="button" onClick={() => focusNode(node)} className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300 hover:border-cyan-400 hover:text-white">
                {node.label}
              </button>
            ))}
          </div>
        </aside>
      )}

      <details className="border-t border-slate-800 px-5 py-4">
        <summary className="cursor-pointer text-sm font-semibold text-slate-200">Browse nodes</summary>
        <div className="mt-4 flex flex-wrap gap-2">
          {graphData.nodes.map(node => (
            <button key={node.id} type="button" onClick={() => focusNode(node)} className="rounded-full border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-cyan-400">
              <span aria-hidden="true" className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ backgroundColor: nodeColors[node.type] }} />
              {node.label}
            </button>
          ))}
        </div>
      </details>
    </section>
  );
}

export default function KnowledgeGraph() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="mb-6 overflow-hidden rounded-[32px] border border-white/10 bg-white/5 p-6 shadow-[0_20px_80px_rgba(15,23,42,0.7)] backdrop-blur-xl sm:p-8 lg:p-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-sm uppercase tracking-[0.22em] text-cyan-300">
              <span className="h-px w-10 bg-cyan-400" />
              Knowledge Graph PoC
            </div>
            <BackButton />
          </div>
          <h1 className="flex items-center gap-3 text-4xl font-black tracking-tight text-white sm:text-5xl">
            <span>Mariano's professional graph</span>
            <img src="/kg.png" alt="" className="h-10 w-10 shrink-0 object-contain sm:h-12 sm:w-12" />
          </h1>
          <p className="mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
            Explore Mariano's career in one connected graph. Connections and company names stay visible; zoom in to reveal other names.
          </p>
          <div aria-label="Node types" className="mt-6 flex flex-wrap gap-2">
            {domains.map(domain => (
              <span key={domain.type} className="rounded-full border border-slate-700 bg-slate-900/70 px-4 py-2 text-sm text-slate-200">
                <span aria-hidden="true" className="mr-2 inline-block h-2 w-2 rounded-full" style={{ backgroundColor: nodeColors[domain.type] }} />
                {domain.title}
              </span>
            ))}
          </div>
        </section>

        <CareerGraph />
      </div>
    </main>
  );
}
