"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Brand } from "./ui";

export function Welcome() {
  const skip = () => {
    delete document.documentElement.dataset.intro;
  };
  useEffect(() => {
    if (!document.documentElement.dataset.intro) return;
    const scroll = () => {
      if (window.scrollY > 4) skip();
    };
    const controller = new AbortController();
    const { signal } = controller;
    const timer = window.setTimeout(() => controller.abort(), 2300);
    window.addEventListener("keydown", skip, { signal });
    window.addEventListener("scroll", scroll, { passive: true, signal });
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);
  return (
    <div className="welcome">
      <Brand />
      <button className="micro" onClick={skip}>
        Skip intro
      </button>
    </div>
  );
}

// Reveal only on entry. Without JS or if the animation library fails, all copy stays visible.
export function Motion() {
  const path = usePathname();
  useEffect(() => {
    let disposed = false;
    let stop: (() => void) | undefined;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    async function setup() {
      stop?.();
      if (motion.matches) return;
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (disposed || motion.matches) return;
      gsap.registerPlugin(ScrollTrigger);
      const context = gsap.context(() => {
        // Native scrolling sets the playhead. The 3D viewer owns its own progress separately.
        const media = gsap.matchMedia();
        media.add("(min-width: 901px)", () => {
          const hero = document.querySelector<HTMLElement>(".hero-object");
          if (hero)
            gsap.to(hero, {
              yPercent: 8,
              opacity: 0.28,
              ease: "none",
              scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom 12%", scrub: true },
            });
          const launch = document.querySelector(".home-reveal:not(.dedicated)");
          if (launch)
            gsap.fromTo(
              launch.querySelector("img"),
              { scale: 0.85, yPercent: 7, filter: "brightness(.35)" },
              {
                scale: 1,
                yPercent: 0,
                filter: "brightness(1)",
                ease: "power1.out",
                scrollTrigger: { trigger: launch, start: "top 95%", end: "center 55%", scrub: 0.35 },
              },
            );
          const closing = document.querySelector(".closing .emblem");
          if (closing)
            gsap.from(closing, {
              scale: 0.74,
              ease: "none",
              scrollTrigger: { trigger: closing, start: "top bottom", end: "top center", scrub: true },
            });
        });
        return () => media.revert();
      });
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            observer.unobserve(entry.target);
            if (entry.boundingClientRect.top < 32) continue;
            context.add(() => {
              const stagger = entry.target.querySelectorAll(":scope > [data-line]");
              gsap.from(stagger.length ? stagger : entry.target, {
                opacity: 0,
                y: stagger.length ? 38 : 22,
                duration: 0.85,
                stagger: 0.095,
                ease: "power3.out",
                clearProps: "transform,opacity",
              });
            });
          }
        },
        { rootMargin: "0px 0px 4% 0px" },
      );
      document.querySelectorAll("[data-reveal]").forEach((node) => observer.observe(node));
      stop = () => {
        observer.disconnect();
        context.revert();
      };
    }
    setup();
    motion.addEventListener("change", setup);
    return () => {
      disposed = true;
      stop?.();
      motion.removeEventListener("change", setup);
    };
  }, [path]);
  return null;
}
