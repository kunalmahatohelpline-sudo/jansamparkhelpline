"use client";
// Fades sections in as they scroll into view, and opens photos in a large view when tapped.
// Content stays visible if JavaScript is off.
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
  useEffect(() => {
    const SEL = ".people-grid img, .moments img, .gallery img, .khero-cut img, .khero-photo img, .profile-photo img, .kunal-hero img";
    const mark = () => document.querySelectorAll(SEL).forEach((im) => {
      if (im.dataset.zoom) return;
      im.dataset.zoom = "1"; im.tabIndex = 0; im.setAttribute("role", "button");
      im.setAttribute("aria-label", (im.alt || "Photo") + " — बड़ा देखें / view large");
    });
    mark();
    const mo = new MutationObserver(mark); mo.observe(document.body, { childList: true, subtree: true });
    let box = null, list = [], idx = 0;
    const cap = (im) => { const f = im.closest("figure")?.querySelector("figcaption"); return f ? f.innerText.replace(/\n+/g, " · ") : im.alt || ""; };
    const show = () => { const im = list[idx]; box.querySelector("img").src = im.currentSrc || im.src; box.querySelector("img").alt = im.alt; box.querySelector("p").textContent = cap(im); box.querySelectorAll(".lb-nav").forEach((b) => (b.hidden = list.length < 2)); };
    const close = () => { if (box) { box.remove(); box = null; document.body.style.overflow = ""; } };
    const open = (im) => {
      const group = im.closest(".people-grid, .moments, .gallery") || im.parentElement;
      list = [...group.querySelectorAll("img")]; idx = Math.max(0, list.indexOf(im));
      box = document.createElement("div"); box.className = "lb"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");
      box.innerHTML = '<button class="lb-x" aria-label="बंद करें / Close">✕</button><button class="lb-nav lb-prev" aria-label="पिछली / Previous">‹</button><figure><img alt=""><p></p></figure><button class="lb-nav lb-next" aria-label="अगली / Next">›</button>';
      box.addEventListener("click", (e) => {
        if (e.target.closest(".lb-prev")) { idx = (idx - 1 + list.length) % list.length; show(); }
        else if (e.target.closest(".lb-next")) { idx = (idx + 1) % list.length; show(); }
        else if (!e.target.closest("figure img")) close();
      });
      let sx = null;
      box.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
      box.addEventListener("touchend", (e) => { if (sx == null || list.length < 2) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) { idx = (idx + (dx < 0 ? 1 : -1) + list.length) % list.length; show(); } sx = null; });
      document.body.appendChild(box); document.body.style.overflow = "hidden"; show(); box.querySelector(".lb-x").focus();
    };
    const onClick = (e) => { const im = e.target.closest("img[data-zoom]"); if (im && !box) { e.preventDefault(); open(im); } };
    const onKey = (e) => {
      if (box) { if (e.key === "Escape") close(); else if (e.key === "ArrowRight") { idx = (idx + 1) % list.length; show(); } else if (e.key === "ArrowLeft") { idx = (idx - 1 + list.length) % list.length; show(); } }
      else if ((e.key === "Enter" || e.key === " ") && e.target.matches?.("img[data-zoom]")) { e.preventDefault(); open(e.target); }
    };
    document.addEventListener("click", onClick); document.addEventListener("keydown", onKey);
    return () => { mo.disconnect(); document.removeEventListener("click", onClick); document.removeEventListener("keydown", onKey); close(); };
  }, [path]);
  return null;
}
