import { Action, Artwork, Emblem, Label } from "./ui";
import { Plus } from "lucide-react";

export function Introduction() {
  return (
    <section className="intro section" id="introduction">
      <div className="wrap">
        <div data-reveal>
          <div data-line>
            <Label>Introducing ELORS</Label>
          </div>
          <h2 data-line>
            A different kind <br />
            of <em>intelligence.</em>
          </h2>
        </div>
        <div className="manifesto" data-reveal>
          <p>
            Between an idea and a finished task, there’s a lot to carry. The people involved. The decisions
            you’ve made. The details you always have to repeat.
          </p>
          <p>
            We’re designing ELORS to remember the context you choose, coordinate specialised agents and take
            the next step with your permission.
          </p>
        </div>
      </div>
    </section>
  );
}

export function Trust() {
  const principles = [
    [
      "Permissions you can change",
      "Choose which accounts to connect, what each agent may read and what it can do. The design calls for limited access that you can inspect and revoke at any time.",
    ],
    [
      "A say in what stays",
      "Review a saved preference, edit it or remove it. Keeping a memory for future work should be a decision you can revisit.",
    ],
    [
      "Approval before action",
      "Sending a message, placing a booking or moving money should require a clear preview. A spending limit sets a ceiling. It never grants permission to pay.",
    ],
    [
      "A visible history",
      "See the steps an agent proposed, the permissions it used and the outcome. When a connected service supports reversing a change, the history should offer that option.",
    ],
  ];
  return (
    <section className="trust section" id="trust">
      <div className="wrap split">
        <div data-reveal>
          <div data-line>
            <Label>Privacy and trust · Design principles</Label>
          </div>
          <h2 data-line>
            Intelligence should work for you. <em>Not against you.</em>
          </h2>
        </div>
        <div className="principles" data-reveal>
          {principles.map(([title, text], i) => (
            <details key={title} open={i === 0}>
              <summary>
                {title}
                <Plus size={20} />
              </summary>
              <p>{text}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomeReveal({ dedicated = false }: { dedicated?: boolean }) {
  const Heading = dedicated ? "h1" : "h2";
  return (
    <section className={"home-reveal" + (dedicated ? " dedicated" : "")} id="beyond">
      <div className="wrap">
        <div className="home-image" data-reveal={dedicated ? undefined : ""}>
          <Artwork id="home" eager={dedicated} />
        </div>
        <div className="home-copy" data-reveal={dedicated ? undefined : ""}>
          <div data-line>
            <Label>
              {dedicated ? "ELORS Home" : "Beyond the screen"} <span>Coming soon</span>
            </Label>
          </div>
          <Heading data-line>
            ELORS <em>Home</em>
          </Heading>
          <p data-line>Intelligence, with a place in your home.</p>
          <div className="row" data-line>
            <Action href={dedicated ? "/get-started?product=home" : "/products/home"}>
              {dedicated ? "Early access" : "Discover Home"}
            </Action>
            <Action glass arrow={false} href="#assembly">
              Explore in 3D
            </Action>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Closing({ product }: { product?: string }) {
  return (
    <section className="closing section">
      <div className="wrap" data-reveal>
        <div data-line>
          <Emblem />
        </div>
        <h2 data-line>
          The future should
          <br /> feel <em>effortless.</em>
        </h2>
        <p data-line>One intelligence. Countless possibilities.</p>
        <div data-line>
          <Action href={"/get-started" + (product ? "?product=" + product : "")}>
            {product ? "Early access" : "Get Started"}
          </Action>
        </div>
      </div>
    </section>
  );
}
