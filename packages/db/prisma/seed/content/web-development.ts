import { course, video } from "../helpers";
import type { SheetSeed } from "../types";

export const webDevelopmentSheet: SheetSeed = {
  slug: "web-development",
  title: "Web Development",
  description:
    "From how the web works to HTML, CSS, JavaScript, React, Node and deployment. Follow the Frontend or Backend roadmap for an order.",
  subjects: [
    {
      slug: "web-fundamentals",
      title: "Web Fundamentals",
      description:
        "How the internet and HTTP work, and version control with Git.",
      topics: [
        {
          slug: "how-the-internet-works",
          title: "How the Internet Works",
          resources: [
            video(
              "ByteByteGo: How the internet works in 9 minutes",
              "sMHzfigUxz4",
              "Packets, routing, DNS and what happens when you open a page.",
            ),
            video(
              "Aaron: How the internet works in 5 minutes",
              "7_LPdttKXPc",
              "A short, friendly overview to start with.",
            ),
            course(
              "roadmap.sh: Frontend Developer roadmap",
              "https://roadmap.sh/frontend",
              "The full community frontend roadmap, for going deeper than this sheet.",
            ),
            course(
              "roadmap.sh: Backend Developer roadmap",
              "https://roadmap.sh/backend",
              "The full community backend roadmap, for going deeper than this sheet.",
            ),
            course(
              "The Odin Project: Foundations",
              "https://www.theodinproject.com/paths/foundations/courses/foundations",
              "A free, project-based course covering the basics of web development.",
            ),
          ],
        },
        {
          slug: "http-basics",
          title: "HTTP & the Browser",
          resources: [
            video(
              "Traversy Media: HTTP crash course",
              "iYM2zFP3Zn0",
              "Methods, status codes, headers and the request/response cycle.",
            ),
          ],
        },
        {
          slug: "git-and-github",
          title: "Git & GitHub",
          resources: [
            video(
              "freeCodeCamp: Git and GitHub for beginners",
              "RGOj5yH7evk",
              "Commits, branches, pull requests and collaboration.",
            ),
          ],
        },
      ],
    },
    {
      slug: "html-and-css",
      title: "HTML & CSS",
      description: "Page structure, styling, layout and responsive design.",
      topics: [
        {
          slug: "html-basics",
          title: "HTML",
          resources: [
            video(
              "Traversy Media: HTML crash course",
              "UB1O30fR-EE",
              "Elements, attributes, forms and semantic markup.",
            ),
            course(
              "freeCodeCamp: Responsive Web Design",
              "https://www.freecodecamp.org/learn/2022/responsive-web-design/",
              "Free interactive HTML and CSS lessons with projects.",
            ),
          ],
        },
        {
          slug: "css-basics",
          title: "CSS",
          resources: [
            video(
              "Traversy Media: CSS crash course",
              "yfoY53QXEnI",
              "Selectors, the box model, colours and typography.",
            ),
          ],
        },
        {
          slug: "flexbox-and-grid",
          title: "Flexbox & Grid",
          resources: [
            video(
              "Kevin Powell: Learn flexbox the easy way",
              "u044iM9xsWU",
              "One-dimensional layout with flexbox.",
            ),
            video(
              "Kevin Powell: Learn CSS Grid the easy way",
              "rg7Fvvl3taU",
              "Two-dimensional layout with grid.",
            ),
          ],
        },
        {
          slug: "responsive-design",
          title: "Responsive Design",
          resources: [
            video(
              "Kevin Powell: A practical guide to responsive web design",
              "x4u1yp3Msao",
              "Layouts that work from phones to desktops.",
            ),
          ],
        },
      ],
    },
    {
      slug: "javascript",
      title: "JavaScript",
      description: "The language of the browser, the DOM and async code.",
      topics: [
        {
          slug: "javascript-basics",
          title: "JavaScript Basics",
          resources: [
            video(
              "Traversy Media: JavaScript crash course",
              "hdI2bqOjy3c",
              "Variables, types, functions, arrays and objects.",
            ),
            course(
              "freeCodeCamp: JavaScript Algorithms and Data Structures",
              "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures-v8/",
              "Free interactive JavaScript lessons with projects.",
            ),
          ],
        },
        {
          slug: "dom-and-events",
          title: "The DOM & Events",
          resources: [
            video(
              "Web Dev Simplified: DOM manipulation in 18 minutes",
              "y17RuWkWdn8",
              "Selecting, creating and changing elements, and handling events.",
            ),
          ],
        },
        {
          slug: "async-javascript",
          title: "Async JavaScript",
          resources: [
            video(
              "Web Dev Simplified: Promises in 10 minutes",
              "DHvZLI7Db8E",
              "Creating and chaining promises.",
            ),
            video(
              "Web Dev Simplified: Async/await",
              "V_Kr9OSfDeU",
              "Writing asynchronous code that reads top to bottom.",
            ),
            video(
              "JSConf: What the heck is the event loop anyway?",
              "8aGhZQkoFbQ",
              "Philip Roberts' classic talk on how async code is scheduled.",
            ),
          ],
        },
        {
          slug: "typescript",
          title: "TypeScript",
          resources: [
            video(
              "Fireship: TypeScript in 100 seconds",
              "zQnBQ4tB3ZA",
              "What TypeScript adds to JavaScript.",
            ),
            video(
              "Programming with Mosh: TypeScript tutorial for beginners",
              "d56mG7DezGs",
              "Types, interfaces and compiling TypeScript.",
            ),
          ],
        },
      ],
    },
    {
      slug: "frontend-frameworks",
      title: "React",
      description: "Building interfaces from components and state.",
      topics: [
        {
          slug: "react-fundamentals",
          title: "React Fundamentals",
          resources: [
            video(
              "freeCodeCamp: Learn React, full beginner's tutorial",
              "x4rFhThSX04",
              "Components, props and JSX, with practice projects.",
            ),
            course(
              "freeCodeCamp: Front End Development Libraries",
              "https://www.freecodecamp.org/learn/front-end-development-libraries/",
              "Free interactive React lessons with projects.",
            ),
          ],
        },
        {
          slug: "react-hooks",
          title: "State & Hooks",
          resources: [
            video(
              "Web Dev Simplified: useState in 15 minutes",
              "O6P86uwfdR0",
              "Component state and re-rendering.",
            ),
            video(
              "Web Dev Simplified: useEffect in 13 minutes",
              "0ZJgIjIuY7U",
              "Side effects and the dependency array.",
            ),
          ],
        },
      ],
    },
    {
      slug: "backend",
      title: "Backend",
      description: "Servers, APIs, databases, authentication and deployment.",
      topics: [
        {
          slug: "nodejs-basics",
          title: "Node.js",
          resources: [
            video(
              "Traversy Media: Node.js crash course",
              "32M1al-Y6Ag",
              "Running JavaScript on the server: modules, files and HTTP.",
            ),
            course(
              "The Odin Project: Full Stack JavaScript",
              "https://www.theodinproject.com/paths/full-stack-javascript",
              "A free, project-based path through Node, databases and React.",
            ),
          ],
        },
        {
          slug: "rest-apis-with-express",
          title: "REST APIs with Express",
          resources: [
            video(
              "Fireship: RESTful APIs in 100 seconds",
              "-MTSQjw5DrM",
              "What REST means, then a small API built with Express.",
            ),
            video(
              "Traversy Media: Express crash course",
              "CnH3kAXSrmU",
              "Routing, middleware and building a JSON API.",
            ),
            course(
              "freeCodeCamp: Back End Development and APIs",
              "https://www.freecodecamp.org/learn/back-end-development-and-apis/",
              "Free interactive Node and Express lessons with projects.",
            ),
          ],
        },
        {
          slug: "sql-databases",
          title: "SQL Databases",
          resources: [
            video(
              "Fireship: SQL explained in 100 seconds",
              "zsjvFFKOm3c",
              "The idea of relational databases in two minutes.",
            ),
            video(
              "freeCodeCamp: Learn PostgreSQL",
              "qw--VYLpxG4",
              "A full PostgreSQL course: schemas, queries and joins.",
            ),
            course(
              "freeCodeCamp: Relational Database",
              "https://www.freecodecamp.org/learn/relational-database/",
              "Free interactive SQL and Bash lessons with projects.",
            ),
          ],
        },
        {
          slug: "authentication",
          title: "Authentication",
          resources: [
            video(
              "ByteByteGo: Session vs JWT",
              "fyTxwIa-1U0",
              "Two ways to keep a user signed in, and their trade-offs.",
            ),
            video(
              "Web Dev Simplified: What is JWT?",
              "7Q17ubqLfaM",
              "How JSON Web Tokens are built and verified.",
            ),
          ],
        },
        {
          slug: "deployment",
          title: "Deployment",
          resources: [
            video(
              "Fireship: 7 ways to deploy a Node.js app",
              "uEVmD6n8Il0",
              "From a virtual machine to serverless, compared.",
            ),
            video(
              "Fireship: Learn Docker in 7 easy steps",
              "gAkwW2tuIqE",
              "Packaging an app into a container.",
            ),
          ],
        },
      ],
    },
  ],
};
