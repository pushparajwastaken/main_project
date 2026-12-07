import { course, video } from "../helpers";
import type { SheetSeed } from "../types";

export const javaSheet: SheetSeed = {
  slug: "java-programming",
  title: "Java Programming",
  description:
    "Java from the first program to collections, streams and concurrency: the language most placement coding rounds accept.",
  subjects: [
    {
      slug: "java-basics",
      title: "Java Basics",
      description: "Syntax, control flow, methods and arrays.",
      topics: [
        {
          slug: "java-setup-and-syntax",
          title: "Setup & First Program",
          description:
            "Install the JDK, write and run a program, learn the syntax.",
          resources: [
            video(
              "Coding with John: Learn Java in 15 minutes",
              "drQK8ciCAjY",
              "A fast crash course covering the core syntax.",
            ),
            video(
              "freeCodeCamp: Java Programming for Beginners",
              "A74TOX803D0",
              "A full beginner course to work through alongside this sheet.",
            ),
            course(
              "roadmap.sh: Java Developer roadmap",
              "https://roadmap.sh/java",
              "A community map of everything a Java developer learns, to plan what comes next.",
            ),
          ],
        },
        {
          slug: "conditions-and-loops",
          title: "Conditions & Loops",
          description: "if/else, switch, for and while.",
          resources: [
            video(
              "Bro Code: Java if statements",
              "Q_ll-EKocuI",
              "Branching with if, else if and else.",
            ),
          ],
        },
        {
          slug: "methods-and-static",
          title: "Methods & static",
          description:
            "Defining methods, parameters, return values and static members.",
          resources: [
            video(
              "Coding with John: Static vs non-static methods",
              "-Y67pdWHr9Y",
              "When a method belongs to the class and when to an object.",
            ),
          ],
        },
        {
          slug: "arrays",
          title: "Arrays",
          description: "Declaring, filling and looping over arrays.",
          resources: [
            video(
              "Bro Code: Learn Java arrays in 9 minutes",
              "9dr2mHYYoug",
              "Creating arrays, indexing and iterating.",
            ),
          ],
        },
      ],
    },
    {
      slug: "java-oop",
      title: "Object-Oriented Java",
      description: "Classes, inheritance, polymorphism and interfaces.",
      topics: [
        {
          slug: "classes-and-objects",
          title: "Classes, Objects & Constructors",
          resources: [
            video(
              "Coding with John: Java constructors",
              "pgBk8HC7jbU",
              "How objects are created and initialised.",
            ),
          ],
        },
        {
          slug: "inheritance-and-polymorphism",
          title: "Inheritance & Polymorphism",
          resources: [
            video(
              "Bro Code: Learn Java inheritance in 9 minutes",
              "GTP5lVEKXaU",
              "extends, super and method overriding.",
            ),
            video(
              "Coding with John: Polymorphism in 7 minutes",
              "jhDUxynEQRI",
              "One reference type, many runtime behaviours.",
            ),
          ],
        },
        {
          slug: "abstraction-and-interfaces",
          title: "Abstract Classes & Interfaces",
          resources: [
            video(
              "Coding with John: Abstract classes and methods",
              "HvPlEJ3LHgE",
              "When to use an abstract class.",
            ),
            video(
              "Bro Code: Learn interfaces in 6 minutes",
              "c2sTQk9opO8",
              "Interfaces as contracts a class promises to fulfil.",
            ),
          ],
        },
      ],
    },
    {
      slug: "java-core-apis",
      title: "Core APIs",
      description: "Collections, generics, exceptions and streams.",
      topics: [
        {
          slug: "collections-framework",
          title: "Collections: Lists, Sets & Maps",
          resources: [
            video(
              "Coding with John: Map and HashMap",
              "H62Jfv1DJlU",
              "Key-value storage with HashMap, the most used collection in interviews.",
            ),
          ],
        },
        {
          slug: "generics",
          title: "Generics",
          resources: [
            video(
              "Coding with John: Generics in Java",
              "K1iu1kXkVoA",
              "Type parameters, bounded types and wildcards.",
            ),
          ],
        },
        {
          slug: "exception-handling",
          title: "Exception Handling",
          resources: [
            video(
              "Coding with John: Exception handling",
              "1XAfapkBQjk",
              "try, catch, finally and throwing exceptions.",
            ),
            video(
              "Coding with John: Checked vs unchecked exceptions",
              "bCPClyGsVhc",
              "Which exceptions the compiler forces you to handle.",
            ),
          ],
        },
        {
          slug: "lambdas-and-streams",
          title: "Lambdas & Streams",
          resources: [
            video(
              "Coding with John: Lambda expressions",
              "tj5sLSFjVj4",
              "Passing behaviour as a value with lambdas.",
            ),
            video(
              "camelCase: Java Streams crash course",
              "yv9Q2E39kJM",
              "map, filter, reduce and collect on streams.",
            ),
          ],
        },
      ],
    },
    {
      slug: "java-advanced",
      title: "Concurrency, JVM & Tooling",
      description: "Threads, how the JVM runs code, builds and tests.",
      topics: [
        {
          slug: "multithreading",
          title: "Multithreading",
          resources: [
            video(
              "Coding with John: Multithreading in 10 minutes",
              "r_MbozD32eo",
              "Creating threads with Thread and Runnable.",
            ),
          ],
        },
        {
          slug: "jdk-jre-jvm",
          title: "JDK, JRE & JVM",
          resources: [
            video(
              "Telusko: JDK, JRE and JVM",
              "s7UgQ7_1KQY",
              "How Java source becomes bytecode and runs on the JVM.",
            ),
          ],
        },
        {
          slug: "maven-and-junit",
          title: "Maven & JUnit",
          description:
            "Building projects with dependencies and writing unit tests.",
          resources: [
            video(
              "Marco Codes: Maven crash course",
              "Xatr8AZLOsE",
              "pom.xml, dependencies and the build lifecycle.",
            ),
            video(
              "Coding with John: Unit testing with JUnit",
              "vZm0lHciFsQ",
              "Writing and running your first unit tests.",
            ),
          ],
        },
      ],
    },
  ],
};
