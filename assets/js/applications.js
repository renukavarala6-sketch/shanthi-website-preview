(function () {
  const revealItems = document.querySelectorAll(".application-feature");

  if (!revealItems.length || !("IntersectionObserver" in window)) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.documentElement.classList.add("applications-motion-ready");

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      entry.target.classList.toggle("is-visible", entry.isIntersecting);
    });
  }, {
    threshold: 0.16,
    rootMargin: "0px 0px -48px 0px"
  });

  revealItems.forEach(function (item) {
    observer.observe(item);
  });
})();
