// Career graph: companies, roles, projects, technologies and skills.
// Mariano is not a node; the graph is about the work itself.
// Facts are taken from src/data/data.js (experience bullets).

const nodes = [
  // Companies
  { id: "takeda", label: "Takeda", type: "Company", description: "Pharmaceutical company. Senior Product Manager / Portfolio Manager since Dec 2025, leading the Knowledge Graph and Agentic AI platform, APDS 3.0 data products, reporting modernization and technology portfolio management. Skills include portfolio management and product strategy." },
  { id: "ey", label: "EY", type: "Company", description: "Professional services. Senior Product Manager / People Manager from Sept 2022 to Nov 2025, working on a global financial reporting and research platform. Skills include product strategy and data governance." },
  { id: "jpmorgan", label: "J.P. Morgan", type: "Company", description: "Financial services. Senior Product Manager / People Manager from July 2021 to Aug 2022, working on global network products and data governance." },
  { id: "exxonmobil", label: "ExxonMobil", type: "Company", description: "Energy. Senior Product Manager from Apr 2013 to June 2021, managing a portfolio of 5 products and reusable platforms. Senior Scrum Master from Mar 2008 to Mar 2013." },
  { id: "ibm", label: "IBM", type: "Company", description: "Mainframe systems and technical writing, Oct 2004 to Feb 2008." },

  // Roles
  { id: "role-senior-pm", label: "Senior PM", type: "Role", description: "Senior Product Manager at Takeda, EY, J.P. Morgan and ExxonMobil. Select a company for specific details." },
  { id: "role-exxonmobil-scrum", label: "Senior Scrum Master · ExxonMobil", type: "Role", description: "Senior Scrum Master (Manager), Mar 2008 to Mar 2013. Agile/Scrum adoption and coaching." },
  { id: "role-ibm", label: "Team Lead · IBM", type: "Role", description: "Supervisor / Team Lead / Technical Writer, Oct 2004 to Feb 2008. Mainframe systems programmers team and technical documentation." },

  // Projects
  { id: "knowledge-graph", label: "Enterprise Knowledge Graph", type: "Project", description: "Enterprise platform across Manufacturing, Quality and Supply Chain." },
  { id: "apds", label: "APDS 3.0 Data Products", type: "Project", description: "Modernizing a GxP-regulated plasma lifecycle platform across three manufacturing sites." },
  { id: "financial-platform", label: "Financial Reporting Platform", type: "Project", description: "Global platform serving clients in 40+ countries." },
  { id: "logical-build", label: "Logical Build Readiness", type: "Project", description: "Event-driven rack provisioning product. Cut preparation time by 25%." },
  { id: "license-automation", label: "License Automation Tool", type: "Project", description: "Hybrid solution reducing manual license management effort by ~30%." },

  // Technologies
  { id: "graph-rag", label: "Graph RAG", type: "Technology", description: "Graph-based retrieval for enterprise AI use cases." },
  { id: "agentic-ai", label: "Agentic AI", type: "Technology", description: "AI agents for enterprise workflows." },
  { id: "llm", label: "LLMs", type: "Technology", description: "Large language model powered solutions." },
  { id: "power-bi", label: "Power BI", type: "Technology", description: "Reporting and dashboards." },
  { id: "lakeflow", label: "Lakeflow Connect", type: "Technology", description: "Data ingestion with Change Data Capture (CDC)." },
  { id: "aem", label: "Adobe Experience Manager", type: "Technology", description: "CMS used for the financial reporting platform." },
  { id: "atlas", label: "Atlas", type: "Technology", description: "Taxonomy and metadata governance." },
  { id: "azure", label: "Azure", type: "Technology", description: "Cloud platform: Azure DevOps, Azure AD." },
  { id: "zos", label: "z/OS", type: "Technology", description: "Mainframe operating system administered at IBM." },
  { id: "jcl", label: "JCL", type: "Technology", description: "Job Control Language for batch processing on mainframes." },

  // Skills
  { id: "portfolio-management", label: "Portfolio Management", type: "Skill", description: "Demand intake, prioritization, funding and portfolio governance." },
  { id: "product-strategy", label: "Product Strategy", type: "Skill", description: "Vision, roadmap, prioritization and lifecycle management." },
  { id: "data-governance", label: "Data Governance", type: "Skill", description: "Governance, metadata, quality and compliance." },
  { id: "agile", label: "Agile Leadership", type: "Skill", description: "Agile delivery, coaching and distributed teams." }
];

const links = [
  // Roles at companies
  { source: "role-senior-pm", target: "takeda", type: "AT_COMPANY" },
  { source: "role-senior-pm", target: "ey", type: "AT_COMPANY" },
  { source: "role-senior-pm", target: "jpmorgan", type: "AT_COMPANY" },
  { source: "role-senior-pm", target: "exxonmobil", type: "AT_COMPANY" },
  { source: "role-exxonmobil-scrum", target: "exxonmobil", type: "AT_COMPANY" },
  { source: "role-ibm", target: "ibm", type: "AT_COMPANY" },

  // Projects delivered at companies
  { source: "knowledge-graph", target: "takeda", type: "DELIVERED_AT" },
  { source: "apds", target: "takeda", type: "DELIVERED_AT" },
  { source: "financial-platform", target: "ey", type: "DELIVERED_AT" },
  { source: "logical-build", target: "jpmorgan", type: "DELIVERED_AT" },
  { source: "license-automation", target: "exxonmobil", type: "DELIVERED_AT" },

  // Technologies used in projects
  { source: "knowledge-graph", target: "graph-rag", type: "USES" },
  { source: "knowledge-graph", target: "agentic-ai", type: "USES" },
  { source: "knowledge-graph", target: "llm", type: "USES" },
  { source: "apds", target: "power-bi", type: "USES" },
  { source: "apds", target: "lakeflow", type: "USES" },
  { source: "financial-platform", target: "aem", type: "USES" },
  { source: "financial-platform", target: "atlas", type: "USES" },
  { source: "financial-platform", target: "azure", type: "USES" },

  // Technologies used directly at a company
  { source: "ibm", target: "zos", type: "USES" },
  { source: "ibm", target: "jcl", type: "USES" },

  // Skills applied in roles
  { source: "portfolio-management", target: "role-senior-pm", type: "USED_IN" },
  { source: "product-strategy", target: "role-senior-pm", type: "USED_IN" },
  { source: "data-governance", target: "role-senior-pm", type: "USED_IN" },
  { source: "agile", target: "role-exxonmobil-scrum", type: "USED_IN" }
];

export const knowledgeGraph = { nodes, links };

export function createGraphData() {
  const graph = {
    nodes: nodes.map(node => ({ ...node })),
    links: links.map(link => ({ ...link }))
  };
  const byId = new Map(graph.nodes.map(node => [node.id, node]));
  const neighbors = new Map(graph.nodes.map(node => [node.id, []]));
  graph.links.forEach(({ source, target }) => {
    neighbors.get(source).push(target);
    neighbors.get(target).push(source);
  });

  // Seed each connected component as a radial tree without pinning its nodes.
  const visited = new Set();
  const roots = [...graph.nodes].sort((a, b) => neighbors.get(b.id).length - neighbors.get(a.id).length);
  let component = 0;
  roots.forEach(root => {
    if (visited.has(root.id)) return;
    const buildTree = id => {
      visited.add(id);
      const children = [];
      neighbors.get(id).forEach(neighbor => {
        if (!visited.has(neighbor)) children.push(buildTree(neighbor));
      });
      return { id, children, weight: Math.max(1, children.reduce((sum, child) => sum + child.weight, 0)) };
    };
    const tree = buildTree(root.id);
    const angle = Math.PI / 2 + (component - 1) * Math.PI * (3 - Math.sqrt(5));
    root.x = component === 0 ? 0 : 350 * Math.cos(angle);
    root.y = component === 0 ? 0 : 350 * Math.sin(angle);

    const place = (branch, start, end) => {
      let cursor = start;
      branch.children.forEach(child => {
        const next = cursor + (end - start) * child.weight / branch.weight;
        const direction = (cursor + next) / 2;
        const parent = byId.get(branch.id);
        const node = byId.get(child.id);
        node.x = parent.x + 115 * Math.cos(direction);
        node.y = parent.y + 115 * Math.sin(direction);
        place(child, cursor, next);
        cursor = next;
      });
    };
    place(tree, -Math.PI, Math.PI);
    component += 1;
  });
  return graph;
}

export const nodeColors = {
  Company: "#38bdf8",
  Role: "#fbbf24",
  Project: "#2dd4bf",
  Technology: "#a78bfa",
  Skill: "#fb7185"
};
