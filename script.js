document.documentElement.classList.add("js");

const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

const header = document.querySelector("[data-elevate]");
const setHeader = () => {
  if (!header) return;
  header.classList.toggle("is-elevated", window.scrollY > 6);
};
setHeader();
window.addEventListener("scroll", setHeader, { passive: true });

const navToggle = document.querySelector(".nav__toggle");
const navLinks = document.getElementById("nav-links");
if (navToggle && navLinks) {
  const setOpen = (open) => {
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navLinks.classList.toggle("is-open", open);
  };

  navToggle.addEventListener("click", () => {
    const open = navToggle.getAttribute("aria-expanded") !== "true";
    setOpen(open);
  });

  navLinks.addEventListener("click", (e) => {
    const a = e.target instanceof Element ? e.target.closest("a") : null;
    if (!a) return;
    setOpen(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });

  document.addEventListener("click", (e) => {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;
    if (target.closest(".nav")) return;
    setOpen(false);
  });
}

if (!prefersReducedMotion) {
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.15 }
  );

  for (const el of revealEls) io.observe(el);
} else {
  for (const el of document.querySelectorAll(".reveal")) el.classList.add("is-in");
}
