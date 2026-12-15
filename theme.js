(() => {
  const root = document.documentElement;
  const preference = "idrisov-site-theme";
  const themes = [
    ["original", "Классическая"],
    ["luxury", "Тёмная бронза"],
    ["minimal", "Бело-синяя"]
  ];
  let theme = "original";
  try {
    const stored = localStorage.getItem(preference);
    if (themes.some(([key]) => key === stored)) theme = stored;
  } catch {}
  root.dataset.theme = theme;

  document.addEventListener("DOMContentLoaded", () => {
    const header = document.querySelector(".top");
    if (!header) return;

    // Keep the original brand accessible while the alternate image is visible.
    for (const brand of document.querySelectorAll(":is(.top,.foot) .brand")) {
      brand.setAttribute("aria-label", "Идрисов Групп, главная");
      for (const key of ["luxury", "minimal"]) {
        const logo = document.createElement("img");
        logo.className = "theme-logo theme-logo-" + key;
        logo.alt = "";
        logo.src = "logo-" + key + ".webp";
        brand.append(logo);
      }
    }

    const label = document.createElement("label");
    label.className = "theme-control";
    const title = document.createElement("span");
    title.textContent = "Тема";
    const select = document.createElement("select");
    select.setAttribute("aria-label", "Тема сайта");
    for (const [key, name] of themes) select.add(new Option(name, key));
    select.value = theme;
    select.addEventListener("change", () => {
      root.dataset.theme = select.value;
      try { localStorage.setItem(preference, select.value); } catch {}
    });
    label.append(title, select);
    header.append(label);
  });
})();
