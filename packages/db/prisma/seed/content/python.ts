import { course, video } from "../helpers";
import type { SheetSeed } from "../types";

export const pythonSheet: SheetSeed = {
  slug: "python-programming",
  title: "Python Programming",
  description:
    "Python from syntax to OOP, generators and decorators: quick to write in coding rounds and the default for scripting and data work.",
  subjects: [
    {
      slug: "python-basics",
      title: "Python Basics",
      description: "Setup, syntax, conditions, loops and functions.",
      topics: [
        {
          slug: "python-setup-and-syntax",
          title: "Setup & Syntax",
          resources: [
            video(
              "Corey Schafer: Install and setup",
              "YYXdXT2l-Gg",
              "Installing Python and running your first script.",
            ),
            video(
              "freeCodeCamp: Harvard CS50's Introduction to Programming with Python",
              "nLRL_NcnK-4",
              "Harvard's full CS50P course, to follow alongside this sheet.",
            ),
            course(
              "roadmap.sh: Python Developer roadmap",
              "https://roadmap.sh/python",
              "A community map of the Python ecosystem, to plan what comes next.",
            ),
            course(
              "freeCodeCamp: Scientific Computing with Python",
              "https://www.freecodecamp.org/learn/scientific-computing-with-python/",
              "A free interactive Python curriculum with projects.",
            ),
          ],
        },
        {
          slug: "conditions-and-loops",
          title: "Conditions & Loops",
          resources: [
            video(
              "Corey Schafer: Conditionals and booleans",
              "DZwmZ8Usvnk",
              "if, elif, else and truthiness.",
            ),
            video(
              "Corey Schafer: Loops and iterations",
              "6iF8Xb7Z3wQ",
              "for and while loops, break and continue.",
            ),
          ],
        },
        {
          slug: "functions",
          title: "Functions",
          resources: [
            video(
              "Corey Schafer: Functions",
              "9Os0o3wzS_I",
              "Parameters, return values, *args and **kwargs.",
            ),
          ],
        },
      ],
    },
    {
      slug: "python-data-structures",
      title: "Built-in Data Structures",
      description: "Lists, tuples, sets, dictionaries and comprehensions.",
      topics: [
        {
          slug: "lists-tuples-and-sets",
          title: "Lists, Tuples & Sets",
          resources: [
            video(
              "Corey Schafer: Lists, tuples and sets",
              "W8KRzm-HUcc",
              "Ordered, immutable and unique collections.",
            ),
          ],
        },
        {
          slug: "dictionaries",
          title: "Dictionaries",
          resources: [
            video(
              "Corey Schafer: Dictionaries",
              "daefaLgNkw0",
              "Key-value pairs and the methods you use daily.",
            ),
          ],
        },
        {
          slug: "comprehensions",
          title: "Comprehensions",
          resources: [
            video(
              "Corey Schafer: Comprehensions",
              "3dt4OGnU5sM",
              "List, dict and set comprehensions and when to use them.",
            ),
          ],
        },
      ],
    },
    {
      slug: "python-oop",
      title: "Object-Oriented Python",
      description: "Classes, inheritance and special methods.",
      topics: [
        {
          slug: "classes-and-instances",
          title: "Classes & Instances",
          resources: [
            video(
              "Corey Schafer: Classes and instances",
              "ZDa-Z5JzLYM",
              "Defining classes, __init__ and instance attributes.",
            ),
          ],
        },
        {
          slug: "inheritance",
          title: "Inheritance",
          resources: [
            video(
              "Corey Schafer: Inheritance and subclasses",
              "RSl87lqOXDE",
              "Subclasses, super() and method resolution.",
            ),
          ],
        },
        {
          slug: "dunder-methods",
          title: "Special (Dunder) Methods",
          resources: [
            video(
              "Corey Schafer: Special (magic/dunder) methods",
              "3ohzBxoFHAY",
              "__repr__, __str__, __add__, __len__ and friends.",
            ),
          ],
        },
      ],
    },
    {
      slug: "python-intermediate",
      title: "Intermediate Python",
      description:
        "Errors, files, modules, generators, decorators and testing.",
      topics: [
        {
          slug: "exceptions",
          title: "Exceptions",
          resources: [
            video(
              "Corey Schafer: try/except error handling",
              "NIWwJbo-9_8",
              "Catching, raising and cleaning up after errors.",
            ),
          ],
        },
        {
          slug: "files",
          title: "Reading & Writing Files",
          resources: [
            video(
              "Corey Schafer: File objects",
              "Uh2ebFW8OYM",
              "Opening files safely with context managers.",
            ),
          ],
        },
        {
          slug: "modules-and-virtual-environments",
          title: "Modules, pip & Virtual Environments",
          resources: [
            video(
              "Corey Schafer: Import modules and the standard library",
              "CqvZ3vGoGs0",
              "How imports work and what ships with Python.",
            ),
            video(
              "Corey Schafer: venv on Windows",
              "APOPm01BVrk",
              "Isolating project dependencies with venv.",
            ),
          ],
        },
        {
          slug: "iterators-and-generators",
          title: "Iterators & Generators",
          resources: [
            video(
              "Corey Schafer: Iterators and iterables",
              "jTYiNjvnHZY",
              "What makes something loopable.",
            ),
            video(
              "Corey Schafer: Generators",
              "bD05uGo_sVI",
              "Lazy sequences with yield.",
            ),
          ],
        },
        {
          slug: "decorators",
          title: "Decorators",
          resources: [
            video(
              "Corey Schafer: Decorators",
              "FsAPt_9Bf3U",
              "Wrapping functions to add behaviour.",
            ),
          ],
        },
        {
          slug: "testing-with-pytest",
          title: "Testing with pytest",
          resources: [
            video(
              "freeCodeCamp: Pytest tutorial",
              "cHYq1MRoyI0",
              "Writing, organising and running tests with pytest.",
            ),
          ],
        },
      ],
    },
  ],
};
