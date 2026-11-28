// views.js — turns a deal into HTML. No network, no templates from
// anywhere else: plain string building, with every deal field escaped.

export function money(n) {
  return "$" + n.toFixed(2);
}

export function discountPct(d) {
  return Math.round((1 - d.sale / d.was) * 100);
}

export function savedAmount(d) {
  return d.was - d.sale;
}

// The honest signal: a verdict computed from the two prices only.
export function verdictOf(d) {
  const pct = discountPct(d);
  if (pct >= 50) return { key: "deep", label: "Deep cut", why: "More than half off the usual price — the strongest cut on this page." };
  if (pct >= 30) return { key: "strong", label: "Strong deal", why: "A third or more off. A genuinely strong cut, not a token one." };
  if (pct >= 15) return { key: "good", label: "Good deal", why: "A solid cut. Worth it if you wanted this anyway." };
  return { key: "routine", label: "Routine sale", why: "A small cut — only buy if you were buying it anyway." };
}

export function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function storeLinkLabel(d) {
  return "View at " + d.store + " \u2192";
}

export function dealCard(d) {
  const pct = discountPct(d);
  const v = verdictOf(d);
  return `<article class="card">
    <div class="topline"><span class="chip">${esc(d.cat)}</span><span class="off-badge">-${pct}%</span></div>
    <h2><a href="#/deal/${esc(d.id)}">${esc(d.name)}</a></h2>
    <p class="store">${esc(d.store)}</p>
    <p class="prices"><span class="sale">${money(d.sale)}</span><span class="was">${money(d.was)}</span><span class="save">Save ${money(savedAmount(d))}</span></p>
    <span class="verdict ${v.key}">${v.label}</span>
    <p class="verdict-why">${v.why}</p>
    <p class="checked"><b>✓ Checked ${esc(d.checked)}</b> · ${esc(d.source)}</p>
    <a class="store-link" href="${esc(d.url)}" target="_blank" rel="noopener">${esc(storeLinkLabel(d))}</a>
  </article>`;
}

export function dealDetail(d) {
  const pct = discountPct(d);
  const v = verdictOf(d);
  const note = d.note ? `<p class="note">${esc(d.note)}</p>` : "";
  const also = d.alsoAt ? `<dt>Same product elsewhere</dt><dd>${esc(d.alsoAt)}</dd>` : "";
  return `<div class="detail">
    <a class="back-link" href="#/">&larr; Back to all deals</a>
    <article class="card">
      <div class="topline"><span class="chip">${esc(d.cat)} · ${esc(d.store)}</span><span class="off-badge">-${pct}%</span></div>
      <h2>${esc(d.name)}</h2>
      <p class="prices"><span class="sale">${money(d.sale)}</span><span class="was">${money(d.was)}</span><span class="save">You save ${money(savedAmount(d))} (${pct}% off)</span></p>
      <span class="verdict ${v.key}">${v.label}</span>
      <p class="verdict-why">${v.why}</p>
      ${note}
      <dl>
        <dt>Store</dt><dd>${esc(d.store)}</dd>
        <dt>Sale price</dt><dd>${money(d.sale)}</dd>
        <dt>Usual price</dt><dd>${money(d.was)}</dd>
        <dt>Discount</dt><dd>${pct}% off — ${money(savedAmount(d))} saved</dd>
        <dt>Price checked</dt><dd>${esc(d.checked)} · ${esc(d.source)}</dd>
        ${also}
      </dl>
      <a class="store-link" href="${esc(d.url)}" target="_blank" rel="noopener">${esc(storeLinkLabel(d))}</a>
    </article>
  </div>`;
}

export function statsStrip(deals) {
  const totalSaved = deals.reduce((s, d) => s + savedAmount(d), 0);
  const best = Math.max(...deals.map(discountPct));
  const stores = new Set(deals.map((d) => d.store)).size;
  const cats = new Set(deals.map((d) => d.cat)).size;
  return `<span><b>${deals.length}</b> deals</span>
    <span><b>${cats}</b> categories</span>
    <span><b>${stores}</b> stores</span>
    <span>up to <b>${best}% off</b></span>
    <span><b>${money(totalSaved)}</b> total savings if you bought them all</span>`;
}
