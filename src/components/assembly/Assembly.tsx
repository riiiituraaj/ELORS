"use client";

import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type PointerEvent,
  type KeyboardEvent,
} from "react";
import { ArrowLeft, ArrowRight, Boxes, Minus, Plus, RotateCcw, X } from "lucide-react";
import { count, IconButton, Label, LoadingMark } from "../ui";
import { parts, stages, type Part, type Pose } from "./parts";

const Scene = lazy(() => import("./Scene"));
class SceneBoundary extends Component<{ children: ReactNode; fail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const stickyTop = () =>
  parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav")) || 70;

export function Assembly() {
  const rail = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const state = useRef<Pose>({ progress: 0, x: 0, y: 0, zoom: 1, draw: () => {}, reduced: false });
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const [stage, setStage] = useState(0);
  const [selected, select] = useState<Part>("shell");
  const [mount, setMount] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [ready, setReady] = useState(false);
  const [manual, setManual] = useState(false);
  const fail = useCallback(() => setFallback(true), []);
  const loaded = useCallback(() => setReady(true), []);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce), (max-height: 620px)");
    function update() {
      setManual(media.matches);
      state.current.reduced = media.matches;
      state.current.draw();
    }
    update();
    media.addEventListener("change", update);
    const observe = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observe.disconnect();
        try {
          const gl = document.createElement("canvas").getContext("webgl2");
          if (gl) {
            gl.getExtension("WEBGL_lose_context")?.loseContext();
            setMount(true);
          } else fail();
        } catch {
          fail();
        }
      },
      { rootMargin: "340px 0px" },
    );
    observe.observe(rail.current!);
    return () => {
      observe.disconnect();
      media.removeEventListener("change", update);
    };
  }, [fail]);

  const independent = manual || fallback;
  useEffect(() => {
    if (independent) {
      state.current.progress = Math.round(state.current.progress);
      state.current.draw();
      return;
    }
    const section = rail.current!,
      viewport = frame.current!;
    function onScroll() {
      const rect = section.getBoundingClientRect();
      const distance = rect.height - viewport.offsetHeight;
      if (distance <= 0) return;
      const fraction = clamp((Math.min(70, stickyTop()) - rect.top) / distance, 0, 1);
      const pose = state.current;
      if (Math.abs(pose.progress - 5 * fraction) < 0.00001) return;
      pose.progress = 5 * fraction;
      setStage(Math.round(pose.progress));
      pose.draw();
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [independent]);

  function go(index: number) {
    const target = clamp(index, 0, 5);
    if (independent) {
      state.current.progress = target;
      setStage(target);
      state.current.draw();
    } else {
      const section = rail.current!,
        viewport = frame.current!;
      const height = section.offsetHeight - viewport.offsetHeight;
      const start = section.getBoundingClientRect().top + scrollY - Math.min(70, stickyTop());
      window.scrollTo({ top: start + (height * target) / 5, behavior: "smooth" });
    }
  }
  function inspect(id: Part) {
    select(id);
    dialog.current?.showModal();
  }
  function rotate(x: number, y: number) {
    const pose = state.current;
    pose.y += x;
    pose.x = clamp(pose.x + y, -1.34, 1.34);
    pose.draw();
  }
  function zoom(amount: number) {
    const pose = state.current;
    pose.zoom = clamp(pose.zoom + amount, 0.65, 1.65);
    pose.draw();
  }
  function reset() {
    Object.assign(state.current, { x: 0, y: 0, zoom: 1 });
    state.current.draw();
  }
  function pointerDown(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0 || fallback) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  }
  function pointerMove(e: PointerEvent<HTMLDivElement>) {
    const from = drag.current;
    if (!from || from.id !== e.pointerId) return;
    rotate((e.clientX - from.x) * 0.011, (e.clientY - from.y) * 0.011);
    from.x = e.clientX;
    from.y = e.clientY;
  }
  function keys(e: KeyboardEvent<HTMLDivElement>) {
    switch (e.key) {
      case "ArrowLeft":
        rotate(-0.22, 0);
        break;
      case "ArrowRight":
        rotate(0.22, 0);
        break;
      case "ArrowUp":
        rotate(0, -0.15);
        break;
      case "ArrowDown":
        rotate(0, 0.15);
        break;
      case "+":
      case "=":
        zoom(0.12);
        break;
      case "-":
        zoom(-0.12);
        break;
      case "Home":
        reset();
        break;
      case "Enter":
        inspect(stages[stage][2]);
        break;
      default:
        return;
    }
    e.preventDefault();
  }

  return (
    <section
      id="assembly"
      ref={rail}
      className={"assembly" + (independent ? " manual" : "")}
      aria-label="Assemble ELORS Home"
    >
      <div className="assembly-frame" ref={frame}>
        <div className="assembly-inner wrap">
          <div className="assembly-top">
            <Label>Inside ELORS Home</Label>
            <span className="micro">Concept model</span>
          </div>
          <div className="assembly-main">
            <div className="stage-info">
              <div aria-live="polite">
                <div className="micro">Stage {count(stage + 1)} / 06</div>
                <h2 key={stage} className="appear">
                  {stages[stage][0]}
                </h2>
                <p>{stages[stage][1]}</p>
              </div>
              <div className="row">
                <IconButton label="Previous stage" disabled={stage === 0} onClick={() => go(stage - 1)}>
                  <ArrowLeft />
                </IconButton>
                <IconButton label="Next stage" disabled={stage === 5} onClick={() => go(stage + 1)}>
                  <ArrowRight />
                </IconButton>
                <button className="button glass compact" onClick={() => inspect(stages[stage][2])}>
                  <Boxes size={17} />
                  Components
                </button>
              </div>
            </div>
            <div className="viewer">
              <div
                className={"model" + (fallback ? " still" : "")}
                role={fallback ? undefined : "group"}
                tabIndex={fallback ? undefined : 0}
                aria-label={
                  fallback
                    ? undefined
                    : "Interactive 3D model. Arrow keys rotate, plus and minus zoom, Home resets the view, Enter shows components."
                }
                onPointerDown={pointerDown}
                onPointerMove={pointerMove}
                onPointerUp={() => (drag.current = null)}
                onPointerCancel={() => (drag.current = null)}
                onKeyDown={fallback ? undefined : keys}
              >
                {fallback ? (
                  <img
                    alt={"ELORS Home concept · " + stages[stage][0]}
                    width="800"
                    height="800"
                    src={stage === 5 ? "/art/home.webp" : "/art/stage-" + stage + ".webp"}
                  />
                ) : (
                  <>
                    {!ready && <LoadingMark />}
                    {mount && (
                      <SceneBoundary fail={fail}>
                        <Suspense fallback={null}>
                          <Scene pose={state.current} inspect={inspect} fail={fail} ready={loaded} />
                        </Suspense>
                      </SceneBoundary>
                    )}
                  </>
                )}
              </div>
              <div className="model-tools">
                {fallback ? (
                  <span className="micro">Illustrated view · 3D unavailable</span>
                ) : (
                  <>
                    <span>Drag to rotate · Select a part</span>
                    <IconButton label="Zoom out" onClick={() => zoom(-0.12)}>
                      <Minus />
                    </IconButton>
                    <IconButton label="Zoom in" onClick={() => zoom(0.12)}>
                      <Plus />
                    </IconButton>
                    <IconButton label="Reset view" onClick={reset}>
                      <RotateCcw />
                    </IconButton>
                  </>
                )}
              </div>
            </div>
          </div>
          <nav className="timeline" aria-label="Assembly stages">
            {stages.map(([name], i) => (
              <button key={name} aria-current={i === stage ? "step" : undefined} onClick={() => go(i)}>
                <span className="micro">{count(i + 1)}</span> <span>{name}</span>
              </button>
            ))}
          </nav>
          <div className="assembly-note">
            <span>{independent ? "Choose a stage" : "Scroll to assemble"}</span>
            <span>Illustrative fit · Dimensions unverified</span>
          </div>
        </div>
      </div>
      <dialog
        ref={dialog}
        className="parts-dialog panel"
        aria-labelledby="parts-title"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div>
          <div className="row">
            <h3 id="parts-title">Components</h3>
            <IconButton label="Close components" onClick={() => dialog.current?.close()}>
              <X />
            </IconButton>
          </div>
          <div className="parts-list">
            {(Object.keys(parts) as Part[]).map((key) => (
              <button key={key} onClick={() => select(key)} aria-pressed={selected === key}>
                {parts[key][0]}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            <h4>{parts[selected][0]}</h4>
            <p>{parts[selected][1]}</p>
          </div>
        </div>
      </dialog>
    </section>
  );
}
