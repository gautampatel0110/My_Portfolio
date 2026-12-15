/**
 * Single source of truth for every name, number, date and link on the site.
 * Facts come from PORTFOLIO_BRIEF.md §1 and the résumé. Never invent — leave
 * a TODO instead.
 */

export type Link = { label: string; href: string }

export type Metric = {
  value: number
  decimals: number
  /** Unit shown in --acc after the number, e.g. "%". */
  unit?: string
  label: string
}

export type ProjectCategory = "Data" | "ML" | "Full-stack" | "Real-time"

export type Project = {
  slug: string
  title: string
  subtitle: string
  period: string
  year: number
  context: string
  team?: string
  stack: string[]
  summary: string
  points: string[]
  repo?: string
  tags: string[]
  categories: ProjectCategory[]
  /** Shown on the generated cover until a screenshot exists. */
  keyMetric?: { value: string; label: string }
}

export type Role = {
  title: string
  company: string
  city: string
  period: string
  points: string[]
  tech?: string[]
}

export type Degree = {
  degree: string
  school: string
  period: string
  note?: string
}

export type ToolGroup = { name: string; items: string[] }

export const site = {
  name: "Gautam Patel",
  firstName: "Gautam",
  lastName: "Patel",
  role: "Software developer — MEng, University of Calgary",
  location: {
    city: "Calgary",
    region: "Alberta",
    country: "Canada",
    coordinates: "51.04° N, 114.07° W",
    timeZone: "America/Edmonton",
  },
  email: "gautampatel0110@gmail.com",
  links: {
    linkedin: "https://www.linkedin.com/in/gautam-patel-321979214",
    github: "https://github.com/gautampatel0110",
    resume: "/Gautam_Patel_Resume.pdf",
  },
  heroParagraph:
    "I build full-stack web apps, REST APIs and the data pipelines behind them, in Python, TypeScript, Java and SQL. And I test my models on data they’ve never seen.",
  description:
    "Software developer and MEng student at the University of Calgary. Full-stack web apps, REST APIs, data pipelines and ML models tested on unseen data.",
} as const

/** Home-page sections, in order. Ids are the anchors the nav and ⌘K jump to. */
export const sections = [
  { id: "work", label: "Work", index: "01", title: "Selected work" },
  { id: "experience", label: "Experience", index: "02", title: "Experience" },
  { id: "about", label: "About", index: "03", title: "About" },
  { id: "contact", label: "Contact", index: "05", title: "Contact" },
] as const

export type SectionId = (typeof sections)[number]["id"]

export const metrics: Metric[] = [
  {
    value: 45,
    decimals: 0,
    unit: "%",
    label:
      "faster API responses after I added a caching layer to Node.js services at TechnoScatter",
  },
  {
    value: 25.2,
    decimals: 1,
    unit: "%",
    label:
      "fewer risk-weighted dark nights for Calgary street lights — Lamplighter, built in 48 hours",
  },
  {
    value: 0.85,
    decimals: 2,
    label: "ROC-AUC forecasting next-day wildfire reports on unseen years — WildfireWatch",
  },
]

export const projects: Project[] = [
  {
    slug: "lamplighter",
    title: "Lamplighter",
    subtitle: "Street-light outage dispatch",
    period: "Oct 2026",
    year: 2026,
    context: "IEEE YP Industry Hackathon · University of Calgary",
    team: "Team of 5 · 48 hours",
    stack: ["Python", "Pandas", "FastAPI", "SQLite", "Streamlit", "pytest"],
    summary: "Decides which reported street lights a Calgary crew should fix first.",
    points: [
      "Cleaned 774 Calgary 311 tickets; built a FastAPI service, a Streamlit front end and an LLM dispatcher note, end to end.",
      "Tuned ranking weights with random search: 25.2% fewer risk-weighted dark nights than an oldest-first baseline on unseen weeks.",
    ],
    repo: "https://github.com/satyambhanot/lamplighter",
    tags: ["Data", "Backend", "Hackathon"],
    categories: ["Data"],
    keyMetric: { value: "25.2%", label: "fewer risk-weighted dark nights" },
  },
  {
    slug: "wildfirewatch",
    title: "WildfireWatch",
    subtitle: "Wildfire-report prediction",
    period: "Sep–Dec 2026",
    year: 2026,
    context: "ENSF 611 · University of Calgary",
    team: "Team of 5 · I owned model development",
    stack: ["Python", "pandas", "GeoPandas", "scikit-learn"],
    summary: "Forecasts next-day wildfire reports across 325,280 township-days.",
    points: [
      "Owned model development on 325,280 township-days with a gradient-boosted model.",
      "Best ROC-AUC 0.85 and average precision 0.038 vs 0.010 for a historical baseline, on untouched 2023–2025 test years.",
    ],
    tags: ["Machine learning", "Data"],
    categories: ["ML", "Data"],
    keyMetric: { value: "0.85", label: "ROC-AUC on unseen years" },
  },
  {
    slug: "solar-monitoring",
    title: "Solar Monitoring System",
    subtitle: "Live solar-plant telemetry",
    period: "2025",
    year: 2025,
    context: "Independent",
    stack: ["TypeScript", "React", "Node.js", "NATS", "MQTT"],
    summary: "Live visibility into thousands of solar-plant devices.",
    points: [
      "An MQTT/NATS data pipeline with React dashboards for generation, inverters and alarms.",
    ],
    tags: ["Real-time", "Full-stack", "IoT"],
    categories: ["Real-time", "Full-stack"],
  },
  {
    slug: "rapid-page-generator",
    title: "Rapid Page Generator",
    subtitle: "Blog and page publishing app",
    period: "2025",
    year: 2025,
    context: "Independent",
    stack: ["React", "TypeScript", "Node.js", "Express", "MongoDB", "Socket.IO"],
    summary: "A full-stack publishing app with scheduled pages.",
    points: [
      "JWT-protected admin routes, password reset, and a cron job that publishes scheduled pages every minute.",
    ],
    repo: "https://github.com/gautampatel0110/Blog-App",
    tags: ["Full-stack"],
    categories: ["Full-stack"],
  },
]

export const experience: Role[] = [
  {
    title: "Software Developer",
    company: "HKRP Innovation Pvt. Ltd.",
    city: "Ahmedabad, India",
    period: "Jan 2026 – Jul 2026",
    points: [
      "Built event-driven backend and data services in Node.js and Python that integrate and transform data from multiple systems.",
      "Wrote unit tests, took part in code reviews, and released through Docker and CI/CD.",
      "Turned requirements into functional specs in Agile sprints and documented each service so others could support it.",
    ],
    tech: ["Node.js", "Python", "Docker", "CI/CD"],
  },
  {
    title: "Web Developer",
    company: "TechnoScatter Pvt. Ltd.",
    city: "Ahmedabad, India",
    period: "Aug 2024 – Aug 2025",
    points: [
      "Cut API response times by 45%, measured before and after each change, by adding a caching layer to Node.js REST services.",
      "Built full-stack React and Node.js features and presented design decisions to stakeholders.",
    ],
    tech: ["React", "Node.js", "REST", "caching"],
  },
  {
    title: "Web Developer Intern",
    company: "BabyOrgano Pvt. Ltd.",
    city: "Ahmedabad, India",
    period: "Jan 2024 – Jul 2024",
    points: [
      "Led the migration of a legacy ERP system to a React architecture, coordinating design phases.",
      "Optimized data pipelines across distributed systems for more accurate, reliable data exchange.",
    ],
  },
  {
    title: "Intern",
    company: "Soft Coding Solution Pvt. Ltd.",
    city: "Ahmedabad, India",
    period: "Sep 2022",
    points: [
      "Reduced repeated code by 30% with reusable, version-controlled HTML, CSS and JavaScript components.",
    ],
  },
]

export const education: Degree[] = [
  {
    degree: "MEng, Electrical & Computer Engineering — Software Engineering",
    school: "University of Calgary",
    period: "Sep 2026 – May 2028 (expected)",
    note: "Coursework: ML for Software Engineering, Databases",
  },
  {
    degree: "B.Tech, Computer Engineering",
    school: "Silver Oak University, Ahmedabad",
    period: "2020 – 2024",
    note: "CGPA 8.92 / 10",
  },
]

export const toolbox: ToolGroup[] = [
  { name: "Languages", items: ["Python", "Java", "TypeScript", "JavaScript", "SQL", "C++", "Bash"] },
  {
    name: "Backend & APIs",
    items: ["Node.js", "Express", "Spring Boot", "FastAPI", "Flask", "REST", "GraphQL", "WebSockets"],
  },
  { name: "Front end", items: ["React", "Redux", "Next.js", "Streamlit"] },
  {
    name: "Data & ML",
    items: [
      "pandas",
      "NumPy",
      "scikit-learn",
      "PyTorch",
      "TensorFlow",
      "MQTT/NATS streaming",
      "Power BI",
    ],
  },
  {
    name: "Databases & DevOps",
    items: [
      "PostgreSQL",
      "MySQL",
      "SQL Server",
      "MongoDB",
      "Redis",
      "Docker",
      "CI/CD",
      "Linux",
      "Git",
    ],
  },
  {
    name: "How I work",
    items: ["Agile", "code reviews", "pytest", "performance tuning", "documentation"],
  },
  { name: "AI tools", items: ["Claude Code", "Cursor", "Codex"] },
]

/** Stack marquee in the hero's bottom band. */
export const marqueeStack: string[] = [
  "Python",
  "TypeScript",
  "Java",
  "SQL",
  "Node.js",
  "React",
  "Next.js",
  "FastAPI",
  "Spring Boot",
  "PostgreSQL",
  "MongoDB",
  "Redis",
  "Docker",
  "scikit-learn",
  "PyTorch",
  "MQTT/NATS",
]

// TODO — ask Gautam: hobbies and the "Now" list (About section, Phase 4).
export const now: string[] = []
