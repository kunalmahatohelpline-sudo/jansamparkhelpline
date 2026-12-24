"use client";
// Fades sections in as they scroll into view. Content stays visible if JavaScript is off.
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function Reveal() {
  const path = usePathname();
  useEffect(() => {
    const els = [...document.querySelectorAll("[data-reveal]:not(.in)")];
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach((e) => e.classList.add("in"));
      return;
    }
    document.documentElement.classList.add("reveal-on");
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [path]);
  return null;
}
