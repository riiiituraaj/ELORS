import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ReactNode, ButtonHTMLAttributes } from "react";
import { products, type ProductId } from "@/data/products";

export function Emblem({ tone = "emblem" }: { tone?: "emblem" | "black" | "white" }) {
  return <img src={"/brand/" + tone + ".svg"} className="emblem" alt="" width="54" height="48" />;
}

export function Brand() {
  return (
    <span className="brand">
      <Emblem />
      <img className="letters" src="/brand/wordmark.svg" alt="ELORS" width="155" height="24" />
    </span>
  );
}

export function LoadingMark() {
  return (
    <span className="loading" role="status">
      <Emblem />
      <span className="sr">Loading ELORS</span>
    </span>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <span className="label micro">{children}</span>;
}

export function Action({
  href,
  children,
  glass = false,
  small = false,
  arrow = true,
}: {
  href: string;
  children: ReactNode;
  glass?: boolean;
  small?: boolean;
  arrow?: boolean;
}) {
  return (
    <Link className={"button " + (glass ? "glass" : "metal") + (small ? " compact" : "")} href={href}>
      {children}
      {arrow && (small ? <ArrowUpRight /> : <ArrowRight />)}
    </Link>
  );
}

export function IconButton({
  label,
  children,
  ...rest
}: { label: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" aria-label={label} {...rest} className={"icon " + (rest.className || "")}>
      {children}
      <span role="tooltip" aria-hidden="true">
        {label}
      </span>
    </button>
  );
}

export function Artwork({ id, eager = false }: { id: ProductId | "ribbon"; eager?: boolean }) {
  return (
    <picture className={"art " + id}>
      {id === "ribbon" && <source media="(max-width: 680px)" srcSet="/art/ribbon-sm.webp" />}
      <img
        width="900"
        height="900"
        src={"/art/" + id + ".webp"}
        alt={
          id === "ribbon"
            ? "A continuous ribbon of liquid platinum reflected on obsidian"
            : products[id].artwork
        }
        fetchPriority={eager ? "high" : "auto"}
        loading={eager ? "eager" : "lazy"}
        draggable={false}
      />
    </picture>
  );
}

export const count = (n: number) => String(n).padStart(2, "0");
