"use client";
import { useState } from "react";
import { ArrowRight, CalendarDays, LampDesk, RotateCcw, ShieldCheck, FileText } from "lucide-react";
import { products, productIds, type ProductId } from "@/data/products";
import { Emblem, IconButton, Label } from "./ui";

const scenarios = {
  one: [
    "Organise my morning.",
    "A project review is fixed for 10 am. Choose when to make room for a focused hour.",
  ],
  studio: [
    "Turn notes into a brief.",
    "Edit the sample project details and see how the same information reads in two different formats.",
  ],
  wallet: [
    "Check a planned expense.",
    "A proposed booking costs ₹9,600. Adjust the sample spending limit to see what would require attention.",
  ],
  home: [
    "Set the reading light.",
    "Choose a new brightness for the desk lamp. Preview the room before applying the change in this simulation.",
  ],
};

function Schedule() {
  const [early, set] = useState(true);
  return (
    <>
      <div className="sample-title">
        <CalendarDays />
        Monday, 14 June
      </div>
      <div className="segmented">
        {["Start early", "Start later"].map((x, i) => (
          <button key={x} aria-pressed={early === (i === 0)} onClick={() => set(i === 0)}>
            {x}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {(early
          ? [
              ["08:30", "Focus time"],
              ["10:00", "Project review"],
              ["11:00", "Read notes"],
            ]
          : [
              ["09:30", "Read notes"],
              ["10:00", "Project review"],
              ["11:00", "Focus time"],
            ]
        ).map(([time, label]) => (
          <div className={"slot" + (label === "Focus time" ? " priority" : "")} key={time + label}>
            <span>{time}</span>
            {label}
          </div>
        ))}
      </div>
    </>
  );
}
function Brief() {
  const [title, setTitle] = useState("Summer exhibition");
  const [task, setTask] = useState("Confirm the gallery layout");
  const [slide, setSlide] = useState(false);
  return (
    <>
      <div className="sample-title">
        <FileText />
        Project notes
      </div>
      <div className="fields">
        <label>
          Project
          <input maxLength={44} value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label>
          Next step
          <input maxLength={60} value={task} onChange={(e) => setTask(e.target.value)} />
        </label>
      </div>
      <div className="segmented">
        {["Brief", "Slide"].map((text, i) => (
          <button key={text} aria-pressed={slide === !!i} onClick={() => setSlide(!!i)}>
            {text}
          </button>
        ))}
      </div>
      <div className={"draft" + (slide ? " slide" : "")} aria-live="polite">
        {slide ? (
          <>
            <div className="micro">01 / Next step</div>
            <strong>{title || "Untitled project"}</strong>
            {task || "To be decided"}
          </>
        ) : (
          <>
            <strong>{title || "Untitled project"} · Weekly brief</strong>
            <p>
              We’re preparing for the next design review. Our priority this week is to{" "}
              {task.trim()
                ? task[0].toLowerCase() + task.slice(1).replace(/\.$/, "")
                : "agree on the next step"}
              .
            </p>
          </>
        )}
      </div>
    </>
  );
}
function Budget() {
  const [limit, set] = useState(9000);
  const [review, open] = useState(false);
  const rupees = (value: number) => "₹" + value.toLocaleString("en-IN");
  return (
    <>
      <div className="sample-title">
        <ShieldCheck />
        Travel budget
      </div>
      <label className="slider-label">
        Spending limit <strong>{rupees(limit)}</strong>
        <input
          type="range"
          min={5000}
          max={15000}
          step={100}
          value={limit}
          onChange={(e) => {
            set(+e.target.value);
            open(false);
          }}
        />
      </label>
      <div className="limit" aria-hidden="true">
        <i style={{ width: Math.min(100, 960000 / limit) + "%" }} />
      </div>
      <p role="status">
        {limit < 9600
          ? rupees(9600 - limit) + " over the limit. Review paused."
          : "Within the limit. Explicit approval would still be required."}
      </p>
      <button
        className="button glass compact"
        disabled={limit < 9600}
        onClick={() => open(!review)}
        aria-expanded={review}
      >
        {review ? "Hide details" : "Review details"}
      </button>
      {review && (
        <div className="draft appear">
          Rail · ₹2,600 &nbsp; + &nbsp; Stay · ₹7,000<p>No payment can be made here.</p>
        </div>
      )}
    </>
  );
}
function Lamp() {
  const [value, set] = useState(70);
  const [applied, apply] = useState(25);
  return (
    <>
      <div className="sample-title">
        <LampDesk />
        Reading light
      </div>
      <div
        className="lamp"
        style={{
          background:
            "radial-gradient(ellipse at 50% 100%,rgba(237,233,225," + value / 110 + "),transparent 68%)",
        }}
      >
        <LampDesk size={74} strokeWidth={1} />
      </div>
      <label className="slider-label">
        Preview <strong>{value}%</strong>
        <input type="range" min="0" max="100" value={value} onChange={(e) => set(+e.target.value)} />
      </label>
      <div className="row">
        <button className="button metal compact" disabled={applied === value} onClick={() => apply(value)}>
          Apply to demo
        </button>
        <span role="status">Demo lamp · {applied}%</span>
      </div>
    </>
  );
}

const examples = { one: Schedule, studio: Brief, wallet: Budget, home: Lamp };

export function Demonstration({ product }: { product?: ProductId }) {
  const [active, select] = useState(product || "one");
  const [iteration, reset] = useState(0);
  const Example = examples[active];
  return (
    <section className="demo section" id="experience">
      <div className="wrap split">
        <div data-reveal>
          <Label>Experience {product ? products[product].name : "ELORS"}</Label>
          <h2>{scenarios[active][0]}</h2>
          <p>{scenarios[active][1]}</p>
          {!product && (
            <div className="choices">
              {productIds.map((id) => (
                <button key={id} aria-pressed={active === id} onClick={() => select(id)}>
                  {products[id].name.slice(6)}
                  {id === active && <ArrowRight size={16} />}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="sample panel" data-reveal>
          <div className="sample-top">
            <Emblem />
            <span className="micro">Demo · Sample data</span>
            <IconButton label="Reset demo" onClick={() => reset(iteration + 1)}>
              <RotateCcw />
            </IconButton>
          </div>
          <div key={active + iteration} className="appear">
            <Example />
          </div>
          <small>Simulation only. No accounts or devices are connected.</small>
        </div>
      </div>
    </section>
  );
}
