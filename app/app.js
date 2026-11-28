// Bargain Beacon: a deal finder. List and one-deal pages on hash routes.
//   #/            the list, with search, category chips, store and discount filters, sorting
//   #/deal/<id>   one deal
//
// window.__shotReady is false while a page renders and true once it is on screen, so a
// screenshot script knows when to capture.

import { deals } from "./data.js";
import { deal, list, missing, percentOff, rows, saved } from "./views.js";

const app = document.getElementById("app");

const state = { query: "", category: "All", store: "All", minDisc: 0, sort: "disc", shown: deals };

function applyFilters() {
  const q = state.query.trim().toLowerCase();
  let shown = deals.filter(
    (d) =>
      (state.category === "All" || d.category === state.category) &&
      (state.store === "All" || d.store === state.store) &&
      percentOff(d) >= state.minDisc &&
      (q === "" || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)),
  );
  const by = {
    disc: (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a),
    saved: (a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
  }[state.sort];
  shown = [...shown].sort(by);
  state.shown = shown;
  return shown;
}

function renderList() {
  document.title = "Bargain Beacon — Black Friday deals";
  const counts = { total: deals.length, stores: new Set(deals.map((d) => d.store)).size };
  applyFilters();
  app.innerHTML = list(deals, state, counts);
  const count = app.querySelector("#count");
  const shownEl = app.querySelector("#deals");
  const refresh = () => {
    applyFilters();
    shownEl.innerHTML = rows(state.shown);
    count.textContent = `${state.shown.length} of ${deals.length} deals shown`;
  };
  count.textContent = `${state.shown.length} of ${deals.length} deals shown`;
  const q = app.querySelector("#q");
  q.addEventListener("input", () => {
    state.query = q.value;
    refresh();
  });
  app.querySelectorAll("[data-cat]").forEach((b) =>
    b.addEventListener("click", () => {
      state.category = b.dataset.cat;
      app.querySelectorAll("[data-cat]").forEach((x) => {
        x.classList.toggle("on", x === b);
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
      refresh();
    }),
  );
  app.querySelector("#store").addEventListener("change", (e) => {
    state.store = e.target.value;
    refresh();
  });
  app.querySelector("#mindisc").addEventListener("change", (e) => {
    state.minDisc = Number(e.target.value);
    refresh();
  });
  app.querySelector("#sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    refresh();
  });
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | Bargain Beacon`;
    app.innerHTML = found ? deal(found) : missing();
  } else {
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
