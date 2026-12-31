"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Menu, Search, X } from "lucide-react";
import { sections, directory } from "@/data/chapters";
import { Action, Brand, IconButton } from "./ui";

export function Navigation() {
  const [menu, setMenu] = useState("");
  const [mobile, setMobile] = useState(false);
  const [stuck, setStuck] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const path = usePathname();
  const terms = query.toLowerCase().trim().split(/\s+/);
  const results = query.trim()
    ? directory
        .filter((item) =>
          terms.every((term) =>
            (item.group + " " + item.name + " " + item.text).toLowerCase().includes(term),
          ),
        )
        .sort(
          (a, b) =>
            Number(b.name.toLowerCase().includes(query.trim().toLowerCase())) -
            Number(a.name.toLowerCase().includes(query.trim().toLowerCase())),
        )
    : directory.filter((item) => item.group === "Products" || item.name === "Assemble ELORS Home");

  function close() {
    setMenu("");
    setMobile(false);
    dialog.current?.close();
  }
  function search() {
    close();
    setQuery("");
    dialog.current?.showModal();
    dialog.current?.querySelector("input")?.focus();
  }
  useEffect(() => {
    const scroll = () => setStuck(window.scrollY > 32);
    const outside = (e: Event) => {
      if (!bar.current?.contains(e.target as Node)) close();
    };
    function keys(e: globalThis.KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search();
      }
      if (e.key === "Escape") {
        if (!dialog.current?.open)
          bar.current
            ?.querySelector<HTMLButtonElement>(
              ".menu-toggle[aria-expanded=true],.group-toggle[aria-expanded=true]",
            )
            ?.focus();
        close();
      }
    }
    const desktop = matchMedia("(min-width: 901px)");
    desktop.addEventListener("change", close);
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("keydown", keys);
      desktop.removeEventListener("change", close);
    };
  }, []);
  useEffect(close, [path]);

  function searchKeys(e: KeyboardEvent<HTMLDialogElement>) {
    if (!dialog.current) return;
    const list = Array.from(dialog.current.querySelectorAll<HTMLElement>("input, a"));
    const i = list.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      list[(i + list.length + (e.key === "ArrowUp" ? -1 : 1)) % list.length]?.focus();
    }
    if (e.key === "Enter" && i === 0 && list[1]) list[1].click();
  }

  return (
    <header ref={bar} className={"header" + (stuck ? " stuck" : "") + (mobile ? " expanded" : "")}>
      <div
        className="nav-shell"
        onClick={(e) => {
          if ((e.target as Element).closest("a")) close();
        }}
      >
        <Link href="/" onClick={close} aria-label="ELORS homepage">
          <Brand />
        </Link>
        <IconButton
          className="menu-toggle bare"
          label={mobile ? "Close menu" : "Open menu"}
          aria-expanded={mobile}
          aria-controls="main-nav"
          onClick={() => {
            setMobile(!mobile);
            setMenu("");
          }}
        >
          {mobile ? <X /> : <Menu />}
        </IconButton>
        <nav id="main-nav" aria-label="Main" className={mobile ? "visible" : ""}>
          {sections.map((section) => (
            <div className="nav-group" key={section}>
              <button
                className="group-toggle"
                aria-expanded={menu === section}
                aria-controls={"dropdown-" + section}
                onClick={() => setMenu(menu === section ? "" : section)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    flushSync(() => setMenu(section));
                    document.querySelector<HTMLElement>("#dropdown-" + section + " a")?.focus();
                  }
                }}
              >
                {section}
                <ChevronDown size={14} />
              </button>
              <div id={"dropdown-" + section} hidden={menu !== section} className="dropdown panel">
                {directory
                  .filter((item) => item.group === section)
                  .map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={path === item.href ? "page" : undefined}
                      onClick={close}
                    >
                      {item.name}
                      <ArrowUpRight size={16} />
                    </Link>
                  ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="tools">
          <IconButton className="bare" label="Search" onClick={search}>
            <Search />
          </IconButton>
          <Action small href="/get-started">
            Get Started
          </Action>
        </div>
      </div>
      <dialog
        ref={dialog}
        className="panel finder"
        aria-label="Search ELORS"
        onKeyDown={searchKeys}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
      >
        <div>
          <div className="search-field">
            <Search />
            <input
              type="search"
              aria-label="Search ELORS"
              value={query}
              placeholder="Search ELORS"
              onChange={(e) => setQuery(e.target.value)}
            />
            <IconButton label="Close search" className="bare" onClick={close}>
              <X />
            </IconButton>
          </div>
          <div className="search-list">
            <div className="micro" aria-live="polite">
              {query.trim() ? results.length + " results" : "Suggested"}
            </div>
            {results.map((item) => (
              <Link key={item.href} href={item.href} onClick={close}>
                {item.name}
                <span>{item.group}</span>
                <ArrowUpRight size={18} />
              </Link>
            ))}
            {!results.length && <p>No matches. Try “Home”, “permissions” or “Studio”.</p>}
          </div>
        </div>
      </dialog>
    </header>
  );
}
