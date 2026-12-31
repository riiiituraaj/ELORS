export const productIds = ["one", "studio", "wallet", "home"] as const;
export type ProductId = (typeof productIds)[number];

export interface Product {
  name: string;
  title: string;
  description: string;
  artwork: string;
  features: [string, string][];
}

export const products: Record<ProductId, Product> = {
  one: {
    name: "ELORS One",
    title: "Personal intelligence.",
    description:
      "A place to think through decisions, remember the details and turn a conversation into a plan.",
    artwork: "A polished silver sphere wrapped around an obsidian core",
    features: [
      [
        "Context that travels",
        "Keep a preference, a date or a decision with a project. Choose what One can remember for the next conversation.",
      ],
      [
        "Research in parallel",
        "Ask specialised agents to compare routes and places to stay while another checks the timing against your calendar.",
      ],
      [
        "The last word",
        "Inspect the proposed itinerary, the sources behind it and any action that needs your approval.",
      ],
    ],
  },
  studio: {
    name: "ELORS Studio",
    title: "A connected workspace.",
    description:
      "Take a single idea from notes to documents, spreadsheets, presentations, design and media.",
    artwork: "Three floating layers of silver and smoked optical glass",
    features: [
      [
        "Start with the source",
        "Bring a brief and a table of figures together. Pull the key decisions into an outline you can edit.",
      ],
      [
        "Change the format",
        "Turn that outline into speaker notes, a presentation or a one-page brief without rebuilding the argument.",
      ],
      [
        "Review together",
        "Check the numbers against the original sheet and choose which version to share, and with whom.",
      ],
    ],
  },
  wallet: {
    name: "ELORS Wallet",
    title: "Clarity before payment.",
    description: "Understand transactions, set spending limits and review the details before money moves.",
    artwork: "A satin platinum payment card above an engraved graphite card, concept illustration",
    features: [
      [
        "See the pattern",
        "Group expenses by project or purpose and see which recurring costs changed this month.",
      ],
      [
        "Set boundaries",
        "Choose a limit for a particular task. A request outside that limit would stop at review.",
      ],
      [
        "Confirm the details",
        "Check the recipient, amount and reason before a payment. A history would keep each decision visible.",
      ],
    ],
  },
  home: {
    name: "ELORS Home",
    title: "Your intelligent home companion.",
    description:
      "A compact AI hub designed to bring voice interaction, intelligence and connected experiences into your everyday environment.",
    artwork:
      "ELORS Home prototype with a silver enclosure, black landscape display and lower speaker grille",
    features: [
      [
        "Speak naturally",
        "Ask for the next event on your calendar while you have your hands full. A microphone and small speaker would handle the conversation.",
      ],
      [
        "See the answer",
        "A 3.5-inch landscape display puts a reminder, device state or request for approval in view.",
      ],
      [
        "Choose what connects",
        "Give a room access to a particular light or routine. Review the change on the display and revoke access when you choose.",
      ],
    ],
  },
};
export const productStatus = (id: ProductId) => (id === "home" ? "Coming soon" : "Planned");
