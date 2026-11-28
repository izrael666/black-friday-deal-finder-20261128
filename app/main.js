// main.js — the deal finder's behaviour: search, category pills, store and
// discount filters, sorting, and the hash-routed detail page. All data is
// local (data.js); nothing is fetched, so the page works offline.

import { DEALS, CATEGORIES } from "./data.js";
import { dealCard, dealDetail, statsStrip, discountPct, savedAmount } from "./views.js";

const state = { q: "", cat: "", store: "", minOff: 0, sort: "off" };

const view = document.getElementById("view");
const pills = document.getElementById("pills");
const count = document.getElementById("count");
const search = document.getElementById("search");
const storeSel = document.getElementById("store");
const minOffSel = document.getElementById("minoff");
const sortSel = document.getElementById("sort");

document.getElementById("stats").innerHTML = statsStrip(DEALS);

function buildPills() {
  const all = document.createElement("button");
  all.className = "pill";
  all.textContent = "All categories";
  all.setAttribute("aria-pressed", state.cat === "" ? "true" : "false");
  all.addEventListener("click", () => {
    state.cat = "";
    render();
  });
  pills.appendChild(all);
  for (const c of CATEGORIES) {
    const b = document.createElement("button");
    b.className = "pill";
    b.textContent = c;
    b.setAttribute("aria-pressed", state.cat === c ? "true" : "false");
    b.addEventListener("click", () => {
      state.cat = state.cat === c ? "" : c;
      render();
    });
    pills.appendChild(b);
  }
}

function filteredDeals() {
  const q = state.q.trim().toLowerCase();
  let list = DEALS.filter((d) => {
    if (state.cat && d.cat !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (discountPct(d) < state.minOff) return false;
    if (q && !(d.name + " " + d.store + " " + d.cat).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    off: (a, b) => discountPct(b) - discountPct(a) || savedAmount(b) - savedAmount(a),
    saved: (a, b) => savedAmount(b) - savedAmount(a),
    low: (a, b) => a.sale - b.sale,
    high: (a, b) => b.sale - a.sale,
    az: (a, b) => a.name.localeCompare(b.name),
  };
  return list.sort(by[state.sort] || by.off);
}

function renderList() {
  // A filter or search always means the list, never a deal page.
  if (window.location.hash.startsWith("#/deal/")) history.replaceState(null, "", "#/");
  const list = filteredDeals();
  count.textContent =
    list.length === DEALS.length
      ? `Showing all ${DEALS.length} deals`
      : `Showing ${list.length} of ${DEALS.length} deals`;
  if (list.length === 0) {
    view.innerHTML = `<div class="empty">No deals match that search and filter. Try clearing a filter or a different word.</div>`;
    return;
  }
  view.innerHTML = `<div class="grid">${list.map(dealCard).join("")}</div>`;
}

function renderDetail(id) {
  const d = DEALS.find((x) => x.id === id);
  count.textContent = d ? `${d.name} — ${d.store}` : "";
  view.innerHTML = d
    ? dealDetail(d)
    : `<div class="empty">That deal is not on this page. <a href="#/">Back to all deals</a>.</div>`;
  window.scrollTo(0, 0);
}

function render() {
  for (const b of pills.querySelectorAll(".pill")) {
    const on = b.textContent === "All categories" ? state.cat === "" : b.textContent === state.cat;
    b.setAttribute("aria-pressed", on ? "true" : "false");
  }
  const hash = window.location.hash;
  if (hash.startsWith("#/deal/")) renderDetail(hash.slice(7));
  else renderList();
}

search.addEventListener("input", () => {
  state.q = search.value;
  renderList();
});
storeSel.addEventListener("change", () => {
  state.store = storeSel.value;
  renderList();
});
minOffSel.addEventListener("change", () => {
  state.minOff = Number(minOffSel.value);
  renderList();
});
sortSel.addEventListener("change", () => {
  state.sort = sortSel.value;
  renderList();
});
window.addEventListener("hashchange", render);

buildPills();
render();
