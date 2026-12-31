"use client";
import { useState } from "react";

export function ClearPreviews() {
  const [message, set] = useState("");
  function clear() {
    try {
      localStorage.removeItem("elors.preview.contact");
      localStorage.removeItem("elors.preview.access");
      set("No ELORS form previews remain in this browser.");
    } catch {
      set("Storage access is blocked. Use your browser settings to clear this site’s data.");
    }
  }
  return (
    <div>
      <button className="button glass" onClick={clear}>
        Clear local previews
      </button>
      <p role="status">{message}</p>
    </div>
  );
}
