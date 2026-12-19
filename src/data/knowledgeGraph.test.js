import { createGraphData, knowledgeGraph } from "./knowledgeGraph";

test("the graph includes all nodes and relationships together", () => {
  const graph = createGraphData();
  expect(graph.nodes.map(({ x, y, ...node }) => node)).toEqual(knowledgeGraph.nodes);
  expect(graph.links).toEqual(knowledgeGraph.links);
});

test("initial layout keeps ExxonMobil edges uncrossed and IBM close without pinning nodes", () => {
  const graph = createGraphData();
  const byId = new Map(graph.nodes.map(node => [node.id, node]));
  const orientation = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  const crosses = (first, second) => {
    if ([first.source, first.target].some(id => id === second.source || id === second.target)) return false;
    const [a, b, c, d] = [first.source, first.target, second.source, second.target].map(id => byId.get(id));
    return orientation(a, b, c) * orientation(a, b, d) < 0 && orientation(c, d, a) * orientation(c, d, b) < 0;
  };
  const exxonLinks = graph.links.filter(link => link.source === "exxonmobil" || link.target === "exxonmobil");
  expect(exxonLinks.some(link => graph.links.some(other => crosses(link, other)))).toBe(false);

  const ibm = byId.get("ibm");
  const otherNodes = graph.nodes.filter(node => !["ibm", "role-ibm", "zos", "jcl"].includes(node.id));
  expect(Math.min(...otherNodes.map(node => Math.hypot(node.x - ibm.x, node.y - ibm.y)))).toBeLessThan(230);
  expect(graph.nodes.every(node => Number.isFinite(node.x) && Number.isFinite(node.y) && node.fx == null && node.fy == null)).toBe(true);
});

test("Senior PM is one role connected to all four companies without duplicate links", () => {
  const roles = knowledgeGraph.nodes.filter(node => node.label === "Senior PM");
  expect(roles).toHaveLength(1);

  const links = knowledgeGraph.links.filter(link => link.source === roles[0].id);
  expect(links.map(link => link.target).sort()).toEqual(["exxonmobil", "ey", "jpmorgan", "takeda"]);
  const skills = knowledgeGraph.links.filter(link => link.target === roles[0].id).map(link => link.source);
  expect(skills.sort()).toEqual(["data-governance", "portfolio-management", "product-strategy"]);
});

test("simulation mutations do not alter the original graph or subsequent filters", () => {
  const graph = createGraphData();
  graph.nodes[0].x = 100;
  graph.links[0].source = graph.nodes[0];

  expect(knowledgeGraph.nodes[0].x).toBeUndefined();
  expect(typeof knowledgeGraph.links[0].source).toBe("string");
  expect(typeof createGraphData().links[0].source).toBe("string");
});
