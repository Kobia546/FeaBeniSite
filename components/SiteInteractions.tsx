"use client";

import { useEffect } from "react";

export default function SiteInteractions() {
  useEffect(() => {
    // Les pages d’administration doivent rester statiques : ne pas leur appliquer les animations de révélation du site public.
    if (document.querySelector(".admin-census-page")) return;
    const finePointer = window.matchMedia("(min-width: 901px) and (pointer: fine)").matches;
    const onMove = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      const spotlight = target?.closest<HTMLElement>(".mc-panel,.mc-quick-links a,.mc-tilt-card");
      if (spotlight) {
        const rect = spotlight.getBoundingClientRect();
        spotlight.style.setProperty("--spot-x", (event.clientX - rect.left) + "px");
        spotlight.style.setProperty("--spot-y", (event.clientY - rect.top) + "px");
      }
    };
    const revealTargets = Array.from(document.querySelectorAll<HTMLElement>("main section, main article, .mc-panel, .v25-component, .member-card"));
    revealTargets.forEach((element) => element.classList.add("mc-reveal"));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach((element) => observer.observe(element));

    const magnetic = (event: PointerEvent) => {
      const element = (event.target as HTMLElement | null)?.closest<HTMLElement>("a.mc-primary-btn, .mc-login, .mc-member-btn, .mc-nav-group-trigger");
      if (!element || !finePointer) return;
      const rect = element.getBoundingClientRect();
      const x = event.clientX - (rect.left + rect.width / 2);
      const y = event.clientY - (rect.top + rect.height / 2);
      element.style.transform = `translate(${x * 0.12}px,${y * 0.16}px)`;
    };
    const resetMagnetic = (event: PointerEvent) => {
      const element = (event.target as HTMLElement | null)?.closest<HTMLElement>("a.mc-primary-btn, .mc-login, .mc-member-btn, .mc-nav-group-trigger");
      if (element) element.style.transform = "";
    };

    const tiltMove = (event: PointerEvent) => {
      const element = (event.target as HTMLElement | null)?.closest<HTMLElement>(".mc-panel,.v25-component,.member-card");
      if (!element || !finePointer) return;
      const rect = element.getBoundingClientRect();
      const rx = ((event.clientY - rect.top) / rect.height - .5) * -4;
      const ry = ((event.clientX - rect.left) / rect.width - .5) * 4;
      element.classList.add("mc-tilt-card", "mc-spotlight");
      element.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
    };
    const tiltReset = (event: PointerEvent) => {
      const element = (event.target as HTMLElement | null)?.closest<HTMLElement>(".mc-tilt-card");
      if (element) element.style.transform = "";
    };

    const backTop = document.createElement("button");
    backTop.type = "button";
    backTop.className = "mc-back-to-top";
    backTop.textContent = "↑";
    backTop.setAttribute("aria-label", "Retour en haut de page");
    backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    document.body.appendChild(backTop);
    const onScroll = () => backTop.classList.toggle("is-visible", window.scrollY > 420);

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointermove", magnetic, { passive: true });
    document.addEventListener("pointermove", tiltMove, { passive: true });
    document.addEventListener("pointerout", resetMagnetic, { passive: true });
    document.addEventListener("pointerout", tiltReset, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      observer.disconnect();
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointermove", magnetic);
      document.removeEventListener("pointermove", tiltMove);
      document.removeEventListener("pointerout", resetMagnetic);
      document.removeEventListener("pointerout", tiltReset);
      window.removeEventListener("scroll", onScroll);
      backTop.remove();
    };
  }, []);

  return null;
}
