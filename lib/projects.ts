import { COLORS } from "@/lib/mapTheme";

/* ============================================================================
 * SKILL REGISTRY
 * ----------------------------------------------------------------------------
 * Single source of truth for every skill that can appear in the palette.
 * Projects reference skills by id, so the summoning circle can match on ids
 * instead of fragile strings ("Vue" vs "Vue.js" vs "vue").
 * ==========================================================================*/

export type StackLayer =
  | "language"
  | "frontend"
  | "styling"
  | "backend"
  | "cms"
  | "database"
  | "orm"
  | "auth"
  | "devops"
  | "integration"
  | "practice";

export const STACK_LAYERS: { id: StackLayer; label: string }[] = [
  { id: "language", label: "Languages" },
  { id: "frontend", label: "Frontend" },
  { id: "styling", label: "Styling & UI" },
  { id: "backend", label: "Backend" },
  { id: "cms", label: "CMS & E-commerce" },
  { id: "database", label: "Data" },
  { id: "orm", label: "ORM"},
  { id: "auth", label: "Auth & Security" },
  { id: "devops", label: "Cloud & DevOps" },
  { id: "integration", label: "External APIs" },
  { id: "practice", label: "Practices" },
];

type Skill = { label: string; layer: StackLayer; icon?: string; description: string };

export const SKILL_DEFS = {
  // Languages
  typescript: { label: "TypeScript", layer: "language", icon: "/icons/languages/typescript.png", description: "Typed superset of JavaScript; used across most of my web work." },
  javascript: { label: "JavaScript", layer: "language", icon: "/icons/languages/javascript.png", description: "The language of the browser; used for UI logic and Node services." },
  csharp: { label: "C#", layer: "language", icon: "/icons/languages/csharp.png", description: "Typed, object-oriented language for .NET backends." },
  php: { label: "PHP", layer: "language", icon: "/icons/languages/php.svg", description: "Server-side language behind WordPress and Laravel." },
  html: { label: "HTML", layer: "language", icon: "/icons/languages/html.png", description: "Markup language that structures every web page." },

  // Frontend
  react: { label: "React", layer: "frontend", icon: "/icons/frontend/react.png", description: "Component UI library; my default for app frontends." },
  vue: { label: "Vue.js", layer: "frontend", icon: "/icons/frontend/vue.png", description: "Progressive framework for building component-based interfaces." },
  nextjs: { label: "Next.js", layer: "frontend", icon: "/icons/frontend/nextjs.svg", description: "React framework with routing, server rendering and API routes." },
  threejs: { label: "Three.js", layer: "frontend", icon: "/icons/frontend/threejs.png", description: "WebGL library for 3D scenes in the browser." },
  inertia: { label: "Inertia.js", layer: "frontend", icon: "/icons/frontend/inertia.svg", description: "Serves Vue or React pages from server routes, with no separate API." },
  phaser: { label: "Phaser", layer: "frontend", icon: "/icons/frontend/phaser.png", description: "2D game framework for building browser games." },

  // Styling & UI
  css: { label: "CSS", layer: "styling", description: "Stylesheet language for layout, color and animation." },
  tailwind: { label: "Tailwind CSS", layer: "styling", description: "Utility-first CSS framework for fast, consistent styling." },
  bootstrap: { label: "Bootstrap", layer: "styling", description: "Component and grid CSS framework for quick responsive layouts." },

  // Backend
  dotnet: { label: "ASP.NET Core / .NET", layer: "backend", icon: "/icons/backend/dotnet.svg", description: "Microsoft's framework for building web APIs and apps in C#." },
  nodejs_express: { label: "Node.js / Express", layer: "backend", icon: "/icons/backend/nodejs_express.svg", description: "JavaScript runtime with a minimal web server framework." },
  laravel: { label: "Laravel", layer: "backend", icon: "/icons/backend/laravel.svg", description: "PHP framework with routing, ORM and auth built in." },

  // CMS & E-commerce
  wordpress: { label: "WordPress", layer: "cms", description: "Content management system for editable, plugin-driven sites." },
  woocommerce: { label: "WooCommerce", layer: "cms", description: "WordPress plugin that adds a full online store." },
  elementor: { label: "Elementor", layer: "cms", description: "Visual page builder for WordPress sites." },

  // Data
  postgresql: { label: "PostgreSQL", layer: "database", icon: "/icons/database/postgresql.svg", description: "Open-source relational database with strong SQL support." },
  mysql: { label: "MySQL", layer: "database", icon: "/icons/database/mysql.png", description: "Widely used open-source relational database." },
  neon: { label: "Neon", layer: "database", icon: "/icons/database/neon.svg", description: "Serverless PostgreSQL host that scales to zero between requests." },
  mongodb: { label: "MongoDB", layer: "database", icon: "/icons/database/mongodb.png", description: "Document database that stores flexible JSON-like records." },

  // ORM
  mongoose: { label: "Mongoose", layer: "orm", description: "Schema and model layer for MongoDB in Node.js." },
  efcore: { label: "EF Core", layer: "orm", description: "Microsoft's ORM for mapping C# classes to database tables." },

  // Auth & Security
  jwt: { label: "JWT", layer: "auth", description: "Signed tokens for stateless API authentication." },
  bcrypt: { label: "BCrypt", layer: "auth", description: "Slow, salted password hashing to protect stored credentials." },
  nextauth: { label: "NextAuth.js", layer: "auth", description: "Authentication library for Next.js apps and sessions." },
  oauth: { label: "OAuth (Google)", layer: "auth", description: "Sign-in delegated to Google accounts via OAuth." },
  auth0: { label: "Auth0", layer: "auth", description: "Hosted identity service for login and user management." },

  // Cloud & DevOps
  docker: { label: "Docker", layer: "devops", description: "Containers that package an app with its dependencies." },
  aws: { label: "AWS EC2", layer: "devops", description: "Virtual servers on Amazon's cloud for hosting apps." },
  azure: { label: "Microsoft Azure", layer: "devops", description: "Microsoft's cloud platform for hosting and services." },
  azuredevops: { label: "Azure DevOps", layer: "devops", description: "Microsoft's boards, repos and pipelines for team delivery." },
  cicd: { label: "CI/CD", layer: "devops", description: "Automated build, test and deploy pipelines." },
  gcs: { label: "Google Cloud Storage", layer: "devops", description: "Google's cloud object storage for files and media." },
  vercel: { label: "Vercel", layer: "devops", description: "Hosting platform with first-class Next.js deployment." },
  render: { label: "Render", layer: "devops", description: "Cloud host for web services, databases and static sites." },
  ghpages: { label: "GitHub Pages", layer: "devops", description: "Free static site hosting straight from a GitHub repo." },
  vite: { label: "Vite", layer: "devops", description: "Fast dev server and bundler for modern frontends." },

  // External APIs
  anthropic: { label: "Anthropic API", layer: "integration", description: "Claude API for language-model features inside apps." },
  rawg: { label: "RAWG.io API", layer: "integration", description: "Video game database API for titles, art and metadata." },
  usda: { label: "USDA FoodData API", layer: "integration", description: "US government nutrition database API for food data." },

  // Practices
  rest: { label: "REST API Design", layer: "practice", description: "Resource-based HTTP API design with clear, predictable routes." },
  mvc: { label: "MVC Architecture", layer: "practice", description: "Splitting code into models, views and controllers." },
  testing: { label: "Automated Testing", layer: "practice", description: "Unit and integration tests that guard against regressions." },
  accessibility: { label: "Accessibility", layer: "practice", description: "Building so people using assistive tech can use the site." },
  wcag: { label: "WCAG Compliance", layer: "practice", description: "Meeting the Web Content Accessibility Guidelines standard." },
  seo: { label: "SEO", layer: "practice", description: "Structure and metadata that help search engines find a site." },
  pwa: { label: "Progressive Web App", layer: "practice", description: "Web apps that install to a home screen and open like native apps." },
  responsive: { label: "Responsive Design", layer: "practice", description: "Layouts that adapt from phones to wide desktops." },
  ecommerce: { label: "E-commerce", layer: "practice", description: "Catalogs, carts and checkout for selling online." },
  plugin: { label: "Plugin Development", layer: "practice", description: "Extending a platform with custom installable plugins." },
  teamwork: { label: "Team / Shared Repo", layer: "practice", description: "Collaborating in a shared repo with branches and reviews." },
  product: { label: "Product Ownership / PM", layer: "practice", description: "Owning scope, priorities and delivery for a product." },
  hackathon: { label: "Hackathon", layer: "practice", description: "Time-boxed team builds under tight deadlines." },
} as const satisfies Record<string, Skill>;

export type SkillId = keyof typeof SKILL_DEFS;
export const SKILLS: Record<SkillId, Skill> = SKILL_DEFS;

/* ============================================================================
 * PROJECTS
 * ==========================================================================*/

export type ProjectStack = Partial<Record<StackLayer, SkillId[]>>;

export type ProjectKind = "personal" | "team" | "client" | "open-source";

export type Project = {
  id: string;
  title: string;
  kind: ProjectKind;
  featured?: boolean;
  /** Your role, mainly for team / client work. */
  role?: string;
  description: string;
  longDescription: string;
  heroImage: string;
  images: string[];
  /** Tech organized by stack layer. A skill may sit in a different layer than
   *  its registry default (e.g. Next.js used as a backend in Postit). */
  stack: ProjectStack;
  liveUrl?: string;
  githubUrl?: string;
  /** Drives the summoned crystal's colour; keep it saturated and unique per project. */
  accent: string;
};

export const projects: Project[] = [
  // ───────────── NEW: client / government work (from map) ─────────────
  {
    id: "combat-sport-supply-rebuild",
    title: "Combat Sport Supply Rebuild",
    kind: "client",
    accent: "#B83232",
    featured: true,
    description:
      "E-commerce rebuild for a combat-sports retailer on WordPress and WooCommerce.",
    longDescription:
      "A rebuild of Combat Sport Supply's online store on WordPress and WooCommerce. The work covered the storefront, product catalog, and checkout experience, with custom PHP and JavaScript where the stock theme and plugins fell short.",
    heroImage: "/projects/combat-sport-supply/thumbnail.webp",
    images: ["/projects/combat-sport-supply/1.webp"], 
    stack: {
      language: ["php", "javascript"],
      cms: ["wordpress", "woocommerce"],
      practice: ["ecommerce"],
    },
    // liveUrl: "", // TODO: map row has no url — add the store URL here and on the map
  },
  {
    id: "dfm-website-rebuild",
    title: "DFM & OARC Website Rebuild",
    kind: "client",
    accent: "#2B66B5",
    featured: true,
    description:
      "Rebuild of two Idaho state websites, DFM and OARC, on WordPress.",
    longDescription:
      "A rebuild of two Idaho state websites at the same time: the Division of Financial Management (DFM) and the Office of the Administrative Rules Coordinator (OARC). The two sites are basically the same build, but they live in separate repositories and run as two separate websites.\n\n" +
      "Both run on WordPress with custom PHP organized in an MVC structure and are hosted on Azure. As government sites, accessibility was a core requirement throughout the build.",
    heroImage: "/projects/dfm/thumbnail.webp",
    images: ["/projects/dfm/1.webp"], 
    stack: {
      language: ["php"],
      cms: ["wordpress"],
      devops: ["azure"],
      practice: ["mvc", "accessibility"],
    },
    liveUrl: "https://dfm.idaho.gov/",
  },
  {
    id: "itc-accessibility-remediation",
    title: "ITC Accessibility Remediation",
    kind: "client",
    accent: "#2F9E6B",
    featured: true,
    description:
      "WCAG accessibility remediation for the Idaho State Tax Commission website.",
    longDescription:
      "Accessibility remediation for the Idaho State Tax Commission's WordPress website, bringing pages in line with WCAG guidelines. Work was tracked and delivered through Azure DevOps.",
    heroImage: "/projects/itc/thumbnail.webp",
    images: [], // TODO: add screenshots
    stack: {
      cms: ["wordpress"],
      devops: ["azuredevops"],
      practice: ["accessibility", "wcag"],
    },
    liveUrl: "https://tax.idaho.gov/",
  },

  // ───────────── existing ─────────────
  {
    id: "partyup",
    title: "PartyUp",
    kind: "personal",
    accent: "#7E43C8",
    featured: true,
    description:
      "Full-stack SaaS matchmaking platform for multiplayer gaming built around structured character-based data models and API-driven UI.",
    longDescription:
      // TODO: the map now lists Anthropic API and CI/CD — add a sentence on how each is used.
      "PartyUp is a full-stack SaaS web application that implements a data-driven matchmaking system for multiplayer games. The platform is built with an ASP.NET Core 8 REST API, PostgreSQL, EF Core, and a React + TypeScript frontend.\n\n" +
      "The core architecture centers on a structured, character-based data model where users create game-specific character profiles derived from external game metadata via the RAWG.io API. These structured profiles are normalized into relational database entities that support efficient querying and matching.\n\n" +
      "The backend implements JWT authentication, BCrypt password hashing, and a relational schema designed around interaction tracking and deduplicated match generation. This includes a self-referencing CharacterInteraction table for user actions and a CharacterMatch table that enforces deterministic GUID ordering to prevent duplicate match records.\n\n" +
      "The frontend is a React + TypeScript SPA that consumes REST APIs and renders dynamic, data-driven UI flows based on game-specific metadata and user-defined character attributes. The frontend installs as a PWA. The API is containerized with Docker and runs on Render, backed by a Neon serverless PostgreSQL database.",
    heroImage: "/projects/partyup/thumbnail.webp",
    images: [
      "/projects/partyup/1.webp",
      "/projects/partyup/2.webp",
      "/projects/partyup/3.webp",
      "/projects/partyup/4.webp",
      "/projects/partyup/5.webp",
      "/projects/partyup/6.webp",
      "/projects/partyup/7.webp",
    ],
    stack: {
      language: ["typescript", "csharp"],
      frontend: ["react"],
      backend: ["dotnet"],
      database: ["postgresql", "neon"],
      orm: ["efcore"],
      auth: ["jwt", "bcrypt"],
      devops: ["docker", "render", "cicd"],
      integration: ["rawg", "anthropic"], // + anthropic (from map)
      practice: ["rest", "pwa"],
    },
    liveUrl: "https://partyup.kylepep.dev/",
    githubUrl: "https://github.com/KylePep/PartyUp",
  },
  {
    id: "calorie-counter",
    title: "Calorie Counter",
    kind: "personal",
    accent: "#7FB52E",
    featured: true, // note: map does NOT tag this Featured
    description: "Set a calorie goal, log food by search or barcode scan, and watch the day fill in block by block.",
    longDescription:
      "A full-stack calorie and nutrition tracker built as a single Laravel 11 app, with Vue 3 pages served through Inertia.js so there's no separate API layer to maintain. It estimates your daily energy needs (TDEE) from the Mifflin-St Jeor formula, and weight-loss goals never drop below a safe minimum. Food comes from the USDA FoodData Central database, either by search or by scanning a product barcode with your phone camera. The USDA API is proxied through Laravel so the key never reaches the browser. You can also create your own foods, with photos cropped in the browser and stored in Google Cloud Storage.\n\n" +
      "One of the main goals for the frontend was showing calories as blocks instead of just a number. Each day is a grid of 100-calorie squares, and the ones inside your goal range light up, so you can see exactly how much room each food takes. The app also suggests foods that fit each meal, tracks weigh-ins and milestones, and starts each day in your own timezone so a late-night snack lands on the right date.\n\n" +
      "It installs as a PWA and runs as a Docker container on Render, with a Neon serverless PostgreSQL database. Moving to Postgres meant fixing real portability bugs, like raw SQL that passed a decimal to an integer column.",
    heroImage: "/projects/calorie-counter/thumbnail.webp",
    images: [
      "/projects/calorie-counter/1.webp",
      "/projects/calorie-counter/2.webp",
      "/projects/calorie-counter/3.webp",
      "/projects/calorie-counter/4.webp",
    ],
    stack: {
      language: ["javascript", "php"],
      frontend: ["vue", "inertia"],
      styling: ["tailwind"],
      backend: ["laravel"],
      database: ["postgresql", "neon"],
      devops: ["docker", "render", "gcs"],
      integration: ["usda"],
      practice: ["mvc", "testing", "pwa"],
    },
    liveUrl: "https://calorie-counter.kylepep.dev/",
    githubUrl: "https://github.com/KylePep/calorie-counter",
  },
  {
    id: "postit",
    title: "Postit",
    kind: "personal",
    accent: "#18B0B0",
    description: "Full-stack web forum with posts, comments, and Google sign-in.",
    longDescription:
      "Postit is a full-stack forum built with Next.js, React, and TypeScript, backed by PostgreSQL. Users sign in with their Google account through NextAuth.js, then create posts and comment on others. It was my first project pairing React with a server-rendered framework and a relational database.",
    heroImage: "/projects/postit/thumbnail.webp", // old: /images/apps/postIt.png
    images: ["/projects/postit/1.webp", "/projects/postit/2.webp"],
    stack: {
      language: ["typescript"],
      frontend: ["react", "nextjs"],
      styling: ["tailwind"],
      backend: ["nextjs"],
      database: ["postgresql"],
      auth: ["nextauth", "oauth"],
      devops: ["vercel"],
    },
    githubUrl: "https://github.com/KylePep/postit",
  },
  {
    id: "world-war-dragon",
    title: "World War Dragon",
    kind: "personal",
    accent: "#E83F7C",
    featured: true, // note: map does NOT tag this Featured
    description:
      "Cooperative online game with shared progression and persistent state.",
    longDescription:
      // TODO: map tags this "Hackathon" — consider mentioning which hackathon.
      "Built with Vue and Phaser on the frontend and an Express + MongoDB (Mongoose) API with Auth0 authentication. I designed the backend systems and data models that support a shared world state across players, and implemented pseudo-multiplayer through persistent data instead of real-time networking.",
    heroImage: "/projects/wwdragon/thumbnail.webp",
    images: [
      "/projects/wwdragon/1.webp",
      "/projects/wwdragon/2.webp",
      "/projects/wwdragon/3.webp",
    ],
    stack: {
      language: ["javascript"],
      frontend: ["vue", "phaser"],
      backend: ["nodejs_express"],
      database: ["mongodb"],
      orm: ["mongoose"],
      auth: ["auth0"],
      devops: ["render"],
      practice: ["rest", "hackathon"], // + hackathon (from map)
    },
    liveUrl: "https://world-war-dragon.onrender.com/",
    githubUrl: "https://github.com/KylePep/world_war_dragon",
  },

  // ───────────── NEW: game (from map) ─────────────
  {
    id: "tohero",
    title: "ToHero",
    kind: "personal",
    accent: "#3FBF9F",
    description: "Browser game built with Phaser and Vue.",
    longDescription:
      "I built ToHero for a talk I gave at Boise Code Camp. The talk was about pairing Vue, which we learned at Boise CodeWorks, with Phaser so people could make a portfolio project that's actually interactive. I built it in front of a live audience and deployed it to Vercel right there, so it went from nothing to a live site during the talk. The point was a quick portfolio win that anyone in the room could take home and make their own.\n\n" +
      "Phaser runs the game itself and Vue handles the UI around it, bundled with Vite.",
    heroImage: "/projects/tohero/thumbnail.webp",
    images: ["/projects/tohero/1.webp",],
    stack: {
      language: ["javascript"],
      frontend: ["vue", "phaser"],
      devops: ["vercel", "vite"],
    },
    liveUrl: "https://demo-game-v3-ybb1.vercel.app",
    githubUrl: "https://github.com/KylePep/demo-game-v3",
  },

  {
    id: "codeworks-challenges",
    title: "CodeWorks Challenges",
    kind: "open-source",
    accent: "#DE7119",
    featured: true, // note: map does not have this project yet
    description:
      "Open-source post-grad platform for the CodeWorks community, built by a four-person alumni team.",
    longDescription:
      "Together with three other CodeWorks alumni, I co-founded and curated an open-source platform that helps the CodeWorks community keep learning after graduation. We built it in a shared repository with a Vue frontend, Express API, and MongoDB, and practiced team workflows like branching, code review, and splitting features. My largest contributions were on the backend.",
    heroImage: "/projects/challenges/thumbnail.webp",
    images: [
      "/projects/challenges/1.webp",
      "/projects/challenges/2.webp",
      "/projects/challenges/3.webp",
    ],
    stack: {
      language: ["javascript"],
      frontend: ["vue"],
      styling: ["bootstrap"],
      backend: ["nodejs_express"],
      database: ["mongodb"],
      practice: ["rest", "teamwork"],
    },
    githubUrl:
      "https://github.com/codeworksacademy/challenges.codeworksacademy.com",
  },

  // ───────────── NEW: freelance / plugin (from map) ─────────────
  {
    id: "4-bar-m-construction",
    title: "4 Bar M Construction",
    kind: "client",
    accent: "#A0522D",
    description: "Freelance marketing website for a construction company.",
    longDescription:
      "A freelance website for 4 Bar M Construction, built with Vue and Vite and styled with Tailwind. The site presents the company's services and work with a fast, responsive layout.",
    heroImage: "/projects/4barm/thumbnail.webp",
    images: [], // TODO: add screenshots
    stack: {
      language: ["javascript"],
      frontend: ["vue"],
      styling: ["tailwind"],
      devops: [ "vite"],
      practice: ["responsive"],
    },
    liveUrl: "https://www.4barmconstruction.com/",
  },
  {
    id: "filter-forge",
    title: "Filter Forge",
    kind: "personal", // TODO: change to "open-source" or "client" if that fits better
    accent: "#5B5BD6",
    description:
      "WordPress plugin for filtering WooCommerce products, with Elementor support.",
    longDescription:
      "Filter Forge is a WordPress plugin written in PHP that adds product filtering to WooCommerce stores and integrates with Elementor so filters can be placed from the page builder. The plugin is covered by automated tests.",
    heroImage: "/projects/filter-forge/thumbnail.webp",
    images: [],
    stack: {
      language: ["php"],
      cms: ["wordpress", "woocommerce", "elementor"],
      practice: ["plugin", "testing"],
    },
    githubUrl: "https://github.com/KylePep/Product-Filter",
  },

  {
    id: "keepr",
    title: "Keepr",
    kind: "personal",
    accent: "#1E9BD7",
    description:
      "Social media app for organizing and sharing user-generated content.",
    longDescription:
      "Keepr is a social media application built with a .NET backend in C# and a Vue.js frontend. Users create and manage their own content and curate posts from other users into personalized vaults. This project strengthened my full-stack skills, especially C#, RESTful APIs, and relational data modeling with MySQL.",
    heroImage: "/projects/keepr/thumbnail.webp",
    images: [
      "/projects/keepr/1.webp",
      "/projects/keepr/2.webp",
      "/projects/keepr/3.webp",
    ],
    stack: {
      language: ["csharp", "javascript"],
      frontend: ["vue"],
      styling: ["bootstrap"],
      backend: ["dotnet"],
      database: ["mysql"],
      practice: ["rest"],
    },
    githubUrl: "https://github.com/KylePep/Keepr",
  },
  {
    id: "all-spice",
    title: "All-Spice",
    kind: "personal",
    accent: "#C7A02A",
    description: "Recipe-sharing app for saving, discovering, and favoriting dishes.",
    longDescription:
      "All-Spice is a recipe-sharing web app where users save their own recipes, discover new dishes, and favorite the ones they love. It's built with a C# backend, a MySQL relational schema (recipes, ingredients, favorites), and a Vue frontend. The project sharpened my skills in designing user-friendly interfaces and modeling many-to-many relationships.",
    heroImage: "/projects/all-spice/thumbnail.webp", 
    images: ["/projects/all-spice/1.webp", "/projects/all-spice/2.webp"],
    stack: {
      language: ["csharp", "javascript"],
      frontend: ["vue"],
      styling: ["bootstrap"],
      backend: ["dotnet"],
      database: ["mysql"],
      practice: ["rest"],
    },
    githubUrl: "https://github.com/KylePep/allSpice",
  },
  {
    id: "tower",
    title: "Tower",
    kind: "personal",
    accent: "#9B2D5E",
    description: "Event management app for creating events and reserving tickets.",
    longDescription:
      "Tower is an event management web app where users create events, discover new ones, and reserve tickets. Building it taught me how to handle capacity limits, ticket reservations, and event cancellation states with a Vue + Express + MongoDB stack.",
    heroImage: "/projects/tower/thumbnail.webp", // old: /images/apps/tower.png
    images: ["/projects/tower/1.webp", "/projects/tower/2.webp"],
    stack: {
      language: ["javascript"],
      frontend: ["vue"],
      styling: ["bootstrap"],
      backend: ["nodejs_express"],
      database: ["mongodb"],
      practice: ["rest"],
    },
    githubUrl: "https://github.com/KylePep/Tower",
  },
  {
    id: "codefitness",
    title: "CodeFitness",
    kind: "team",
    accent: "#E05A47",
    role: "Product Owner & Developer",
    description: "Gamified fitness app with custom routines and earnable points.",
    longDescription:
      "CodeFitness turns working out into a game. Users browse a large exercise library, build personalized routines, and earn points for completing workouts. On this group project I served as project manager and product owner — defining features, prioritizing the backlog, and keeping the team aligned — while also contributing as a developer. It taught me a lot about leading a team as well as using gamification to make a web app engaging and motivating.",
    heroImage: "/projects/codefitness/thumbnail.webp",
    images: [
      "/projects/codefitness/1.webp",
      "/projects/codefitness/2.webp",
      "/projects/codefitness/3.webp",
    ],
    stack: {
      language: ["javascript"],
      frontend: ["vue"],
      styling: ["bootstrap"],
      backend: ["nodejs_express"],
      database: ["mongodb"],
      devops: ["render"],
      practice: ["rest", "teamwork", "product"],
    },
    liveUrl: "https://codefitness-16iw.onrender.com/",
    githubUrl: "https://github.com/EwanStubblefield-Allen/CodeFitness",
  },
  {
    id: "puppy-love-suites",
    title: "PuppyLove Suites",
    kind: "client",
    accent: "#F08FC0",
    description: "Client website for a pet-boarding business, built with SEO in mind.",
    longDescription:
      "A production website built for a client that drove real traffic to their business. Search visibility was the client's top priority, so this project was a deep dive into SEO: semantic markup, metadata, page performance, and responsive layouts.",
    heroImage: "/projects/puppy-love-suites/thumbnail.webp", 
    images: ["/projects/puppy-love-suites/1.webp", "/projects/puppy-love-suites/2.webp"],
    stack: {
      language: ["javascript", "html"],
      frontend: ["vue"],
      devops: ["vite"],
      styling: ["bootstrap", "css"],
      practice: ["seo", "responsive"],
    },
    githubUrl: "https://github.com/KylePep/vue-PuppyLoveSuites", // + from map
  },
  {
    id: "glx-trvl",
    title: "glx-trvl",
    kind: "personal",
    accent: "#4A2FBF",
    description: "Recreation of a futuristic galaxy-travel agency site in React.",
    longDescription:
      "A front-end reproduction of a futuristic galaxy travel agency website, built with React, TypeScript, and Tailwind. It was an exercise in translating a design into reusable, typed components and responsive layouts.",
    heroImage: "/projects/glx-trvl/thumbnail.webp",
    images: ["/projects/glx-trvl/1.webp"],
    stack: {
      language: ["typescript"],
      frontend: ["react"],
      styling: ["tailwind"],
      practice: ["responsive"],
    },
    githubUrl: "https://github.com/KylePep/glx-trvl",
  },
  {
    id: "saiyan-clicker",
    title: "Saiyan Clicker",
    kind: "personal",
    accent: "#116979",
    description: "Dragon Ball–themed clicker game in raw HTML, CSS, and JavaScript.",
    longDescription:
      "A clicker game where you fight your way through enemies from Dragon Ball Z, with an upgrade shop and unlockable characters. Built with raw HTML, CSS, and JavaScript — no frameworks or libraries — it was a great exercise in DOM manipulation, game-state management, and layout fundamentals.",
    heroImage: "/projects/saiyan-clicker/thumbnail.webp",
    images: [
      "/projects/saiyan-clicker/1.webp",
      "/projects/saiyan-clicker/2.webp",
      "/projects/saiyan-clicker/3.webp",
    ],
    stack: {
      language: ["javascript", "html"],
      styling: ["css"],
      devops: ["ghpages"],
    },
    liveUrl: "https://kylepep.github.io/saiyanClicker/",
    githubUrl: "https://github.com/KylePep/saiyanClicker",
  },
  {
    id: "vue-homepage",
    title: "Portfolio v1 & v2",
    kind: "personal",
    accent: "#ff8c00",
    description: "My earlier portfolio sites: a Three.js 3D version and its Vue rebuild.",
    longDescription:
      "My first portfolio used Three.js to build an interactive 3D landing page. Over the following months I rebuilt it as a cleaner, more maintainable Vue + Bootstrap site with a centralized reactive data store and filterable project tags. Comparing the two shows how my approach to structure and scalability evolved.",
    heroImage: "/projects/portfolio/thumbnail.webp", 
    images: [
      "/projects/portfolio/1.webp", 
      "/projects/portfolio/2.webp", 
      "/projects/portfolio/3.webp", 
    ],
    stack: {
      language: ["javascript"],
      frontend: ["vue", "threejs"],
      styling: ["bootstrap"],
      practice: ["responsive"],
    },
    liveUrl: "https://home.kylepep.dev",
    githubUrl: "https://github.com/KylePep/vue-HomePage",
  },
];

/* ============================================================================
 * HELPERS FOR THE SUMMONING CIRCLE
 * ----------------------------------------------------------------------------
 * Core layers are the "ingredients" the player drags into the circle.
 * Everything else (auth, devops, integrations, practices) is "flair" that
 * floats around a project once it has been summoned.
 * ==========================================================================*/

export const CORE_LAYERS = ["language", "frontend", "backend", "database"] as const;
export type CoreLayer = (typeof CORE_LAYERS)[number];

export function isCoreLayer(layer: StackLayer): layer is CoreLayer {
  return (CORE_LAYERS as readonly StackLayer[]).includes(layer);
}

/** Every unique skill a project uses, across all layers. */
export function getProjectSkills(project: Project): Set<SkillId> {
  return new Set(Object.values(project.stack).flat());
}

/** Projects that use a skill in any layer, in `projects` order. */
export function getProjectsUsingSkill(id: SkillId): Project[] {
  return projects.filter((p) => getProjectSkills(p).has(id));
}

/** Flat, de-duplicated label list (handy for tech badges on cards). */
export function getProjectTechLabels(project: Project): string[] {
  return [...getProjectSkills(project)].map((id) => SKILLS[id].label);
}

/** The core skills needed to summon a project. */
export function getProjectRecipe(project: Project): Set<SkillId> {
  return new Set(CORE_LAYERS.flatMap((layer) => project.stack[layer] ?? []));
}

/** Non-core skills that orbit a summoned project. */
export function getProjectFlair(project: Project): SkillId[] {
  const recipe = getProjectRecipe(project);
  const flair = (Object.keys(project.stack) as StackLayer[])
    .filter((layer) => !isCoreLayer(layer))
    .flatMap((layer) => project.stack[layer] ?? [])
    .filter((id) => !recipe.has(id));
  return [...new Set(flair)];
}

export type FlairEntry = { id: SkillId; layer: Exclude<StackLayer, CoreLayer> };

/** Same skills and order as getProjectFlair, each with the first non-core layer it appears in. */
export function getProjectFlairEntries(project: Project): FlairEntry[] {
  const layerOf = new Map<SkillId, FlairEntry["layer"]>();
  for (const layer of Object.keys(project.stack) as StackLayer[]) {
    if (isCoreLayer(layer)) continue;
    for (const id of project.stack[layer] ?? []) {
      if (!layerOf.has(id)) layerOf.set(id, layer);
    }
  }
  return getProjectFlair(project).map((id) => ({ id, layer: layerOf.get(id)! }));
}

export const FLAIR_LAYER_COLORS: Record<Exclude<StackLayer, CoreLayer>, string> = {
  styling: COLORS.wilds,
  cms: COLORS.road,
  orm: COLORS.river,
  auth: COLORS.start,
  devops: COLORS.workshop,
  integration: COLORS.market,
  practice: COLORS.citadel,
};

/** Shard colour for a flair skill's layer. */
export function flairColor(layer: StackLayer): string {
  return FLAIR_LAYER_COLORS[layer as Exclude<StackLayer, CoreLayer>];
}

export type PaletteGroup = { layer: StackLayer; label: string; skills: SkillId[] };

/**
 * Palette data grouped by layer. Defaults to the core layers only, and only
 * skills that appear in at least one project's recipe for that layer.
 */
export function getSkillPalette(
  layers: readonly StackLayer[] = CORE_LAYERS,
): PaletteGroup[] {
  return STACK_LAYERS.filter(({ id }) => layers.includes(id))
    .map(({ id, label }) => {
      const used = new Set(projects.flatMap((p) => p.stack[id] ?? []));
      return {
        layer: id,
        label,
        skills: (Object.keys(SKILLS) as SkillId[]).filter((s) => used.has(s)),
      };
    })
    .filter((g) => g.skills.length > 0);
}

export const FLAIR_LAYERS = STACK_LAYERS.map((l) => l.id).filter(
  (l) => !isCoreLayer(l),
);

/** Flair palette: non-core skills (styling, auth, devops, APIs, practices). */
export function getFlairPalette(): PaletteGroup[] {
  return getSkillPalette(FLAIR_LAYERS);
}

/* ----------------------------------------------------------------------------
 * Circle logic: one slot per core layer, each holding a single skill.
 * --------------------------------------------------------------------------*/

export type CircleSlots = Partial<Record<CoreLayer, SkillId>>;

/** Core layers a project actually uses (e.g. Saiyan Clicker has no backend). */
export function getProjectCoreLayers(project: Project): CoreLayer[] {
  return CORE_LAYERS.filter((l) => (project.stack[l]?.length ?? 0) > 0);
}

/** Every filled slot's skill appears in that same layer of the project. */
export function isCompatible(project: Project, slots: CircleSlots): boolean {
  return CORE_LAYERS.every((layer) => {
    const skill = slots[layer];
    return !skill || (project.stack[layer] ?? []).includes(skill);
  });
}

export function getCompatibleProjects(slots: CircleSlots): Project[] {
  return projects.filter((p) => isCompatible(p, slots));
}

/** Skills that can still go in `layer` and lead to at least one project. */
export function getValidOptions(slots: CircleSlots, layer: CoreLayer): Set<SkillId> {
  const others: CircleSlots = { ...slots, [layer]: undefined };
  return new Set(getCompatibleProjects(others).flatMap((p) => p.stack[layer] ?? []));
}

/** Layers the player can still pick from: empty and with at least one valid option. */
export function getOpenLayers(slots: CircleSlots): CoreLayer[] {
  return CORE_LAYERS.filter(
    (l) => !slots[l] && getValidOptions(slots, l).size > 0,
  );
}

/**
 * Projects fully summoned by the circle: compatible, and every core layer the
 * project uses is filled. Featured projects first.
 */
export function getSummonedProjects(slots: CircleSlots): Project[] {
  if (Object.values(slots).every((s) => !s)) return [];
  return getCompatibleProjects(slots)
    .filter((p) => getProjectCoreLayers(p).every((l) => !!slots[l]))
    .sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
}