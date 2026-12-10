// Career graph: companies, roles, projects, technologies and skills.
// Mariano is not a node; the graph is about the work itself.
// Facts are taken from src/data/data.js (experience bullets).
//
// `row` sets the vertical position (one unit per row). Rows are ordered so
// that every link runs between neighbours and no two edges cross.

const nodes = [
  // Companies
  { id: "takeda", label: "Takeda", type: "Company", row: 0, description: "Pharmaceutical company. Current role since Dec 2025." },
  { id: "ey", label: "EY", type: "Company", row: 1, description: "Professional services. Product and people management, Sept 2022 to Nov 2025." },
  { id: "jpmorgan", label: "J.P. Morgan", type: "Company", row: 2, description: "Financial services. Product management, July 2021 to Aug 2022." },
  { id: "exxonmobil", label: "ExxonMobil", type: "Company", row: 3.5, description: "Energy. Product and Agile leadership, Mar 2008 to June 2021." },
  { id: "ibm", label: "IBM", type: "Company", row: 5, description: "Mainframe systems and technical writing, Oct 2004 to Feb 2008." },

  // Roles
  { id: "role-takeda", label: "Senior PM · Takeda", type: "Role", row: 0, description: "Senior Product Manager / Portfolio Manager, Dec 2025 to present. Leads the Knowledge Graph and Agentic AI platform, APDS 3.0 data products, reporting modernization and technology portfolio management." },
  { id: "role-ey", label: "Senior PM · EY", type: "Role", row: 1, description: "Senior Product Manager / People Manager, Sept 2022 to Nov 2025. Global financial reporting and research platform." },
  { id: "role-jpmorgan", label: "Senior PM · J.P. Morgan", type: "Role", row: 2, description: "Senior Product Manager / People Manager, July 2021 to Aug 2022. Global network products." },
  { id: "role-exxonmobil-pm", label: "Senior PM · ExxonMobil", type: "Role", row: 3, description: "Senior Product Manager, Apr 2013 to June 2021. Portfolio of 5 products and reusable platforms." },
  { id: "role-exxonmobil-scrum", label: "Senior Scrum Master · ExxonMobil", type: "Role", row: 4, description: "Senior Scrum Master (Manager), Mar 2008 to Mar 2013. Agile/Scrum adoption and coaching." },
  { id: "role-ibm", label: "Team Lead · IBM", type: "Role", row: 5, description: "Supervisor / Team Lead / Technical Writer, Oct 2004 to Feb 2008. Mainframe systems programmers team and technical documentation." },

  // Projects
  { id: "knowledge-graph", label: "Enterprise Knowledge Graph", type: "Project", row: -0.5, description: "Enterprise platform across Manufacturing, Quality and Supply Chain." },
  { id: "apds", label: "APDS 3.0 Data Products", type: "Project", row: 0.5, description: "Modernizing a GxP-regulated plasma lifecycle platform across three manufacturing sites." },
  { id: "financial-platform", label: "Financial Reporting Platform", type: "Project", row: 1, description: "Global platform serving clients in 40+ countries." },
  { id: "logical-build", label: "Logical Build Readiness", type: "Project", row: 2, description: "Event-driven rack provisioning product. Cut preparation time by 25%." },
  { id: "license-automation", label: "License Automation Tool", type: "Project", row: 3.5, description: "Hybrid solution reducing manual license management effort by ~30%." },

  // Technologies
  { id: "graph-rag", label: "Graph RAG", type: "Technology", row: -1, description: "Graph-based retrieval for enterprise AI use cases." },
  { id: "agentic-ai", label: "Agentic AI", type: "Technology", row: 0, description: "AI agents for enterprise workflows." },
  { id: "llm", label: "LLMs", type: "Technology", row: 1, description: "Large language model powered solutions." },
  { id: "power-bi", label: "Power BI", type: "Technology", row: 2, description: "Reporting and dashboards." },
  { id: "lakeflow", label: "Lakeflow Connect", type: "Technology", row: 3, description: "Data ingestion with Change Data Capture (CDC)." },
  { id: "aem", label: "Adobe Experience Manager", type: "Technology", row: 4, description: "CMS used for the financial reporting platform." },
  { id: "atlas", label: "Atlas", type: "Technology", row: 5, description: "Taxonomy and metadata governance." },
  { id: "azure", label: "Azure", type: "Technology", row: 6, description: "Cloud platform: Azure DevOps, Azure AD." },
  { id: "zos", label: "z/OS", type: "Technology", row: 7.5, description: "Mainframe operating system administered at IBM." },
  { id: "jcl", label: "JCL", type: "Technology", row: 8.5, description: "Job Control Language for batch processing on mainframes." },

  // Skills
  { id: "portfolio-management", label: "Portfolio Management", type: "Skill", row: -0.5, description: "Demand intake, prioritization, funding and portfolio governance." },
  { id: "product-strategy", label: "Product Strategy", type: "Skill", row: 0.5, description: "Vision, roadmap, prioritization and lifecycle management." },
  { id: "data-governance", label: "Data Governance", type: "Skill", row: 1.5, description: "Governance, metadata, quality and compliance." },
  { id: "agile", label: "Agile Leadership", type: "Skill", row: 4, description: "Agile delivery, coaching and distributed teams." }
];

const links = [
  // Roles at companies
  { source: "role-takeda", target: "takeda", type: "AT_COMPANY" },
  { source: "role-ey", target: "ey", type: "AT_COMPANY" },
  { source: "role-jpmorgan", target: "jpmorgan", type: "AT_COMPANY" },
  { source: "role-exxonmobil-pm", target: "exxonmobil", type: "AT_COMPANY" },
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
  { source: "portfolio-management", target: "role-takeda", type: "USED_IN" },
  { source: "product-strategy", target: "role-takeda", type: "USED_IN" },
  { source: "product-strategy", target: "role-ey", type: "USED_IN" },
  { source: "data-governance", target: "role-ey", type: "USED_IN" },
  { source: "data-governance", target: "role-jpmorgan", type: "USED_IN" },
  { source: "agile", target: "role-exxonmobil-scrum", type: "USED_IN" }
];

export const knowledgeGraph = { nodes, links };

export const nodeColors = {
  Company: "#2563eb",
  Role: "#db2777",
  Project: "#0f766e",
  Technology: "#7c3aed",
  Skill: "#be123c"
};
