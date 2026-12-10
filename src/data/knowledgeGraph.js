// Career graph: companies, roles, projects, technologies and skills.
// Mariano is not a node; the graph is about the work itself.
// Facts are taken from src/data/data.js (experience bullets).

const nodes = [
  // Companies
  { id: "takeda", label: "Takeda", type: "Company", description: "Pharmaceutical company. Current role since Dec 2025." },
  { id: "ey", label: "EY", type: "Company", description: "Professional services. Product and people management, Sept 2022 to Nov 2025." },
  { id: "jpmorgan", label: "J.P. Morgan", type: "Company", description: "Financial services. Product management, July 2021 to Aug 2022." },
  { id: "exxonmobil", label: "ExxonMobil", type: "Company", description: "Energy. Product and Agile leadership, Mar 2008 to June 2021." },
  { id: "ibm", label: "IBM", type: "Company", description: "Mainframe systems and technical writing, Oct 2004 to Feb 2008." },

  // Roles
  { id: "role-takeda", label: "Senior PM · Takeda", type: "Role", description: "Senior Product Manager / Portfolio Manager, Dec 2025 to present. Leads the Knowledge Graph and Agentic AI platform, APDS 3.0 data products, reporting modernization and technology portfolio management." },
  { id: "role-ey", label: "Senior PM · EY", type: "Role", description: "Senior Product Manager / People Manager, Sept 2022 to Nov 2025. Global financial reporting and research platform." },
  { id: "role-jpmorgan", label: "Senior PM · J.P. Morgan", type: "Role", description: "Senior Product Manager / People Manager, July 2021 to Aug 2022. Global network products." },
  { id: "role-exxonmobil-pm", label: "Senior PM · ExxonMobil", type: "Role", description: "Senior Product Manager, Apr 2013 to June 2021. Portfolio of 5 products and reusable platforms." },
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
  { id: "product-strategy", label: "Product Strategy", type: "Skill", description: "Vision, roadmap, prioritization and lifecycle management." },
  { id: "portfolio-management", label: "Portfolio Management", type: "Skill", description: "Demand intake, prioritization, funding and portfolio governance." },
  { id: "data-governance", label: "Data Governance", type: "Skill", description: "Governance, metadata, quality and compliance." },
  { id: "agile", label: "Agile Leadership", type: "Skill", description: "Agile delivery, coaching and distributed teams." }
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
  { source: "license-automation", target: "azure", type: "USES" },

  // Technologies used directly at a company
  { source: "ibm", target: "zos", type: "USES" },
  { source: "ibm", target: "jcl", type: "USES" },

  // Skills applied in roles and projects
  { source: "product-strategy", target: "role-takeda", type: "USED_IN" },
  { source: "product-strategy", target: "role-ey", type: "USED_IN" },
  { source: "portfolio-management", target: "role-takeda", type: "USED_IN" },
  { source: "data-governance", target: "financial-platform", type: "USED_IN" },
  { source: "data-governance", target: "logical-build", type: "USED_IN" },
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
