// HTML for each page, built from the deal data. Every value is escaped before it goes
// into the page, so a deal's text can never break the markup.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => d.was - d.price;
const day = (iso) =>
  new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";

const SIGNAL = {
  "new-low": { label: "NEW LOW", cls: "sig-new" },
  strong: { label: "STRONG PRICE", cls: "sig-strong" },
  routine: { label: "ROUTINE", cls: "sig-routine" },
};

export function signalBadge(d) {
  const s = SIGNAL[d.signal] || SIGNAL.routine;
  return `<span class="signal ${s.cls}" title="${escape(d.evidence)}">${s.label}</span>`;
}

export function card(d) {
  return `<article class="card">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <p class="price">${usd(d.price)} <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p>${signalBadge(d)}</p>
  <p class="evidence">${escape(d.evidence)}</p>
  <p class="checked">Checked ${day(d.checked)} · ${escape(d.source)}</p>
  <p><a class="buy" href="${escape(d.url)}" rel="noopener">View at ${escape(d.store)} &rarr;</a></p>
</article>`;
}

export function rows(deals) {
  if (deals.length === 0) return '<li class="empty">No deal matches those filters. Loosen one and try again.</li>';
  return deals.map((d) => `<li>${card(d)}</li>`).join("");
}

export function list(deals, state, counts) {
  const cats = ["All", ...new Set(deals.map((d) => d.category))].sort();
  const stores = ["All", ...new Set(deals.map((d) => d.store))].sort();
  const catBtns = cats
    .map((c) => `<button type="button" data-cat="${escape(c)}" class="${state.category === c ? "on" : ""}" aria-pressed="${state.category === c}">${escape(c)}</button>`)
    .join("");
  const storeOpts = stores
    .map((s) => `<option value="${escape(s)}" ${state.store === s ? "selected" : ""}>${escape(s)}</option>`)
    .join("");
  return `<section class="hero">
  <h1>Black Friday deals worth your money</h1>
  <p>${counts.total} real deals, checked today at ${counts.stores} stores. Every price was read in the source named on the deal — no invented prices, no stale sales.</p>
  <p class="hero-note">Best deals first. The badge on each deal says honestly whether it is really a deal.</p>
</section>
<section class="controls" aria-label="Find deals">
  <label class="search">Search <input type="search" id="q" value="${escape(state.query)}" placeholder="Try “OLED”, “AirPods”, “vacuum”…"></label>
  <div class="cats" role="group" aria-label="Category">${catBtns}</div>
  <div class="row">
    <label>Store <select id="store">${storeOpts}</select></label>
    <label>Discount <select id="mindisc">
      <option value="0" ${state.minDisc === 0 ? "selected" : ""}>Any discount</option>
      <option value="25" ${state.minDisc === 25 ? "selected" : ""}>25% off or more</option>
      <option value="40" ${state.minDisc === 40 ? "selected" : ""}>40% off or more</option>
      <option value="50" ${state.minDisc === 50 ? "selected" : ""}>50% off or more</option>
    </select></label>
    <label>Sort <select id="sort">
      <option value="disc" ${state.sort === "disc" ? "selected" : ""}>Biggest discount first</option>
      <option value="saved" ${state.sort === "saved" ? "selected" : ""}>Biggest saving first</option>
      <option value="low" ${state.sort === "low" ? "selected" : ""}>Lowest price first</option>
      <option value="high" ${state.sort === "high" ? "selected" : ""}>Highest price first</option>
    </select></label>
  </div>
  <p class="count" id="count"></p>
</section>
<ul class="deals" id="deals">${rows(state.shown)}</ul>`;
}

export function deal(d) {
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="price big">${usd(d.price)} <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))} — ${percentOff(d)}% off the usual price.</p>
  <p>${signalBadge(d)}</p>
  <p class="evidence">${escape(d.evidence)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="buy" href="${escape(d.url)}" rel="noopener">View it at ${escape(d.store)} &rarr;</a></p>
  <p class="fine">Prices move fast on Black Friday — the store's page is the final word before you pay.</p>
</article>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
