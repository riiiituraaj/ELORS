export const parts = {
  shell: [
    "Outer enclosure",
    "The proposed 150 × 110 × 68 mm shell is a rounded rectangular sleeve, sized for a landscape display. The silver finish represents a printed enclosure.",
  ],
  mounts: [
    "Mounting brackets",
    "Internal rails and standoffs support the electronics. Their hole pattern depends on the final boards and speaker.",
  ],
  brain: [
    "ESP32-S3 board",
    "The proposed controller handles local inputs, Wi-Fi and communication with the display. Board dimensions and connectors are illustrative.",
  ],
  speaker: [
    "Speaker and grille",
    "A small amplified speaker sits behind a separate lower grille. Its size and acoustic clearance still need testing.",
  ],
  mic: [
    "Microphone module",
    "A front-facing microphone picks up voice input through the lower panel. Placement needs to be tested for speaker interference.",
  ],
  pcb: [
    "Display PCB",
    "A separate carrier would connect the landscape display to the controller. The new module needs independent fit and compatibility checks.",
  ],
  display: [
    "3.5-inch display",
    "A landscape panel for short answers, status and approvals. The illuminated interface is a design study.",
  ],
  bezel: [
    "Front bezel",
    "A dark trim around the screen can be made from printed material or black acrylic. The opening follows the proposed active display area.",
  ],
  rear: [
    "Rear service cover",
    "The rear panel leaves space for ventilation and USB-C power. Removing it would allow access for servicing.",
  ],
  fasteners: [
    "Fasteners",
    "Screw-fastened construction allows the enclosure to be reopened. The final length and position of each screw depend on fit tests.",
  ],
} as const;
export type Part = keyof typeof parts;

export const stages = [
  [
    "The enclosure",
    "A printable platinum-finish shell sets the footprint. Internal brackets leave the front open for assembly.",
    "shell",
  ],
  [
    "The brain",
    "The proposed ESP32-S3 board settles onto the internal mounts, leaving room for the display and audio modules.",
    "brain",
  ],
  [
    "The sound",
    "A speaker and microphone take their positions along the lower edge, behind a removable grille.",
    "speaker",
  ],
  [
    "The display",
    "The display board, 3.5-inch landscape panel and black bezel align with the front of the enclosure.",
    "display",
  ],
  [
    "The rear cover",
    "The vented service panel closes over the electronics. Four screws secure the back around the power port.",
    "rear",
  ],
  [
    "Activation",
    "The display wakes up. Rotate the finished concept to inspect the screen, speaker grille and service cover.",
    "display",
  ],
] as const;

export type Pose = {
  progress: number;
  x: number;
  y: number;
  zoom: number;
  reduced: boolean;
  draw: () => void;
};
