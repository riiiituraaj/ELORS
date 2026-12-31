"use client";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  RotateCcw,
  TrainFront,
  MapPin,
  Clock3,
  ShieldCheck,
  Bookmark,
  Route,
  NotebookPen,
  Search,
} from "lucide-react";
import { count, IconButton, Label, Emblem } from "./ui";

const steps = [
  {
    title: "Understand the request",
    symbol: Bookmark,
    description:
      "One picks up the dates and the budget. A preference saved with permission helps narrow the search.",
    rows: ["Saturday → Sunday", "Two travellers · ₹12,000 limit", "Saved preference · Travel by train"],
  },
  {
    title: "Compare the options",
    symbol: Search,
    description:
      "A rail agent compares departures. A second agent checks room rates against the remaining budget.",
    rows: [
      "06:40 express + garden stay · ₹9,600",
      "08:10 express + city stay · ₹10,800",
      "Both leave Sunday evening free.",
    ],
  },
  {
    title: "Build the itinerary",
    symbol: Route,
    description:
      "The earlier train leaves time for a walk before lunch. One passes the details to Studio for a shared plan.",
    rows: ["Sat 06:40 · Leave Bengaluru", "Sat 11:00 · Palace and garden walk", "Sun 16:30 · Return train"],
  },
  {
    title: "Prepare the handoff",
    symbol: NotebookPen,
    description:
      "Studio drafts a note for your travel companion. A calendar connection could hold the time once you approve.",
    rows: [
      "“Shall we take the early train?”",
      "Itinerary · Two days in Mysuru",
      "Calendar · Two proposed events",
    ],
  },
  {
    title: "Pause for permission",
    symbol: ShieldCheck,
    description:
      "Booking, sending and calendar changes would each require permission. This example stops at the review.",
    rows: ["Rail and stay · ₹9,600 of ₹12,000", "Draft note · Unsent", "No booking or payment made"],
  },
];

export function Intelligence() {
  const [step, setStep] = useState(0);
  const current = steps[step];
  const Symbol = current.symbol;
  return (
    <section className="intelligence section" id="intelligence">
      <div className="wrap split">
        <div data-reveal>
          <Label>ELORS Intelligence</Label>
          <h2>
            From a question
            <br /> to <em>a plan.</em>
          </h2>
          <div className="steps">
            {steps.map(({ title, symbol: Step }, i) => (
              <button key={title} onClick={() => setStep(i)} aria-pressed={i === step}>
                {i < step ? <Check /> : <Step />}
                {title}
              </button>
            ))}
          </div>
        </div>
        <div className="trip panel" data-reveal>
          <div className="micro">
            <Emblem />
            Illustrative workflow
          </div>
          <h3>“Plan a weekend in Mysuru for two, under ₹12,000.”</h3>
          <div className="journey" aria-hidden="true">
            <MapPin />
            <span style={{ flex: step + 0.2 }} />
            <TrainFront />
            <span style={{ flex: 4.2 - step }} />
            <Clock3 />
          </div>
          <div aria-live="polite">
            <div key={step} className="trip-step">
              <h4>
                <Symbol size={18} />
                {current.title}
              </h4>
              <p>{current.description}</p>
              <ul>
                {current.rows.map((row) => (
                  <li key={row}>{row}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="row">
            <span className="micro">Step {count(step + 1)} / 05</span>
            <IconButton label="Previous step" disabled={!step} onClick={() => setStep(step - 1)}>
              <ArrowLeft />
            </IconButton>
            <button className="button compact metal" onClick={() => setStep((step + 1) % steps.length)}>
              {step === 4 ? (
                <>
                  Replay <RotateCcw />
                </>
              ) : (
                <>
                  Next <ArrowRight />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
