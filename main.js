// ページローディング（全ページ共通）
(() => {
  const root = document.getElementById("loading");
  const img = document.getElementById("loading-img");
  if (!root || !img) return;

  const sources = [
    "images/loading-train.jpg",
    "images/loading-bear.jpg",
    "images/loading-sun.jpg",
  ];
  img.src = sources[Math.floor(Math.random() * sources.length)];

  const reduced =
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

  const finish = () => {
    if (reduced) {
      root.style.display = "none";
      root.setAttribute("aria-hidden", "true");
      return;
    }
    root.classList.add("loading-screen--hide");
    const cleanup = () => {
      root.style.display = "none";
      root.setAttribute("aria-hidden", "true");
    };
    const onEnd = (e) => {
      if (e.target !== root || e.propertyName !== "opacity") return;
      root.removeEventListener("transitionend", onEnd);
      window.clearTimeout(fallbackId);
      cleanup();
    };
    root.addEventListener("transitionend", onEnd);
    const fallbackId = window.setTimeout(() => {
      root.removeEventListener("transitionend", onEnd);
      cleanup();
    }, 900);
  };

  window.addEventListener("load", () => {
    window.setTimeout(finish, reduced ? 0 : 320);
  });
})();

// スライダー
(() => {
  const root = document.querySelector("[data-hero-slider]");
  if (!root) return;

  const slides = Array.from(root.querySelectorAll("[data-hero-slide]"));
  const dotsRoot = root.querySelector("[data-hero-dots]");
  if (!dotsRoot || slides.length === 0) return;

  const prefersReducedMotion =
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
  const intervalMs = prefersReducedMotion ? 8000 : 4000;

  let index = 0;
  let timerId = null;

  const dots = slides.map((_, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "hero-dot";
    btn.setAttribute("aria-label", `スライド ${i + 1} を表示`);
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", "false");
    btn.addEventListener("click", () => {
      show(i);
      restart();
    });
    dotsRoot.appendChild(btn);
    return btn;
  });

  function setActive(el, isActive) {
    el.classList.toggle("is-active", isActive);
  }

  function show(nextIndex) {
    index = (nextIndex + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      const active = i === index;
      setActive(slide, active);
      slide.setAttribute("aria-hidden", active ? "false" : "true");
    });

    dots.forEach((dot, i) => {
      const active = i === index;
      setActive(dot, active);
      dot.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function next() {
    show(index + 1);
  }

  function restart() {
    if (timerId) window.clearInterval(timerId);
    timerId = window.setInterval(next, intervalMs);
  }

  show(0);
  restart();

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (timerId) window.clearInterval(timerId);
      timerId = null;
      return;
    }
    restart();
  });
})();

// スクロールアニメーション
(() => {
  const nodes = document.querySelectorAll(".fade-up");
  if (nodes.length === 0) return;

  const reduced =
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
  if (reduced) {
    nodes.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const io = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { root: null, rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );

  nodes.forEach((el) => io.observe(el));
})();
