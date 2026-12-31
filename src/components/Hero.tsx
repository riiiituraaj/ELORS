"use client";

import { useRef, useState, type PointerEvent } from "react";
import { ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import { productIds, products, productStatus, type ProductId } from "@/data/products";
import { Action, Artwork, count, IconButton, Label } from "./ui";

const slides = ["ribbon", ...productIds] as const;

export function Hero() {
  const [index, set] = useState(0);
  const id = slides[index];
  const stage = useRef<HTMLDivElement>(null);
  function respond(e: PointerEvent<HTMLElement>) {
    if (
      e.pointerType !== "mouse" ||
      !stage.current ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const { width, height, left, top } = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - left) / width - 0.5,
      y = (e.clientY - top) / height - 0.5;
    stage.current.style.transform =
      "perspective(1100px) translate3d(" +
      x * 14 +
      "px," +
      y * 11 +
      "px,0) rotateY(" +
      x * 5 +
      "deg) rotateX(" +
      -y * 4 +
      "deg)";
  }

  return (
    <section
      className="hero"
      aria-label="ELORS highlights"
      onPointerMove={respond}
      onPointerLeave={() => {
        if (stage.current) stage.current.style.transform = "";
      }}
    >
      <div className="hero-stage wrap">
        <div className="hero-object">
          <div className="sculpture" ref={stage}>
            <Artwork key={id} id={id} eager />
          </div>
        </div>
        <div className="hero-content" aria-live="polite" aria-atomic="true">
          {id === "ribbon" ? (
            <div className="hero-copy" key="intro">
              <h1>
                <span>Intelligence.</span>{" "}
                <span>
                  <em>Without Boundaries.</em>
                </span>
              </h1>
              <p>A single platform to think, create, automate and get things done across your world.</p>
              <div className="row">
                <Action href="/get-started">Get Started</Action>
                <Action glass arrow={false} href="#ecosystem">
                  Explore the Ecosystem
                </Action>
              </div>
            </div>
          ) : (
            <ProductSlide key={id} id={id} />
          )}
        </div>
        <div className="hero-base">
          <a href="#introduction" className="discover micro">
            <span>
              <ArrowDown size={17} />
            </span>
            Scroll to explore
          </a>
          <div className="slide-tools">
            <div className="counter micro" aria-label={"Highlight " + (index + 1) + " of " + slides.length}>
              {count(index + 1)}
              <span>
                <i style={{ width: ((index + 1) / slides.length) * 100 + "%" }} />
              </span>
              <b>{count(slides.length)}</b>
            </div>
            <IconButton
              label="Previous highlight"
              onClick={() => set((index + slides.length - 1) % slides.length)}
            >
              <ArrowLeft />
            </IconButton>
            <IconButton label="Next highlight" onClick={() => set((index + 1) % slides.length)}>
              <ArrowRight />
            </IconButton>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProductSlide({ id }: { id: ProductId }) {
  return (
    <div className="hero-copy highlight">
      <Label>{productStatus(id)}</Label>
      <h1>
        ELORS <em>{products[id].name.slice(6)}</em>
      </h1>
      <p>{products[id].description}</p>
      <div className="row">
        <Action href={"/products/" + id}>Explore {products[id].name}</Action>
      </div>
    </div>
  );
}
