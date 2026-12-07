import { course, video } from "../helpers";
import type { SheetSeed } from "../types";

export const cppSheet: SheetSeed = {
  slug: "cpp-programming",
  title: "C++ Programming",
  description:
    "C++ from how compilation works to pointers, OOP, the STL and modern C++: the favourite language for competitive programming.",
  subjects: [
    {
      slug: "cpp-basics",
      title: "C++ Basics",
      description:
        "How C++ is built and run, control flow, functions and arrays.",
      topics: [
        {
          slug: "how-cpp-works",
          title: "How C++ Works",
          resources: [
            video(
              "The Cherno: How C++ works",
              "SfGuIVzE_Os",
              "From source files to an executable.",
            ),
            video(
              "The Cherno: How the C++ compiler works",
              "3tIqpEmWMLI",
              "Preprocessing, compilation and translation units.",
            ),
            video(
              "freeCodeCamp: C++ Programming Course, beginner to advanced",
              "8jLOx1hD3_o",
              "A complete course to follow alongside this sheet.",
            ),
            course(
              "roadmap.sh: C++ roadmap",
              "https://roadmap.sh/cpp",
              "A community map of the C++ language and tooling, to plan what comes next.",
            ),
          ],
        },
        {
          slug: "conditions-and-loops",
          title: "Conditions & Loops",
          resources: [
            video(
              "The Cherno: Conditions and branches",
              "qEgCT87KOfc",
              "if statements and what they compile to.",
            ),
            video("The Cherno: Loops", "_1AwR-un4Hk", "for and while loops."),
          ],
        },
        {
          slug: "functions",
          title: "Functions",
          resources: [
            video(
              "The Cherno: Functions",
              "V9zuox47zr0",
              "Declaring, defining and calling functions.",
            ),
          ],
        },
        {
          slug: "arrays-and-strings",
          title: "Arrays & Strings",
          resources: [
            video(
              "The Cherno: Arrays",
              "ENDaJi08jCU",
              "Raw arrays and how they sit in memory.",
            ),
            video(
              "The Cherno: How strings work",
              "ijIxcB9qjaU",
              "C strings versus std::string.",
            ),
          ],
        },
      ],
    },
    {
      slug: "cpp-memory",
      title: "Pointers & Memory",
      description: "Pointers, references, stack and heap, and smart pointers.",
      topics: [
        {
          slug: "pointers",
          title: "Pointers",
          resources: [
            video(
              "The Cherno: Pointers",
              "DTxHyVn0ODg",
              "What a pointer is: an address, nothing more.",
            ),
          ],
        },
        {
          slug: "references",
          title: "References",
          resources: [
            video(
              "The Cherno: References",
              "IzoFn3dfsPA",
              "Aliases to existing variables and pass-by-reference.",
            ),
          ],
        },
        {
          slug: "stack-and-heap",
          title: "Stack vs Heap",
          resources: [
            video(
              "The Cherno: Stack vs heap memory",
              "wJ1L2nSIV1s",
              "Where variables live and what new and delete do.",
            ),
          ],
        },
        {
          slug: "smart-pointers",
          title: "Smart Pointers",
          resources: [
            video(
              "The Cherno: Smart pointers",
              "UOB7-B2MfwA",
              "unique_ptr, shared_ptr and weak_ptr.",
            ),
          ],
        },
      ],
    },
    {
      slug: "cpp-oop",
      title: "Object-Oriented C++",
      description:
        "Classes, inheritance, virtual functions and operator overloading.",
      topics: [
        {
          slug: "classes",
          title: "Classes",
          resources: [
            video(
              "The Cherno: Classes",
              "2BP8NhxjrO0",
              "Members, access specifiers and methods.",
            ),
          ],
        },
        {
          slug: "inheritance-and-virtual-functions",
          title: "Inheritance & Virtual Functions",
          resources: [
            video(
              "The Cherno: Inheritance",
              "X8nYM8wdNRE",
              "Deriving classes and reusing behaviour.",
            ),
            video(
              "The Cherno: Virtual functions",
              "oIV2KchSyGQ",
              "Runtime polymorphism and the vtable.",
            ),
            video(
              "The Cherno: Interfaces (pure virtual functions)",
              "UWAdd13EfM8",
              "Abstract base classes as interfaces.",
            ),
          ],
        },
        {
          slug: "operator-overloading",
          title: "Operator Overloading",
          resources: [
            video(
              "The Cherno: Operators and operator overloading",
              "mS9755gF66w",
              "Giving your types natural operators.",
            ),
          ],
        },
      ],
    },
    {
      slug: "cpp-stl",
      title: "The Standard Template Library",
      description: "Containers, iterators and algorithms.",
      topics: [
        {
          slug: "stl-containers",
          title: "STL Containers",
          resources: [
            video(
              "CodeBeauty: C++ STL introduction",
              "_NlRcT5gWpo",
              "What the STL is and its main components.",
            ),
            video(
              "The Cherno: Dynamic arrays (std::vector)",
              "PocJ5jXv8No",
              "The container you will use most.",
            ),
          ],
        },
        {
          slug: "iterators",
          title: "Iterators",
          resources: [
            video(
              "The Cherno: Iterators",
              "SgcHcbQ0RCQ",
              "How STL algorithms walk any container.",
            ),
          ],
        },
      ],
    },
    {
      slug: "modern-cpp",
      title: "Modern C++",
      description: "Move semantics, lambdas and templates.",
      topics: [
        {
          slug: "move-semantics",
          title: "Move Semantics",
          resources: [
            video(
              "The Cherno: Move semantics",
              "ehMg6zvXuMY",
              "Rvalues and stealing resources instead of copying.",
            ),
            video(
              "The Cherno: std::move and the move assignment operator",
              "OWNeCTd7yQE",
              "Implementing moves for your own types.",
            ),
          ],
        },
        {
          slug: "lambdas",
          title: "Lambdas",
          resources: [
            video(
              "The Cherno: Lambdas",
              "mWgmBBz0y8c",
              "Inline functions and captures.",
            ),
          ],
        },
        {
          slug: "templates",
          title: "Templates",
          resources: [
            video(
              "The Cherno: Templates",
              "I-hZkUa9mIs",
              "Generic code the compiler writes for you.",
            ),
          ],
        },
      ],
    },
  ],
};
