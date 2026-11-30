import type { ProblemSeed, ResourceSeed, SheetSeed } from "./types";

type Level = "EASY" | "MEDIUM" | "HARD";

/** LeetCode problem; the slug matches the LeetCode URL slug. */
function lc(slug: string, title: string, difficulty: Level): ProblemSeed {
  return {
    slug,
    title,
    difficulty,
    link: `https://leetcode.com/problems/${slug}/`,
  };
}

function res(title: string, link: string, description: string): ResourceSeed {
  return { title, link, description };
}

const OSTEP = "https://pages.cs.wisc.edu/~remzi/OSTEP";

const dsaSheet: SheetSeed = {
  slug: "dsa-placement-sheet",
  title: "DSA Placement Sheet",
  description:
    "Core data structures and algorithms for coding interviews, ordered from fundamentals to dynamic programming.",
  subjects: [
    {
      slug: "arrays-and-hashing",
      title: "Arrays & Hashing",
      description: "Array traversal, hash maps and prefix sums.",
      topics: [
        {
          slug: "array-basics",
          title: "Array Basics",
          description: "Single-pass scans, running state and in-place updates.",
          problems: [
            lc("two-sum", "Two Sum", "EASY"),
            lc(
              "best-time-to-buy-and-sell-stock",
              "Best Time to Buy and Sell Stock",
              "EASY",
            ),
            lc(
              "product-of-array-except-self",
              "Product of Array Except Self",
              "MEDIUM",
            ),
            lc("maximum-subarray", "Maximum Subarray", "MEDIUM"),
          ],
          resources: [
            res(
              "Array (data structure)",
              "https://en.wikipedia.org/wiki/Array_(data_structure)",
              "Memory layout and complexity of array operations.",
            ),
            res(
              "Maximum subarray problem",
              "https://en.wikipedia.org/wiki/Maximum_subarray_problem",
              "Kadane's algorithm explained.",
            ),
          ],
        },
        {
          slug: "hashing",
          title: "Hashing",
          description:
            "Hash maps and sets for constant-time lookups and counting.",
          problems: [
            lc("contains-duplicate", "Contains Duplicate", "EASY"),
            lc("valid-anagram", "Valid Anagram", "EASY"),
            lc("group-anagrams", "Group Anagrams", "MEDIUM"),
            lc("top-k-frequent-elements", "Top K Frequent Elements", "MEDIUM"),
            lc(
              "longest-consecutive-sequence",
              "Longest Consecutive Sequence",
              "MEDIUM",
            ),
          ],
          resources: [
            res(
              "Hash table",
              "https://en.wikipedia.org/wiki/Hash_table",
              "Hash functions, collision resolution and load factor.",
            ),
          ],
        },
        {
          slug: "prefix-sums",
          title: "Prefix Sums",
          description: "Precomputed cumulative sums for fast range queries.",
          problems: [
            lc(
              "range-sum-query-immutable",
              "Range Sum Query - Immutable",
              "EASY",
            ),
            lc("subarray-sum-equals-k", "Subarray Sum Equals K", "MEDIUM"),
          ],
          resources: [
            res(
              "Prefix sum",
              "https://en.wikipedia.org/wiki/Prefix_sum",
              "Definition and applications of prefix sums.",
            ),
          ],
        },
      ],
    },
    {
      slug: "two-pointers-and-sliding-window",
      title: "Two Pointers & Sliding Window",
      description:
        "Linear-time techniques over sorted arrays and contiguous ranges.",
      topics: [
        {
          slug: "two-pointers",
          title: "Two Pointers",
          description:
            "Move two indices towards each other or in the same direction.",
          problems: [
            lc("valid-palindrome", "Valid Palindrome", "EASY"),
            lc(
              "two-sum-ii-input-array-is-sorted",
              "Two Sum II - Input Array Is Sorted",
              "MEDIUM",
            ),
            lc("3sum", "3Sum", "MEDIUM"),
            lc(
              "container-with-most-water",
              "Container With Most Water",
              "MEDIUM",
            ),
            lc("trapping-rain-water", "Trapping Rain Water", "HARD"),
          ],
        },
        {
          slug: "sliding-window",
          title: "Sliding Window",
          description:
            "Maintain a window of elements that expands and shrinks.",
          problems: [
            lc(
              "longest-substring-without-repeating-characters",
              "Longest Substring Without Repeating Characters",
              "MEDIUM",
            ),
            lc(
              "longest-repeating-character-replacement",
              "Longest Repeating Character Replacement",
              "MEDIUM",
            ),
            lc("permutation-in-string", "Permutation in String", "MEDIUM"),
            lc("minimum-window-substring", "Minimum Window Substring", "HARD"),
          ],
        },
      ],
    },
    {
      slug: "stacks",
      title: "Stacks",
      description: "LIFO structures and monotonic stacks.",
      topics: [
        {
          slug: "stack",
          title: "Stack & Monotonic Stack",
          problems: [
            lc("valid-parentheses", "Valid Parentheses", "EASY"),
            lc("min-stack", "Min Stack", "MEDIUM"),
            lc(
              "evaluate-reverse-polish-notation",
              "Evaluate Reverse Polish Notation",
              "MEDIUM",
            ),
            lc("daily-temperatures", "Daily Temperatures", "MEDIUM"),
            lc(
              "largest-rectangle-in-histogram",
              "Largest Rectangle in Histogram",
              "HARD",
            ),
          ],
          resources: [
            res(
              "Stack (abstract data type)",
              "https://en.wikipedia.org/wiki/Stack_(abstract_data_type)",
              "Stack operations and typical uses.",
            ),
          ],
        },
      ],
    },
    {
      slug: "binary-search",
      title: "Binary Search",
      description:
        "Halving the search space on sorted data and monotonic answers.",
      topics: [
        {
          slug: "binary-search-patterns",
          title: "Binary Search Patterns",
          description:
            "Search on indices, on rotated arrays and on the answer space.",
          problems: [
            lc("binary-search", "Binary Search", "EASY"),
            lc("search-a-2d-matrix", "Search a 2D Matrix", "MEDIUM"),
            lc("koko-eating-bananas", "Koko Eating Bananas", "MEDIUM"),
            lc(
              "find-minimum-in-rotated-sorted-array",
              "Find Minimum in Rotated Sorted Array",
              "MEDIUM",
            ),
            lc(
              "search-in-rotated-sorted-array",
              "Search in Rotated Sorted Array",
              "MEDIUM",
            ),
            lc(
              "median-of-two-sorted-arrays",
              "Median of Two Sorted Arrays",
              "HARD",
            ),
          ],
          resources: [
            res(
              "Binary search (cp-algorithms)",
              "https://cp-algorithms.com/num_methods/binary_search.html",
              "Invariants and binary search on the answer.",
            ),
            res(
              "Binary search algorithm",
              "https://en.wikipedia.org/wiki/Binary_search_algorithm",
              "Algorithm, variants and complexity.",
            ),
          ],
        },
      ],
    },
    {
      slug: "linked-lists",
      title: "Linked Lists",
      description: "Pointer manipulation, fast/slow pointers and list merging.",
      topics: [
        {
          slug: "linked-list-techniques",
          title: "Linked List Techniques",
          problems: [
            lc("reverse-linked-list", "Reverse Linked List", "EASY"),
            lc("merge-two-sorted-lists", "Merge Two Sorted Lists", "EASY"),
            lc("linked-list-cycle", "Linked List Cycle", "EASY"),
            lc("reorder-list", "Reorder List", "MEDIUM"),
            lc(
              "remove-nth-node-from-end-of-list",
              "Remove Nth Node From End of List",
              "MEDIUM",
            ),
            lc("lru-cache", "LRU Cache", "MEDIUM"),
            lc("merge-k-sorted-lists", "Merge k Sorted Lists", "HARD"),
          ],
          resources: [
            res(
              "Linked list",
              "https://en.wikipedia.org/wiki/Linked_list",
              "Singly and doubly linked lists and their trade-offs.",
            ),
          ],
        },
      ],
    },
    {
      slug: "trees-and-heaps",
      title: "Trees & Heaps",
      description: "Tree traversals, binary search trees and priority queues.",
      topics: [
        {
          slug: "binary-trees",
          title: "Binary Trees",
          description: "DFS and BFS traversals and recursive tree problems.",
          problems: [
            lc("invert-binary-tree", "Invert Binary Tree", "EASY"),
            lc(
              "maximum-depth-of-binary-tree",
              "Maximum Depth of Binary Tree",
              "EASY",
            ),
            lc("same-tree", "Same Tree", "EASY"),
            lc("diameter-of-binary-tree", "Diameter of Binary Tree", "EASY"),
            lc(
              "binary-tree-level-order-traversal",
              "Binary Tree Level Order Traversal",
              "MEDIUM",
            ),
            lc(
              "binary-tree-right-side-view",
              "Binary Tree Right Side View",
              "MEDIUM",
            ),
            lc(
              "binary-tree-maximum-path-sum",
              "Binary Tree Maximum Path Sum",
              "HARD",
            ),
          ],
          resources: [
            res(
              "Binary tree",
              "https://en.wikipedia.org/wiki/Binary_tree",
              "Terminology, properties and traversal orders.",
            ),
          ],
        },
        {
          slug: "binary-search-trees",
          title: "Binary Search Trees",
          problems: [
            lc(
              "validate-binary-search-tree",
              "Validate Binary Search Tree",
              "MEDIUM",
            ),
            lc(
              "kth-smallest-element-in-a-bst",
              "Kth Smallest Element in a BST",
              "MEDIUM",
            ),
            lc(
              "lowest-common-ancestor-of-a-binary-search-tree",
              "Lowest Common Ancestor of a Binary Search Tree",
              "MEDIUM",
            ),
          ],
          resources: [
            res(
              "Binary search tree",
              "https://en.wikipedia.org/wiki/Binary_search_tree",
              "The BST invariant and its operations.",
            ),
          ],
        },
        {
          slug: "heaps",
          title: "Heaps & Priority Queues",
          problems: [
            lc("last-stone-weight", "Last Stone Weight", "EASY"),
            lc(
              "kth-largest-element-in-an-array",
              "Kth Largest Element in an Array",
              "MEDIUM",
            ),
            lc(
              "find-median-from-data-stream",
              "Find Median from Data Stream",
              "HARD",
            ),
          ],
          resources: [
            res(
              "Heap (data structure)",
              "https://en.wikipedia.org/wiki/Heap_(data_structure)",
              "Binary heaps and priority queue operations.",
            ),
          ],
        },
      ],
    },
    {
      slug: "graphs",
      title: "Graphs",
      description: "Graph traversal, ordering and shortest paths.",
      topics: [
        {
          slug: "graph-traversal",
          title: "Graph Traversal (BFS/DFS)",
          problems: [
            lc("number-of-islands", "Number of Islands", "MEDIUM"),
            lc("clone-graph", "Clone Graph", "MEDIUM"),
            lc("rotting-oranges", "Rotting Oranges", "MEDIUM"),
            lc(
              "pacific-atlantic-water-flow",
              "Pacific Atlantic Water Flow",
              "MEDIUM",
            ),
            lc("surrounded-regions", "Surrounded Regions", "MEDIUM"),
          ],
          resources: [
            res(
              "Breadth-first search",
              "https://cp-algorithms.com/graph/breadth-first-search.html",
              "BFS and its applications.",
            ),
            res(
              "Depth-first search",
              "https://cp-algorithms.com/graph/depth-first-search.html",
              "DFS, entry/exit times and edge classification.",
            ),
          ],
        },
        {
          slug: "topological-sort",
          title: "Topological Sort",
          problems: [
            lc("course-schedule", "Course Schedule", "MEDIUM"),
            lc("course-schedule-ii", "Course Schedule II", "MEDIUM"),
          ],
          resources: [
            res(
              "Topological sorting",
              "https://cp-algorithms.com/graph/topological-sort.html",
              "Ordering a DAG with DFS.",
            ),
          ],
        },
        {
          slug: "shortest-paths",
          title: "Shortest Paths",
          problems: [
            lc("network-delay-time", "Network Delay Time", "MEDIUM"),
            lc(
              "cheapest-flights-within-k-stops",
              "Cheapest Flights Within K Stops",
              "MEDIUM",
            ),
          ],
          resources: [
            res(
              "Dijkstra's algorithm",
              "https://cp-algorithms.com/graph/dijkstra.html",
              "Single-source shortest paths with non-negative weights.",
            ),
          ],
        },
      ],
    },
    {
      slug: "backtracking",
      title: "Backtracking",
      description: "Exhaustive search with pruning.",
      topics: [
        {
          slug: "backtracking-patterns",
          title: "Subsets, Permutations & Combinations",
          problems: [
            lc("subsets", "Subsets", "MEDIUM"),
            lc("permutations", "Permutations", "MEDIUM"),
            lc("combination-sum", "Combination Sum", "MEDIUM"),
            lc("word-search", "Word Search", "MEDIUM"),
            lc("n-queens", "N-Queens", "HARD"),
          ],
          resources: [
            res(
              "Backtracking",
              "https://en.wikipedia.org/wiki/Backtracking",
              "The general backtracking technique.",
            ),
          ],
        },
      ],
    },
    {
      slug: "dynamic-programming",
      title: "Dynamic Programming",
      description: "Overlapping subproblems, memoization and tabulation.",
      topics: [
        {
          slug: "one-dimensional-dp",
          title: "1-D Dynamic Programming",
          problems: [
            lc("climbing-stairs", "Climbing Stairs", "EASY"),
            lc("house-robber", "House Robber", "MEDIUM"),
            lc("coin-change", "Coin Change", "MEDIUM"),
            lc(
              "longest-increasing-subsequence",
              "Longest Increasing Subsequence",
              "MEDIUM",
            ),
            lc("word-break", "Word Break", "MEDIUM"),
          ],
          resources: [
            res(
              "Introduction to dynamic programming",
              "https://cp-algorithms.com/dynamic_programming/intro-to-dp.html",
              "Memoization versus tabulation.",
            ),
          ],
        },
        {
          slug: "two-dimensional-dp",
          title: "2-D Dynamic Programming",
          problems: [
            lc("unique-paths", "Unique Paths", "MEDIUM"),
            lc(
              "longest-common-subsequence",
              "Longest Common Subsequence",
              "MEDIUM",
            ),
            lc("edit-distance", "Edit Distance", "MEDIUM"),
          ],
          resources: [
            res(
              "Dynamic programming",
              "https://en.wikipedia.org/wiki/Dynamic_programming",
              "Optimal substructure and classic DP problems.",
            ),
          ],
        },
      ],
    },
  ],
};

const coreCsSheet: SheetSeed = {
  slug: "core-cs-fundamentals",
  title: "Core CS Fundamentals",
  description:
    "Operating systems, databases, networks and OOP: the theory rounds of campus placements.",
  subjects: [
    {
      slug: "operating-systems",
      title: "Operating Systems",
      description: "Processes, scheduling, concurrency and memory.",
      topics: [
        {
          slug: "processes-and-threads",
          title: "Processes & Threads",
          resources: [
            res(
              "OSTEP: The Abstraction: The Process",
              `${OSTEP}/cpu-intro.pdf`,
              "What a process is and how the OS manages it.",
            ),
            res(
              "OSTEP: Concurrency: An Introduction",
              `${OSTEP}/threads-intro.pdf`,
              "Threads and why concurrency is hard.",
            ),
          ],
        },
        {
          slug: "cpu-scheduling",
          title: "CPU Scheduling",
          resources: [
            res(
              "OSTEP: Scheduling: Introduction",
              `${OSTEP}/cpu-sched.pdf`,
              "FIFO, SJF, STCF and Round Robin.",
            ),
          ],
        },
        {
          slug: "synchronization-and-deadlocks",
          title: "Synchronization & Deadlocks",
          resources: [
            res(
              "OSTEP: Locks",
              `${OSTEP}/threads-locks.pdf`,
              "Mutual exclusion and lock implementations.",
            ),
            res(
              "Deadlock",
              "https://en.wikipedia.org/wiki/Deadlock_(computer_science)",
              "Coffman conditions, prevention and avoidance.",
            ),
          ],
        },
        {
          slug: "memory-management",
          title: "Memory Management & Paging",
          resources: [
            res(
              "OSTEP: Paging: Introduction",
              `${OSTEP}/vm-paging.pdf`,
              "Page tables and address translation.",
            ),
          ],
        },
      ],
    },
    {
      slug: "dbms",
      title: "Database Management Systems",
      description:
        "Relational model, SQL, normalization, transactions and indexing.",
      topics: [
        {
          slug: "sql-fundamentals",
          title: "Relational Model & SQL",
          resources: [
            res(
              "PostgreSQL tutorial: The SQL Language",
              "https://www.postgresql.org/docs/current/tutorial-sql.html",
              "Tables, queries and joins.",
            ),
          ],
        },
        {
          slug: "normalization",
          title: "Normalization",
          resources: [
            res(
              "Database normalization",
              "https://en.wikipedia.org/wiki/Database_normalization",
              "1NF through BCNF with examples.",
            ),
          ],
        },
        {
          slug: "transactions-and-acid",
          title: "Transactions & ACID",
          resources: [
            res(
              "ACID",
              "https://en.wikipedia.org/wiki/ACID",
              "Atomicity, consistency, isolation and durability.",
            ),
            res(
              "PostgreSQL: Transaction Isolation",
              "https://www.postgresql.org/docs/current/transaction-iso.html",
              "Isolation levels and the anomalies they prevent.",
            ),
          ],
        },
        {
          slug: "indexing",
          title: "Indexing",
          resources: [
            res(
              "PostgreSQL: Indexes",
              "https://www.postgresql.org/docs/current/indexes.html",
              "Index types and when they are used.",
            ),
          ],
        },
      ],
    },
    {
      slug: "computer-networks",
      title: "Computer Networks",
      description:
        "Layered models, transport protocols and the application layer.",
      topics: [
        {
          slug: "network-models",
          title: "OSI & TCP/IP Models",
          resources: [
            res(
              "OSI model",
              "https://en.wikipedia.org/wiki/OSI_model",
              "The seven-layer reference model.",
            ),
            res(
              "Internet protocol suite",
              "https://en.wikipedia.org/wiki/Internet_protocol_suite",
              "The TCP/IP layers used in practice.",
            ),
          ],
        },
        {
          slug: "tcp-and-udp",
          title: "TCP & UDP",
          resources: [
            res(
              "Transmission Control Protocol",
              "https://en.wikipedia.org/wiki/Transmission_Control_Protocol",
              "Handshake, reliability and congestion control.",
            ),
            res(
              "User Datagram Protocol",
              "https://en.wikipedia.org/wiki/User_Datagram_Protocol",
              "Connectionless transport and its uses.",
            ),
          ],
        },
        {
          slug: "http-and-dns",
          title: "HTTP & DNS",
          resources: [
            res(
              "HTTP",
              "https://en.wikipedia.org/wiki/HTTP",
              "Requests, responses, methods and status codes.",
            ),
            res(
              "Domain Name System",
              "https://en.wikipedia.org/wiki/Domain_Name_System",
              "Name resolution and record types.",
            ),
          ],
        },
      ],
    },
    {
      slug: "object-oriented-programming",
      title: "Object-Oriented Programming",
      description: "OOP pillars, SOLID and common design patterns.",
      topics: [
        {
          slug: "oop-principles",
          title: "Encapsulation, Inheritance & Polymorphism",
          resources: [
            res(
              "Object-oriented programming",
              "https://en.wikipedia.org/wiki/Object-oriented_programming",
              "Core concepts of OOP.",
            ),
          ],
        },
        {
          slug: "solid-principles",
          title: "SOLID Principles",
          resources: [
            res(
              "SOLID",
              "https://en.wikipedia.org/wiki/SOLID",
              "The five SOLID design principles.",
            ),
          ],
        },
        {
          slug: "design-patterns",
          title: "Design Patterns",
          resources: [
            res(
              "Software design pattern",
              "https://en.wikipedia.org/wiki/Software_design_pattern",
              "Creational, structural and behavioural patterns.",
            ),
          ],
        },
      ],
    },
  ],
};

export const sheets: SheetSeed[] = [dsaSheet, coreCsSheet];
