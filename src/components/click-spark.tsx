"use client";

import { useEffect } from "react";

const RAYS = 10;

/**
 * The "spark" effect: every click draws short blue dashes that burst out
 * around the cursor, then disappear. It is pure decoration: it never blocks
 * clicks (pointer-events: none) and is turned off for people who ask their
 * system for less motion.
 */
export function ClickSpark() {
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function onPointerDown(event: PointerEvent) {
      if (reduceMotion.matches || event.button !== 0) return;

      const spark = document.createElement("span");
      spark.className = "click-spark";
      spark.setAttribute("aria-hidden", "true");
      spark.style.left = `${event.clientX}px`;
      spark.style.top = `${event.clientY}px`;
      for (let i = 0; i < RAYS; i++) {
        const ray = document.createElement("i");
        ray.style.setProperty("--a", `${(360 / RAYS) * i}deg`);
        spark.appendChild(ray);
      }
      document.body.appendChild(spark);
      setTimeout(() => spark.remove(), 600);
    }

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return null;
}
