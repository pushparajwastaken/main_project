import { cppSheet } from "./content/cpp";
import { cybersecuritySheet } from "./content/cybersecurity";
import { javaSheet } from "./content/java";
import { pythonSheet } from "./content/python";
import { webDevelopmentSheet } from "./content/web-development";
import { lc, playlist, video } from "./helpers";
import type { SheetSeed } from "./types";

// Resources are videos (YouTube) plus a few free courses; see RESOURCE_HOSTS
// in validate.ts. Check new links with `bun prisma/seed/check-links.ts --all`.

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
            video(
              "NeetCode: Maximum Subarray (Kadane's algorithm)",
              "5WZl3MMT0Eg",
              "Keep a running sum and restart it when it turns negative.",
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
            video(
              "Abdul Bari: Hashing Technique",
              "mFY0J5W8Udk",
              "Hash functions, collisions and how hash tables resolve them.",
            ),
            video(
              "NeetCode: Two Sum with a hash map",
              "KLlXCFG5TnA",
              "Turning an O(n²) pair search into one pass with a hash map.",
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
            video(
              "AlgoMasterIO: Prefix Sum in 4 minutes",
              "yuws7YK0Yng",
              "Precompute running totals to answer range-sum queries in O(1).",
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
          resources: [
            video(
              "AlgoMasterIO: Two Pointers in 7 minutes",
              "QzZ7nmouLTI",
              "Opposite-end and same-direction pointer patterns.",
            ),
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
          resources: [
            video(
              "AlgoMasterIO: Sliding Window in 7 minutes",
              "y2d0VHdvfdc",
              "Fixed and variable windows that grow and shrink in one pass.",
            ),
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
            video(
              "CS Dojo: Introduction to Stacks and Queues",
              "A3ZUpyrnCbM",
              "Push, pop and where LIFO and FIFO structures are used.",
            ),
            video(
              "AlgoMasterIO: Monotonic Stack in 6 minutes",
              "DtJVwbbicjQ",
              "Keeping a stack sorted to find the next greater or smaller element.",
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
            video(
              "Abdul Bari: Binary Search (iterative)",
              "C2apEw9pgtw",
              "How halving the range works and why it takes O(log n) steps.",
            ),
            video(
              "NeetCode: Binary Search (LeetCode 704)",
              "s4DPM8ct1pI",
              "Writing the loop and its boundary conditions correctly.",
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
            video(
              "CS Dojo: Introduction to Linked Lists",
              "WwfhLC16bis",
              "Nodes, pointers and how lists compare with arrays.",
            ),
            video(
              "NeetCode: Reverse Linked List",
              "G0_I-ZF0S38",
              "The core pointer-rewiring move, iteratively and recursively.",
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
            video(
              "Kunal Kushwaha: Binary Trees tutorial",
              "4s1Tcvm00pA",
              "Tree terminology, building trees and every traversal, with code.",
            ),
            video(
              "WilliamFiset: Tree traversals",
              "k7GkEbECZK0",
              "Pre-order, in-order, post-order and level-order, animated.",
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
            video(
              "WilliamFiset: Binary Search Tree introduction",
              "JfSdGQdAzq8",
              "The BST ordering rule and why lookups are fast.",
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
            video(
              "Abdul Bari: Heap, Heap Sort, Heapify and Priority Queues",
              "HqPJF2L5h9U",
              "How a binary heap is stored in an array and kept in order.",
            ),
            video(
              "WilliamFiset: Priority Queue introduction",
              "wptevk0bshY",
              "Priority queues and the heap operations behind them.",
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
            video(
              "Abdul Bari: Graph Traversals, BFS & DFS",
              "pcKY4hjDrxk",
              "Breadth-first and depth-first search, traced by hand.",
            ),
            playlist(
              "WilliamFiset: Graph Theory playlist",
              "PLDV1Zeh2NRsDGO4--qE8yH72HFL1Km93P",
              "A full series on graph algorithms, from representations onwards.",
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
            video(
              "WilliamFiset: Topological Sort",
              "eL-KzMXSXXI",
              "Ordering a DAG with depth-first search.",
            ),
            video(
              "WilliamFiset: Kahn's Algorithm",
              "cIBFEhD77b4",
              "Topological order with in-degrees and a queue.",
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
            video(
              "Abdul Bari: Dijkstra's Algorithm",
              "XB4MIexjvY0",
              "Single-source shortest paths with non-negative weights.",
            ),
            video(
              "WilliamFiset: Dijkstra's Shortest Path",
              "pSqmAO-m7Lk",
              "The priority-queue implementation and its complexity.",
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
            video(
              "NeetCode: Subsets (backtracking)",
              "REOH22Xwdkk",
              "The include/exclude decision tree behind backtracking.",
            ),
            video(
              "NeetCode: Permutations (backtracking)",
              "s7AvT7cGdSo",
              "Building permutations by choosing, recursing and undoing.",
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
            video(
              "freeCodeCamp: Dynamic Programming course",
              "oBt53YbR9Kk",
              "Memoization and tabulation, worked through classic problems.",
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
            video(
              "Abdul Bari: Longest Common Subsequence",
              "sSno9rV8Rhg",
              "From recursion to a 2-D table, step by step.",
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
            video(
              "Neso Academy: Processes and Threads",
              "OrM7nZcxXZU",
              "What a process is and how the OS manages it.",
            ),
            video(
              "Neso Academy: Introduction to Threads",
              "LOfGJcVnvAk",
              "Threads, what they share and why they are cheaper than processes.",
            ),
          ],
        },
        {
          slug: "cpu-scheduling",
          title: "CPU Scheduling",
          resources: [
            video(
              "Neso Academy: Introduction to CPU Scheduling",
              "EWkQl0n0w5M",
              "Scheduling goals, preemption and the dispatcher.",
            ),
            video(
              "Neso Academy: First Come First Served scheduling",
              "7DoP1L9nAAs",
              "Gantt charts and computing waiting and turnaround times.",
            ),
          ],
        },
        {
          slug: "synchronization-and-deadlocks",
          title: "Synchronization & Deadlocks",
          resources: [
            video(
              "Neso Academy: Process Synchronization",
              "ph2awKa8r5Y",
              "Race conditions and the critical-section problem.",
            ),
            video(
              "Neso Academy: Semaphores",
              "XDIOC2EY5JE",
              "Counting and binary semaphores, wait and signal.",
            ),
            video(
              "TechPrep: Deadlock, simply explained",
              "y7DOHyBTWps",
              "The four conditions for deadlock and how to break them.",
            ),
          ],
        },
        {
          slug: "memory-management",
          title: "Memory Management & Paging",
          resources: [
            video(
              "Simple Snippets: Paging in Operating Systems",
              "pJ6qrCB8pDw",
              "Pages, frames, page tables and address translation.",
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
            video(
              "CMU Database Group: Relational Model & Algebra",
              "APqWIjtzNGE",
              "The relational model from Carnegie Mellon's database course.",
            ),
            video(
              "freeCodeCamp: SQL Tutorial, full database course",
              "HXV3zeQKqGY",
              "Tables, queries, joins and schema design, hands-on.",
            ),
          ],
        },
        {
          slug: "normalization",
          title: "Normalization",
          resources: [
            video(
              "Decomplexify: Learn Database Normalization",
              "GFQaEYEc8_8",
              "1NF through 5NF with one running example.",
            ),
          ],
        },
        {
          slug: "transactions-and-acid",
          title: "Transactions & ACID",
          resources: [
            video(
              "ByteByteGo: ACID Properties in Databases",
              "GAe5oB742dw",
              "Atomicity, consistency, isolation and durability in five minutes.",
            ),
            video(
              "Hussein Nasser: Relational Database ACID Transactions",
              "pomxJOFVcQs",
              "Each ACID property and the isolation anomalies, by example.",
            ),
          ],
        },
        {
          slug: "indexing",
          title: "Indexing",
          resources: [
            video(
              "Hussein Nasser: What is a database index?",
              "Jemuod4wKWo",
              "What an index is and the trade-off it makes.",
            ),
            video(
              "Abdul Bari: B-Trees and B+ Trees",
              "aZjYr87r1b8",
              "The tree structure behind most database indexes.",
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
            video(
              "Practical Networking: OSI Model, a practical perspective",
              "LkolbURrtTs",
              "The layers and what each one actually does to a packet.",
            ),
          ],
        },
        {
          slug: "tcp-and-udp",
          title: "TCP & UDP",
          resources: [
            video(
              "PowerCert: TCP vs UDP",
              "uwoD5YsGACg",
              "Connection-oriented versus connectionless transport.",
            ),
            video(
              "Practical Networking: TCP in 12 simple ideas",
              "JFch3ctY6nE",
              "Handshake, sequence numbers, reliability and flow control.",
            ),
          ],
        },
        {
          slug: "http-and-dns",
          title: "HTTP & DNS",
          resources: [
            video(
              "Hussein Nasser: HTTP crash course",
              "0OrmKCB0UrQ",
              "HTTP/1.0 through HTTP/3: requests, responses and connections.",
            ),
            video(
              "PowerCert: How a DNS server works",
              "mpQZVYPuDGU",
              "How a name becomes an IP address, step by step.",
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
            video(
              "Programming with Mosh: Object-Oriented Programming, simplified",
              "pTB0EiLXUC8",
              "The four pillars of OOP in under ten minutes.",
            ),
          ],
        },
        {
          slug: "solid-principles",
          title: "SOLID Principles",
          resources: [
            video(
              "ArjanCodes: SOLID Principles made easy",
              "pTB30aXS77U",
              "The five SOLID principles applied to real code.",
            ),
          ],
        },
        {
          slug: "design-patterns",
          title: "Design Patterns",
          resources: [
            video(
              "Fireship: 10 Design Patterns explained in 10 minutes",
              "tv-_1er1mWI",
              "A fast tour of the most common creational, structural and behavioural patterns.",
            ),
            video(
              "Christopher Okhravi: Strategy Pattern",
              "v9ejT8FO-7I",
              "A deep first episode of a full design-patterns series.",
            ),
          ],
        },
      ],
    },
  ],
};

// Array order is the order on /sheets.
export const sheets: SheetSeed[] = [
  dsaSheet,
  coreCsSheet,
  javaSheet,
  pythonSheet,
  cppSheet,
  webDevelopmentSheet,
  cybersecuritySheet,
];
