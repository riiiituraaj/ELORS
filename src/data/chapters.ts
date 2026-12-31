import { productIds, products, type ProductId } from "./products";

export interface Chapter {
  section: "Solutions" | "Research" | "Company";
  slug: string;
  name: string;
  lead: string;
  title: string;
  body: string;
  product: ProductId;
  extra?: string;
}

export const chapters: Chapter[] = [
  {
    section: "Solutions",
    slug: "personal",
    name: "Personal Intelligence",
    product: "one",
    lead: "Bring your preferences along when the plan changes.",
    title: "A quieter weekend",
    body: "Imagine planning two days away. You have saved a preference for train travel and a short walk to your hotel. One could use those details to narrow the search and show how each option fits. Remove a preference and the next comparison changes with it.",
  },
  {
    section: "Solutions",
    slug: "productivity",
    name: "Productivity",
    product: "studio",
    lead: "Carry an idea from a rough note to a room full of people.",
    title: "One brief, two audiences",
    body: "A project review needs a detailed record for the team and a short presentation for the meeting. Studio would draw from the same notes, highlight missing figures and keep the original material in reach as you edit.",
  },
  {
    section: "Solutions",
    slug: "automation",
    name: "Business Automation",
    product: "wallet",
    lead: "Give recurring work a clear path to review.",
    title: "A monthly expense review",
    body: "Consider a small team comparing recurring costs. An agent could group transactions and bring changes to the budget owner. A new charge or a request above the agreed limit would need a separate decision. Approval to analyse expenses would never stand in for permission to pay.",
  },
  {
    section: "Solutions",
    slug: "developers",
    name: "Developer Intelligence",
    product: "one",
    lead: "Keep the reasons behind a technical decision close to the work.",
    title: "From requirements to a review",
    body: "Ask One to compare two approaches using the project notes you select. A research agent could collect open questions, another could draft a test plan, and you could review both alongside the assumptions that shaped them.",
  },
  {
    section: "Solutions",
    slug: "connected-living",
    name: "Connected Living",
    product: "home",
    lead: "Make everyday routines easy to see and change.",
    title: "A shared room",
    body: "A spoken request to lower the lights could bring up the room, the selected lamp and a preview on Home. A visible confirmation gives everyone in the room a chance to see what is about to change.",
  },
  {
    section: "Research",
    slug: "technology",
    name: "Research & Technology",
    product: "one",
    lead: "How much context does an agent need to be useful?",
    title: "Memory with a purpose",
    body: "A preference for morning trains might be useful for a journey. It has little place in a budget review. One question guiding ELORS is how to keep relevant details close while separating unrelated areas of life.",
    extra:
      "A design worth exploring would let someone inspect the details behind a suggestion, remove one and run the comparison again. The trip demonstration illustrates that idea.",
  },
  {
    section: "Research",
    slug: "engineering",
    name: "Engineering",
    product: "home",
    lead: "What can a simple, serviceable enclosure make possible?",
    title: "Designing for a second assembly",
    body: "Our proposed Home enclosure separates the display, speaker grille and rear cover. A screw-fastened shell gives the prototype a practical route to replacing a component without remaking the entire device.",
    extra:
      "The next mechanical checks concern display clearance, board placement, ventilation and access to USB-C. The interactive model describes a proposed assembly sequence. Final fit remains open.",
  },
  {
    section: "Research",
    slug: "future",
    name: "Future of Intelligence",
    product: "studio",
    lead: "What happens when an idea can travel between tools?",
    title: "The life of a decision",
    body: "A decision might begin in a conversation, change a spreadsheet and end up in a presentation. Each step can lose some of the original reasoning. We want a person reviewing that presentation to be able to trace a figure back to its source.",
    extra:
      "This raises a design question. If access to the spreadsheet changes, what context should follow the presentation? Permissions need to travel just as carefully as content.",
  },
  {
    section: "Company",
    slug: "about",
    name: "About ELORS",
    product: "one",
    lead: "We’re building one intelligence layer for the digital and physical world.",
    title: "Why ELORS",
    body: "People move between conversations, files, accounts and rooms. Work often stalls at the handoff. ELORS brings four product ideas together around that moment, from a personal intelligence platform to a companion for the home.",
    extra:
      "The software families are planned and Home is a hardware prototype. You can explore the design direction here through interactive examples.",
  },
  {
    section: "Company",
    slug: "vision",
    name: "Vision",
    product: "home",
    lead: "One intelligence. Many possibilities.",
    title: "Continuity by choice",
    body: "Imagine asking about tomorrow’s meeting at home. A brief you prepared earlier appears, along with a question you left open. You choose what to bring into the room and which details stay private.",
    extra:
      "That balance guides ELORS. We want context to move easily across tools while the person using them decides where it belongs and when an action can happen.",
  },
  {
    section: "Company",
    slug: "contact",
    name: "Contact",
    product: "one",
    lead: "What would you like to discuss?",
    title: "Get in touch",
    body: "Questions about ELORS, product feedback and general enquiries.",
  },
  {
    section: "Company",
    slug: "careers",
    name: "Careers",
    product: "studio",
    lead: "Work at the intersection of intelligence, design and hardware.",
    title: "No openings listed",
    body: "There are no public roles on this site yet. Future opportunities will appear here with a description of the work, the location and a way to apply.",
  },
];

export const pathOf = (chapter: Chapter) => "/" + chapter.section.toLowerCase() + "/" + chapter.slug;
export const sections = ["Products", "Solutions", "Research", "Company"] as const;
export const directory = [
  ...productIds.map((id) => ({
    group: "Products",
    href: "/products/" + id,
    name: products[id].name,
    text: [products[id].title, products[id].description, ...products[id].features.flat()].join(" "),
  })),
  ...chapters.map((c) => ({
    group: c.section,
    href: pathOf(c),
    name: c.name,
    text: [c.lead, c.title, c.body, c.extra].join(" "),
  })),
  ...[
    ["ELORS", "/", "Intelligence without boundaries"],
    ["The ecosystem", "/#ecosystem", "Product families, One, Studio, Wallet and Home"],
    [
      "ELORS Intelligence",
      "/#intelligence",
      "Trip planning, reasoning, personalisation, research, agents and persistent memory",
    ],
    ["Experience ELORS", "/#experience", "Interactive demonstrations and sample workflows"],
    [
      "Privacy and trust",
      "/#trust",
      "Permissions, approvals, access, financial limits, execution history and privacy",
    ],
    [
      "Assemble ELORS Home",
      "/products/home#assembly",
      "Interactive 3D prototype, ESP32-S3 board, microphone, speaker, enclosure, display, PCB and mounting brackets",
    ],
    ["Get Started", "/get-started", "Early access and product updates"],
    ["Site privacy", "/privacy", "Form data and local storage"],
  ].map(([name, href, text]) => ({ group: "Explore", name, href, text })),
];
