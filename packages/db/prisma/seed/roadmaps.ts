import type { RoadmapSeed, TopicPath } from "./types";

const dsa = (subject: string, topic: string): TopicPath =>
  `dsa-placement-sheet/${subject}/${topic}`;

const T = {
  arrays: dsa("arrays-and-hashing", "array-basics"),
  hashing: dsa("arrays-and-hashing", "hashing"),
  prefix: dsa("arrays-and-hashing", "prefix-sums"),
  twoPointers: dsa("two-pointers-and-sliding-window", "two-pointers"),
  window: dsa("two-pointers-and-sliding-window", "sliding-window"),
  stack: dsa("stacks", "stack"),
  binarySearch: dsa("binary-search", "binary-search-patterns"),
  linkedList: dsa("linked-lists", "linked-list-techniques"),
  trees: dsa("trees-and-heaps", "binary-trees"),
  bst: dsa("trees-and-heaps", "binary-search-trees"),
  heaps: dsa("trees-and-heaps", "heaps"),
  graphs: dsa("graphs", "graph-traversal"),
  topo: dsa("graphs", "topological-sort"),
  shortest: dsa("graphs", "shortest-paths"),
  backtracking: dsa("backtracking", "backtracking-patterns"),
  dp1: dsa("dynamic-programming", "one-dimensional-dp"),
  dp2: dsa("dynamic-programming", "two-dimensional-dp"),
} as const;

// x/y are layout coordinates in px (stored as numeric strings in RoadmapNode).
// Rows are 140px apart and columns 240px apart.
const at = (col: number, row: number) => ({ x: col * 240, y: row * 140 });

const dsaRoadmap: RoadmapSeed = {
  slug: "dsa-roadmap",
  title: "DSA Roadmap",
  description:
    "A suggested order for the DSA Placement Sheet. An arrow means the first topic is a prerequisite for the second.",
  nodes: [
    { topic: T.arrays, ...at(2, 0) },
    { topic: T.hashing, ...at(1, 1) },
    { topic: T.twoPointers, ...at(2, 1) },
    { topic: T.prefix, ...at(3, 1) },
    { topic: T.stack, ...at(0, 2) },
    { topic: T.window, ...at(2, 2) },
    { topic: T.binarySearch, ...at(3, 2) },
    { topic: T.linkedList, ...at(0, 3) },
    { topic: T.trees, ...at(1, 4) },
    { topic: T.bst, ...at(0, 5) },
    { topic: T.heaps, ...at(1, 5) },
    { topic: T.backtracking, ...at(2, 5) },
    { topic: T.graphs, ...at(3, 5) },
    { topic: T.dp1, ...at(2, 6) },
    { topic: T.topo, ...at(3, 6) },
    { topic: T.shortest, ...at(4, 6) },
    { topic: T.dp2, ...at(2, 7) },
  ],
  edges: [
    [T.arrays, T.hashing],
    [T.arrays, T.twoPointers],
    [T.arrays, T.prefix],
    [T.hashing, T.stack],
    [T.twoPointers, T.window],
    [T.twoPointers, T.binarySearch],
    [T.stack, T.linkedList],
    [T.linkedList, T.trees],
    [T.trees, T.bst],
    [T.trees, T.heaps],
    [T.trees, T.backtracking],
    [T.trees, T.graphs],
    [T.backtracking, T.dp1],
    [T.graphs, T.topo],
    [T.graphs, T.shortest],
    [T.heaps, T.shortest],
    [T.dp1, T.dp2],
  ],
};

const web = (subject: string, topic: string): TopicPath =>
  `web-development/${subject}/${topic}`;

const W = {
  internet: web("web-fundamentals", "how-the-internet-works"),
  http: web("web-fundamentals", "http-basics"),
  git: web("web-fundamentals", "git-and-github"),
  html: web("html-and-css", "html-basics"),
  css: web("html-and-css", "css-basics"),
  layout: web("html-and-css", "flexbox-and-grid"),
  responsive: web("html-and-css", "responsive-design"),
  js: web("javascript", "javascript-basics"),
  dom: web("javascript", "dom-and-events"),
  async: web("javascript", "async-javascript"),
  ts: web("javascript", "typescript"),
  react: web("frontend-frameworks", "react-fundamentals"),
  hooks: web("frontend-frameworks", "react-hooks"),
  node: web("backend", "nodejs-basics"),
  rest: web("backend", "rest-apis-with-express"),
  sql: web("backend", "sql-databases"),
  auth: web("backend", "authentication"),
  deploy: web("backend", "deployment"),
} as const;

// Our own ordering of the Web Development sheet. For the full community
// roadmaps we link to roadmap.sh (from the first topic) rather than copy them.
const frontendRoadmap: RoadmapSeed = {
  slug: "frontend-roadmap",
  title: "Frontend Developer Roadmap",
  description:
    "From how the web works to shipping a React app, using the Web Development sheet. An arrow means the first topic is a prerequisite for the second.",
  nodes: [
    { topic: W.internet, ...at(1, 0) },
    { topic: W.http, ...at(0, 1) },
    { topic: W.git, ...at(2, 1) },
    { topic: W.html, ...at(1, 2) },
    { topic: W.css, ...at(0, 3) },
    { topic: W.js, ...at(2, 3) },
    { topic: W.layout, ...at(0, 4) },
    { topic: W.dom, ...at(2, 4) },
    { topic: W.ts, ...at(3, 4) },
    { topic: W.responsive, ...at(0, 5) },
    { topic: W.async, ...at(2, 5) },
    { topic: W.react, ...at(1, 6) },
    { topic: W.hooks, ...at(1, 7) },
    { topic: W.deploy, ...at(1, 8) },
  ],
  edges: [
    [W.internet, W.http],
    [W.internet, W.git],
    [W.http, W.html],
    [W.html, W.css],
    [W.html, W.js],
    [W.css, W.layout],
    [W.layout, W.responsive],
    [W.js, W.dom],
    [W.js, W.ts],
    [W.dom, W.async],
    [W.responsive, W.react],
    [W.async, W.react],
    [W.react, W.hooks],
    [W.hooks, W.deploy],
    [W.git, W.deploy],
  ],
};

const backendRoadmap: RoadmapSeed = {
  slug: "backend-roadmap",
  title: "Backend Developer Roadmap",
  description:
    "From HTTP to a deployed API with a database and sign-in, using the Web Development sheet. An arrow means the first topic is a prerequisite for the second.",
  nodes: [
    { topic: W.internet, ...at(1, 0) },
    { topic: W.http, ...at(0, 1) },
    { topic: W.git, ...at(2, 1) },
    { topic: W.js, ...at(1, 2) },
    { topic: W.async, ...at(1, 3) },
    { topic: W.ts, ...at(2, 3) },
    { topic: W.node, ...at(1, 4) },
    { topic: W.rest, ...at(0, 5) },
    { topic: W.sql, ...at(2, 5) },
    { topic: W.auth, ...at(1, 6) },
    { topic: W.deploy, ...at(1, 7) },
  ],
  edges: [
    [W.internet, W.http],
    [W.internet, W.git],
    [W.internet, W.js],
    [W.js, W.async],
    [W.js, W.ts],
    [W.async, W.node],
    [W.node, W.rest],
    [W.http, W.rest],
    [W.node, W.sql],
    [W.rest, W.auth],
    [W.sql, W.auth],
    [W.auth, W.deploy],
    [W.git, W.deploy],
  ],
};

const cyber = (subject: string, topic: string): TopicPath =>
  `cybersecurity/${subject}/${topic}`;

const C = {
  networking: cyber("security-foundations", "networking-for-security"),
  linux: cyber("security-foundations", "linux-command-line"),
  principles: cyber("security-foundations", "security-principles"),
  encryption: cyber("cryptography", "encryption-basics"),
  hashing: cyber("cryptography", "password-hashing"),
  owasp: cyber("web-security", "owasp-top-10"),
  xss: cyber("web-security", "cross-site-scripting"),
  sqli: cyber("web-security", "sql-injection"),
  wireshark: cyber("network-security", "wireshark"),
  nmap: cyber("network-security", "nmap"),
  firewalls: cyber("network-security", "firewalls-and-vpns"),
  hacking: cyber("offensive-security", "ethical-hacking-basics"),
  ctf: cyber("offensive-security", "capture-the-flag"),
  soc: cyber("defensive-security", "security-operations"),
  incident: cyber("defensive-security", "incident-response"),
} as const;

const cybersecurityRoadmap: RoadmapSeed = {
  slug: "cybersecurity-roadmap",
  title: "Cybersecurity Roadmap",
  description:
    "Foundations first, then the attack side and the defence side, using the Cybersecurity sheet. An arrow means the first topic is a prerequisite for the second.",
  nodes: [
    { topic: C.networking, ...at(0, 0) },
    { topic: C.linux, ...at(2, 0) },
    { topic: C.wireshark, ...at(0, 1) },
    { topic: C.principles, ...at(1, 1) },
    { topic: C.nmap, ...at(0, 2) },
    { topic: C.encryption, ...at(1, 2) },
    { topic: C.owasp, ...at(2, 2) },
    { topic: C.firewalls, ...at(0, 3) },
    { topic: C.hashing, ...at(1, 3) },
    { topic: C.xss, ...at(2, 3) },
    { topic: C.sqli, ...at(3, 3) },
    { topic: C.soc, ...at(0, 4) },
    { topic: C.hacking, ...at(2, 4) },
    { topic: C.incident, ...at(0, 5) },
    { topic: C.ctf, ...at(2, 5) },
  ],
  edges: [
    [C.networking, C.wireshark],
    [C.networking, C.principles],
    [C.linux, C.principles],
    [C.wireshark, C.nmap],
    [C.linux, C.nmap],
    [C.principles, C.encryption],
    [C.principles, C.owasp],
    [C.nmap, C.firewalls],
    [C.encryption, C.hashing],
    [C.owasp, C.xss],
    [C.owasp, C.sqli],
    [C.firewalls, C.soc],
    [C.nmap, C.hacking],
    [C.hashing, C.hacking],
    [C.xss, C.hacking],
    [C.sqli, C.hacking],
    [C.soc, C.incident],
    [C.hacking, C.ctf],
  ],
};

export const roadmaps: RoadmapSeed[] = [
  dsaRoadmap,
  frontendRoadmap,
  backendRoadmap,
  cybersecurityRoadmap,
];
