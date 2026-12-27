(() => {
  const STORAGE_KEY = "color-scheme";
  const meta = document.querySelector('meta[name="color-scheme"]');
  const toggleBtn = document.getElementById("theme-toggle");
  const mediaDark = window.matchMedia("(prefers-color-scheme: dark)");

  function getStoredScheme() {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value === "light" || value === "dark" ? value : null;
    } catch {
      return null;
    }
  }

  function getSystemScheme() {
    return mediaDark.matches ? "dark" : "light";
  }

  function getRenderedScheme() {
    return getStoredScheme() ?? getSystemScheme();
  }

  function applyMeta(value) {
    if (!meta) return;
    meta.content = value ?? "light dark";
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const target = getRenderedScheme() === "dark" ? "light" : "dark";
      const system = getSystemScheme();

      try {
        if (target === system) {
          localStorage.removeItem(STORAGE_KEY);
          applyMeta(null);
        } else {
          localStorage.setItem(STORAGE_KEY, target);
          applyMeta(target);
        }
      } catch {
        // Still apply visually even if storage is blocked.
        applyMeta(target === system ? null : target);
      }
    });
  }

  // Keep theme in sync across open tabs.
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    applyMeta(getStoredScheme());
  });

  // Update project filter state.
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const projectItems = Array.from(document.querySelectorAll(".project-item"));
  const emptyState = document.getElementById("empty-state");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter || "all";

      filterButtons.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });

      let visibleCount = 0;
      projectItems.forEach((item) => {
        const categories = (item.dataset.categories || "").split(/\s+/);
        const match = filter === "all" || categories.includes(filter);
        item.hidden = !match;
        if (match) visibleCount += 1;
      });

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }
    });
  });

  // Keep copyright year current.
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
