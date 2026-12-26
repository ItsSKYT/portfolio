// English version of the page. Same shape as site.ts: TypeScript complains when something is missing.

import { projects as plProjects, site, type Content } from "./site";

const building = "In progress";

export const en: Content = {
  site: {
    ...site,
    location: "Poland",
    description: "SKYT, Junior Full Stack Developer. I build websites and apps, from the interface to the backend. Creator of anime.surf.",
    availability: "Looking for interesting projects",
    footer: { ...site.footer, note: "Built with Next.js out of boredom." },
  },

  sections: [
    { key: "about", id: "about", label: "About" },
    { key: "projects", id: "projects", label: "Projects" },
    { key: "services", id: "services", label: "What I do" },
    { key: "skills", id: "skills", label: "Skills" },
    { key: "experience", id: "timeline", label: "Timeline" },
    { key: "now", id: "now", label: "Now" },
    { key: "personal", id: "off-duty", label: "Off duty" },
    { key: "contact", id: "contact", label: "Contact" },
  ],

  hero: {
    hello: "Hi, I'm SKYT",
    lead: "I build",
    words: ["websites.", "apps.", "APIs.", "backends."],
    srLead: "websites and apps.",
    tagline: "Still learning, but I think I'm doing all right. Frontend, backend, database, deployment.",
  },

  about: {
    statement:
      "SKYT {eye} is Sebastian in real life. I'm still a junior, so I'm always learning, but I like making things: from the interface, {switch} through the API and database, {base} to keeping it all {pulse} running in production.",
    things: { eye: "An eye that follows you", switch: "Switch theme", base: "Database", pulse: "The server's pulse" },
    text:
      "Mostly I work in React / Next.js and Node.js, and I write desktop apps in Rust. On top of that: databases, proxies, servers, deployment. Everything an app needs to run.",
    stats: [
      { value: "4", label: "working projects of my own" },
      { value: "10+", label: "completed projects" },
      { value: "500+", label: "hours of learning" },
      { value: "1000+", label: "hours of coding" },
    ],
  },

  services: {
    title: "From interface to server.",
    kicker: "Everything an app needs to run.",
    items: [
      { title: "Websites", text: "From the interface to a finished, working site. Usually in React and Next.js.", tags: ["Next.js", "React", "Tailwind CSS"] },
      { title: "Web apps", text: "Interactive apps where the front end and back end work together.", tags: ["TypeScript", "Redux", "Framer Motion"] },
      { title: "Desktop apps", text: "Light, native programs for Windows, macOS and Linux. No browser inside.", tags: ["Rust", "GPUI", "Tokio"] },
      { title: "APIs and backend", text: "The server and API that connect an app to its data.", tags: ["Node.js", "Express", "GraphQL", "tRPC"] },
      { title: "Databases and deployment", text: "Databases, proxies, servers and deployment. Also what happens after launch.", tags: ["PostgreSQL", "Prisma", "Caddy", "Cloudflare"] },
    ],
  },

  projects: {
    title: "Things that work.",
    lead: {
      ...plProjects.lead,
      year: "since 03.2025",
      statusLabel: building,
      role: "Anime platform",
      description: "A site for watching anime, packed with features. There are so many that it's easier to just try it. It keeps growing, with new features added regularly.",
      facts: [
        { label: "Role", value: "Owner & Maintainer" },
        { label: "Started", value: "March 2025" },
        { label: "Formerly", value: "AniWorld.pl" },
        { label: "First version", value: "In 3 days" },
      ],
    },
    others: [
      {
        index: "02", year: "since 08.2026", title: "xDrives", slug: "xdrives", status: "building", statusLabel: building,
        role: "Remote drives, like local ones",
        description: "Servers and cloud storage as regular drives on your computer. Open source, no ads, no tracking.",
        stack: ["Rust", "GPUI", "SMB", "FUSE"],
      },
      {
        index: "03", year: "since 12.2026", title: "Oxytone", slug: "oxytone", status: "building", statusLabel: building,
        role: "A lightweight Spotify client",
        description: "Formerly Rustify. The same music, a fraction of the memory. Runs on Windows, Linux and macOS, open source.",
        stack: ["Rust", "GPUI", "Tokio"],
      },
      {
        index: "04", year: "since 12.2026", title: "Riffle", slug: "riffle", status: "building", statusLabel: building,
        role: "A lightweight Apple Music client",
        description: "Black and white, native, for Windows. Apple's official player handles the music. Open source.",
        stack: ["Rust", "GPUI", "WebView2"],
      },
    ],
  },

  skills: {
    title: "Everyday tools.",
    lead: "Pick an icon and I'll show you where I use it.",
    words: { all: "Everything", filter: "Field", list: "Technologies", made: "Used in", offer: "I use it for", near: "From the same field" },
    groups: [
      { name: "Frontend", items: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Framer Motion", "Redux", "Shadcn/UI"] },
      { name: "Backend", items: ["Node.js", "Express", "Axios", "GraphQL", "tRPC", "Python", "C++"] },
      { name: "Desktop apps", items: ["Rust", "GPUI", "Tokio"] },
      { name: "Databases", items: ["PostgreSQL", "MariaDB", "MongoDB", "Redis", "Prisma"] },
      { name: "DevOps and cloud", items: ["Caddy", "Cloudflare", "Windows Server", "Linux"] },
    ],
  },

  experience: {
    title: "Step by step.",
    lead: "I've worked on a lot of projects, from websites to FiveM servers. Too many to list, but these four have a date.",
    years: [
      {
        year: "2025",
        stops: [
          {
            date: "March 2025",
            entries: [
              {
                title: "anime.surf", slug: "anime-surf", role: "Owner & Maintainer",
                text: "Formerly AniWorld.pl. I started it basically out of boredom, and the first version took 3 days. It has taught me a lot and I'm still building it.",
              },
            ],
          },
        ],
      },
      {
        year: "2026",
        stops: [
          {
            date: "August 2026",
            entries: [
              {
                title: "xDrives", slug: "xdrives", role: "Remote drives, like local ones",
                text: "The first version came out at the end of August. In December I rewrote it from scratch: one native file for Windows, macOS and Linux, with no drivers to install.",
              },
            ],
          },
          {
            date: "December 2026",
            entries: [
              {
                title: "Oxytone", slug: "oxytone", role: "A lightweight Spotify client",
                text: "It started as Rustify. Three weeks later it got a new name, a new look and a playback engine of its own.",
              },
              {
                title: "Riffle", slug: "riffle", role: "A lightweight Apple Music client",
                text: "After Spotify came Apple Music. The interface is native, and Apple's official player handles the music.",
              },
            ],
          },
        ],
      },
    ],
  },

  now: {
    title: "Still learning.",
    kicker: "I'm still a junior, so I'm always learning. But I like making things, and I think I'm doing all right.",
    items: [
      { label: "Building", title: "anime.surf", text: "It keeps growing, and I add new features regularly." },
      { label: "Day to day", title: "React / Next.js and Node.js", text: "Where I spend most of my time, though not all I can do." },
      { label: "Looking for", title: "Interesting projects and people", text: "Websites, apps, APIs, databases and deployment. Email or Discord." },
    ],
  },

  personal: {
    title: "Off duty.",
    lead: "Away from code I love games, watching anime, walks with my German Shepherd and plenty of other things.",
    text: "Discord is the easiest way to reach me. Below you can see live whether I'm around and what I'm listening to.",
    interests: ["Games", "Anime", "Walks with my German Shepherd"],
  },

  contact: {
    lead: "I'm looking for interesting projects and people to work with. Email or Discord, I usually reply within a day.",
    title: "Say hi",
  },

  home: { seeProjects: "See projects", writeToMe: "Write to me", write: "Write" },

  // Ukryta niespodzianka zostaje po polsku.
  easterEgg: {
    heartLabel: "Heart", question: "Czy nazywasz się Gabi?", yes: "Tak", no: "Nie", message: "Kocham Cię", note: "Dla Gabi", close: "Zamknij",
  },
};
