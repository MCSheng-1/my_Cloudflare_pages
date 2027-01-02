(() => {
  "use strict";

  const button = document.getElementById("momentsLoadMore");
  const moments = Array.from(document.querySelectorAll("[data-moment]"));
  if (!button) return;

  const pageSize = Number.parseInt(button.dataset.pageSize || "", 10) || 15;
  if (moments.length <= pageSize) return;

  let visibleCount = moments.filter((moment) => !moment.hidden).length;
  let observer = null;

  function updateVisibility(nextCount) {
    const target = Math.min(Math.max(nextCount, visibleCount), moments.length);
    for (let index = visibleCount; index < target; index += 1) {
      moments[index].hidden = false;
    }
    visibleCount = target;
    button.hidden = visibleCount >= moments.length;

    if (button.hidden && observer) {
      observer.disconnect();
      observer = null;
    }
  }

  button.addEventListener("click", () => {
    updateVisibility(visibleCount + pageSize);
  });

  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          updateVisibility(visibleCount + pageSize);
        }
      },
      { rootMargin: "400px 0px" }
    );
    observer.observe(button);
  }
})();
