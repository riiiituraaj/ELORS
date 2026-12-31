"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { productIds, products } from "@/data/products";
import { validate, type Submission } from "@/data/request";
import { Emblem } from "./ui";

export function RequestForm({
  contact,
  initial,
  live,
}: {
  contact: boolean;
  initial: string;
  live: boolean;
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const kind = contact ? "contact" : "access";
  const storageKey = "elors.preview." + kind;
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const field = (key: string) => String(fields.get(key) || "").trim();
    const payload: Submission = {
      kind,
      email: field("email"),
      product: field("product"),
      message: field("message"),
      consent: fields.has("consent"),
    };
    const issue = validate(payload);
    setError(issue);
    if (issue) return;
    setBusy(true);
    try {
      if (live) {
        const result = await fetch("/api/requests", {
          method: "POST",
          body: JSON.stringify(payload),
          headers: { "Content-Type": "application/json" },
        });
        const json = await result.json();
        if (!result.ok || !json.accepted) {
          setError(json.error || "Delivery couldn’t be confirmed.");
          return;
        }
      } else {
        localStorage.setItem(storageKey, JSON.stringify(payload));
      }
      setDone(true);
    } catch {
      setError(
        live
          ? "We couldn’t confirm delivery. Check your connection and try again."
          : "This browser blocked local storage. Nothing was saved or sent.",
      );
    } finally {
      setBusy(false);
    }
  }
  function remove() {
    try {
      localStorage.removeItem(storageKey);
      setDone(false);
      setError("");
    } catch {
      setError("Clear this site’s data in your browser to remove the preview.");
    }
  }
  return (
    <div className="form-panel panel">
      {done ? (
        <div className="receipt appear" role="status">
          <Check size={32} />
          <h2>{live ? "Request received." : "Saved on this device."}</h2>
          <p>
            {live
              ? contact
                ? "Your enquiry was accepted by the contact service."
                : "The early access service accepted your request."
              : "Only this browser holds the preview. Nothing was sent to ELORS."}
          </p>
          {live ? (
            <Link className="button glass" href="/">
              Return home
            </Link>
          ) : (
            <button className="button glass" onClick={remove}>
              Delete preview
            </button>
          )}
        </div>
      ) : (
        <form onSubmit={submit} noValidate method="post">
          <fieldset disabled={!ready || busy} className="fields">
            <h2>{contact ? "Your enquiry" : "Early access"}</h2>
            {!live && (
              <p className="preview">
                Local preview · This saves one {contact ? "message" : "request"} in this browser only.
                Nothing will be sent. Use sample details.
              </p>
            )}
            <label>
              Email address
              <input
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                placeholder="name@example.com"
                required
              />
            </label>
            {contact ? (
              <label>
                Message
                <textarea
                  name="message"
                  required
                  minLength={10}
                  maxLength={2000}
                  placeholder="How can we help?"
                />
              </label>
            ) : (
              <label>
                Product interest
                <select name="product" defaultValue={initial}>
                  <option value="all">Entire ecosystem</option>
                  {productIds.map((id) => (
                    <option key={id} value={id}>
                      {products[id].name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="agree">
              <input name="consent" type="checkbox" required />
              <span>
                {live
                  ? contact
                    ? "I agree to ELORS using these details to respond to my enquiry."
                    : "I agree to receive email about early access to the selected products."
                  : "Save this preview in my browser, replacing my previous one."}{" "}
                <Link href="/privacy">Site privacy</Link>
              </span>
            </label>
            <button className="button metal" type="submit" disabled={busy}>
              {busy ? (
                <>
                  <Emblem tone="black" />
                  Sending…
                </>
              ) : (
                <>
                  {live ? (contact ? "Send enquiry" : "Request access") : "Save local preview"}
                  <ArrowRight />
                </>
              )}
            </button>
          </fieldset>
          <noscript>Enable JavaScript to use this form.</noscript>
        </form>
      )}
      {error && (
        <p className="issue" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
