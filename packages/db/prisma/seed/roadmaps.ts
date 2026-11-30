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

export const roadmaps: RoadmapSeed[] = [dsaRoadmap];
