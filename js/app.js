/*
 * Eorzea Mount Ledger: the interface.
 * Data lives in data.js, saving in store.js. This file only reads both and draws pages.
 */
import { EXPANSIONS, TRIALS, MOUNTS, NPCS, SOURCE } from "./data.js";
import * as store from "./store.js";

{
  /* ---------- lookups ---------- */
  const trialById = Object.fromEntries(TRIALS.map((t) => [t.id, t]));
  const expById = Object.fromEntries(EXPANSIONS.map((e) => [e.id, e]));
  const expIndex = Object.fromEntries(EXPANSIONS.map((e, i) => [e.id, i]));
  const mountsOfTrial = (tid) => MOUNTS.filter((m) => m.trials.includes(tid));
  const $ = (id) => document.getElementById(id);

  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const pct = (a, b) => (b ? Math.min(100, (a / b) * 100) : 0);
  const fmtPct = (p) => (p === 100 || p === 0 ? p.toFixed(0) : p.toFixed(1)) + "%";

  /* ---------- state ---------- */
  let state = store.loadLocal() || store.blank();
  const ui = { q: "", status: "all", exp: "", trial: "", sort: "expansion", farm: "all" };
  let openMount = null;

  const isGot = (m) => Boolean(state.collected[m.id]);
  const totems = (tid) => state.totems[tid] || 0;
  const runs = (tid) => state.runs[tid] || 0;

  /*
   * Totem progress of a mount: read from the trial it is bought with.
   * Returns null when the mount cannot be bought (drop only).
   */
  function progress(m) {
    const tr = m.exchange && trialById[m.exchange];
    if (!tr || !tr.totem) return null;
    const have = totems(tr.id);
    const need = tr.totem.qty;
    return { trial: tr, have, need, left: Math.max(0, need - have), pct: pct(have, need) };
  }
  const needsFarm = (m) => {
    const p = progress(m);
    return !isGot(m) && p && p.left > 0;
  };

  /* ---------- small building blocks ---------- */
  const icon = (m, cls = "icon") => `<img class="${cls}" src="icons/${esc(m.id)}.png" alt="" loading="lazy" data-ph="${esc(m.name[0])}" width="64" height="64">`;
  const badge = (expId) => {
    const e = expById[expId];
    return `<span class="badge" style="color:${e.hue};border-color:${e.hue}55">${esc(e.short)}</span>`;
  };
  const meter = (p) => `<div class="meter${p >= 100 ? " full" : ""}"><em style="width:${p}%"></em></div>`;
  const counter = (tid, label) =>
    `<div class="counter" role="group" aria-label="${esc(label)}">
      <button type="button" data-dec="${tid}" data-focus="dec-${tid}" aria-label="One fewer">−</button>
      <input type="number" min="0" max="${store.TOTEM_MAX}" step="1" inputmode="numeric" value="${totems(tid)}" data-totem="${tid}" data-focus="in-${tid}" id="tot-${tid}" aria-label="${esc(label)}">
      <button type="button" data-inc="${tid}" data-focus="inc-${tid}" aria-label="One more">+</button>
    </div>`;
  const check = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 17 19 7"/></svg>`;
  const trialLine = (m) => (m.trials.length > 1 ? `${m.trials.length} ARR Extreme trials` : trialById[m.trials[0]].name);
  const npcText = (n) => `${n.name}, ${n.place} (X: ${n.x}, Y: ${n.y})`;

  function bars(rows) {
    return rows
      .map((r) => `<div class="bar"><span title="${esc(r.label)}">${esc(r.label)}</span><i><em style="width:${r.p}%"></em></i><b>${esc(r.value)}</b></div>`)
      .join("");
  }

  function daysAgo(iso) {
    const d = new Date(iso);
    const a = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const n = new Date();
    const b = new Date(n.getFullYear(), n.getMonth(), n.getDate());
    const diff = Math.round((b - a) / 86400000);
    if (diff <= 0) return "Today";
    if (diff === 1) return "Yesterday";
    if (diff < 30) return diff + " days ago";
    return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  }

  /* ---------- totals ---------- */
  function totals() {
    const got = MOUNTS.filter(isGot).length;
    const allRuns = TRIALS.reduce((s, t) => s + runs(t.id), 0);
    const held = TRIALS.reduce((s, t) => s + totems(t.id), 0);
    const byExp = EXPANSIONS.map((e) => {
      const ms = MOUNTS.filter((m) => m.exp === e.id);
      const g = ms.filter(isGot).length;
      return { e, total: ms.length, got: g, left: ms.length - g, p: pct(g, ms.length) };
    });
    return { total: MOUNTS.length, got, left: MOUNTS.length - got, p: pct(got, MOUNTS.length), allRuns, held, byExp };
  }

  const stat = (value, label, accent) => `<div class="stat${accent ? " accent" : ""}"><b>${esc(value)}</b><span>${esc(label)}</span></div>`;

  /* ---------- dashboard ---------- */
  function renderDashboard(T) {
    const r = 54;
    const c = 2 * Math.PI * r;
    $("ring").innerHTML = `<svg viewBox="0 0 128 128" aria-hidden="true"><defs><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a58bff"/><stop offset=".55" stop-color="#e3c27a"/><stop offset="1" stop-color="#f3dca3"/></linearGradient></defs>
      <circle class="track" cx="64" cy="64" r="${r}"/><circle class="val" cx="64" cy="64" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - T.p / 100)}"/></svg>
      <div class="lbl"><b>${fmtPct(T.p)}</b><span>${T.got} of ${T.total} mounts</span></div>`;
    $("ring").setAttribute("role", "img");
    $("ring").setAttribute("aria-label", `${fmtPct(T.p)} collected`);
    $("dash-lede").textContent =
      T.left === 0 ? "Every Extreme trial mount is yours. The ledger is complete." : `${T.left} Extreme trial mounts still waiting for you, A Realm Reborn to Dawntrail.`;
    $("dash-stats").innerHTML = [
      stat(T.total, "Extreme trial mounts"),
      stat(T.got, "Collected", true),
      stat(T.left, "Remaining"),
      stat(fmtPct(T.p), "Complete", true),
      stat(T.allRuns, "Trial runs logged"),
      stat(T.held, "Totems held"),
    ].join("");

    const next = MOUNTS.filter((m) => !isGot(m))
      .map((m) => ({ m, p: progress(m) }))
      .sort((a, b) => (b.p ? b.p.pct : -1) - (a.p ? a.p.pct : -1) || expIndex[a.m.exp] - expIndex[b.m.exp] || parseFloat(a.m.patch) - parseFloat(b.m.patch))
      .slice(0, 5);
    $("next").innerHTML = next.length
      ? next
          .map(
            ({ m, p }) => `<li><button type="button" data-open="${m.id}">${icon(m)}<span><b>${esc(m.name)}</b><small>${esc(trialLine(m))}</small></span>
            <span class="tag">${p ? `${p.have}/${p.need}` : "Drop only"}</span></button></li>`
          )
          .join("")
      : `<li class="none">Nothing left. Every mount is collected.</li>`;

    const recent = MOUNTS.filter(isGot)
      .sort((a, b) => state.collected[b.id].localeCompare(state.collected[a.id]))
      .slice(0, 5);
    $("recent").innerHTML = recent.length
      ? recent
          .map(
            (m) => `<li><button type="button" data-open="${m.id}">${icon(m)}<span><b>${esc(m.name)}</b><small>${esc(expById[m.exp].name)}</small></span>
            <span class="tag">${esc(daysAgo(state.collected[m.id]))}</span></button></li>`
          )
          .join("")
      : `<li class="none">Mounts you mark as collected show up here.</li>`;

    $("dash-exp").innerHTML = bars(T.byExp.map((x) => ({ label: x.e.name, p: x.p, value: `${x.got} / ${x.total}` })));
  }

  /* ---------- collection ---------- */
  function filtered() {
    const q = ui.q.trim().toLowerCase();
    let list = MOUNTS.filter((m) => {
      if (ui.status === "collected" && !isGot(m)) return false;
      if (ui.status === "missing" && isGot(m)) return false;
      if (ui.status === "farm" && !needsFarm(m)) return false;
      if (ui.exp && m.exp !== ui.exp) return false;
      if (ui.trial && !m.trials.includes(ui.trial)) return false;
      if (q) {
        const tr = m.trials.map((id) => trialById[id]);
        const hay = [m.name, expById[m.exp].name, ...tr.map((t) => t.name), ...tr.map((t) => t.totem?.name || "")].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const byExp = (a, b) => expIndex[a.exp] - expIndex[b.exp] || parseFloat(a.patch) - parseFloat(b.patch) || a.name.localeCompare(b.name);
    const prog = (m) => (progress(m) ? progress(m).pct : null);
    const sorts = {
      expansion: byExp,
      alpha: (a, b) => a.name.localeCompare(b.name),
      collected: (a, b) => isGot(b) - isGot(a) || byExp(a, b),
      missing: (a, b) => isGot(a) - isGot(b) || byExp(a, b),
      // drop-only mounts have no totem progress, so they always sort last
      high: (a, b) => (prog(b) ?? -1) - (prog(a) ?? -1) || byExp(a, b),
      low: (a, b) => (prog(a) ?? 101) - (prog(b) ?? 101) || byExp(a, b),
    };
    return list.sort(sorts[ui.sort] || byExp);
  }

  function card(m) {
    const got = isGot(m);
    const p = progress(m);
    const tot = p
      ? `<div class="tot">
          <div class="line"><span>${esc(p.trial.totem.name)}</span><b>${p.have} / ${p.need}</b></div>
          ${meter(p.pct)}
          <div class="line"><span>${p.left ? `${p.left} to go · ${fmtPct(p.pct)}` : "Enough to buy it"}</span></div>
          ${counter(p.trial.id, p.trial.totem.name + " count")}
        </div>`
      : `<p class="dropnote">${m.trials.length > 1 ? `Drops from any of ${m.trials.length} trials.` : "Drop only."} No totem exchange.</p>`;
    return `<article class="card${got ? " got" : ""}" data-id="${m.id}">
      ${got ? `<span class="seal" title="Collected">${check}</span>` : ""}
      <button type="button" class="open" data-open="${m.id}" aria-label="Details for ${esc(m.name)}">
        <div class="top">${icon(m)}<div><h3>${esc(m.name)}</h3><div class="trial">${esc(trialLine(m))}</div>
          <div class="badges">${badge(m.exp)}<span class="badge patch">Patch ${esc(m.patch)}</span></div></div></div>
      </button>
      ${tot}
      <div class="foot"><button type="button" class="toggle" data-toggle="${m.id}" data-focus="tg-${m.id}" aria-pressed="${got}">${got ? check + "Collected" : "Not collected"}</button></div>
    </article>`;
  }

  function renderCollection(T) {
    const list = filtered();
    $("grid").innerHTML = list.map(card).join("");
    $("grid-empty").hidden = list.length > 0;
    $("col-count").textContent = `Showing ${list.length} of ${T.total} mounts. ${T.got} collected.`;
    document.querySelectorAll("[data-status]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.status === ui.status)));
    $("q").value !== ui.q && ($("q").value = ui.q);
    $("f-exp").value = ui.exp;
    $("f-trial").value = ui.trial;
    $("f-sort").value = ui.sort;
  }

  function fillSelects() {
    $("f-exp").innerHTML = `<option value="">All expansions</option>` + EXPANSIONS.map((e) => `<option value="${e.id}">${esc(e.name)}</option>`).join("");
    $("f-trial").innerHTML =
      `<option value="">All trials</option>` +
      EXPANSIONS.map(
        (e) => `<optgroup label="${esc(e.name)}">${TRIALS.filter((t) => t.exp === e.id).map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join("")}</optgroup>`
      ).join("");
  }

  /* ---------- trial farm ---------- */
  function trialRow(t) {
    const ms = mountsOfTrial(t.id);
    const allGot = ms.every(isGot);
    const pills = ms
      .map((m) => `<button type="button" class="mpill${isGot(m) ? " got" : ""}" data-open="${m.id}">${icon(m, "")}${esc(m.name)}</button>`)
      .join("");
    let mid;
    if (t.totem) {
      const have = totems(t.id);
      const need = t.totem.qty;
      const left = Math.max(0, need - have);
      mid = `<div class="tot">
        <div class="line"><span>${esc(t.totem.name)}</span><b>${have} / ${need}</b></div>
        ${meter(pct(have, need))}
        <div class="line"><span>${left ? `${left} remaining · ${fmtPct(pct(have, need))}` : "Enough to buy the mount"}</span>
          <button type="button" class="linkbtn" data-reset="${t.id}" data-focus="rs-${t.id}">Reset</button></div>
        ${counter(t.id, t.totem.name + " count")}
      </div>`;
    } else {
      mid = `<p class="dropnote">No totem exchange here. The mounts only drop.</p>`;
    }
    return `<div class="trial-row${allGot ? " done" : ""}">
      <div><h3>${esc(t.name)}</h3>
        <div class="sub">Level ${t.level} · item level ${t.ilvl} · Patch ${esc(t.patch)}</div>
        <div class="mounts">${pills}</div></div>
      ${mid}
      <div class="act">
        <div class="runs"><span>Runs</span><b>${runs(t.id)}</b></div>
        <button type="button" class="btn" data-run="${t.id}" data-focus="run-${t.id}">Log a run</button>
        ${runs(t.id) ? `<button type="button" class="linkbtn" data-unrun="${t.id}" data-focus="ur-${t.id}">Remove one run</button>` : ""}
      </div>
    </div>`;
  }

  function renderFarm() {
    document.querySelectorAll("[data-farm]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.farm === ui.farm)));
    const html = EXPANSIONS.map((e) => {
      let ts = TRIALS.filter((t) => t.exp === e.id);
      if (ui.farm === "open") ts = ts.filter((t) => mountsOfTrial(t.id).some((m) => !isGot(m)));
      if (!ts.length) return "";
      const r = ts.reduce((s, t) => s + runs(t.id), 0);
      return `<section class="exp-group"><h2>${esc(e.name)} <small>${ts.length} trials · ${r} runs</small></h2>${ts.map(trialRow).join("")}</section>`;
    }).join("");
    $("farm-list").innerHTML = html || `<p class="empty">Every trial mount is collected. Nothing left to farm.</p>`;
  }

  /* ---------- statistics ---------- */
  function renderStats(T) {
    const most = TRIALS.slice().sort((a, b) => runs(b.id) - runs(a.id))[0];
    const complete = T.byExp.filter((x) => x.left === 0).length;
    $("stats-lede").textContent = `${T.got} of ${T.total} mounts collected across ${EXPANSIONS.length} expansions.`;
    $("stats-cards").innerHTML = [
      stat(fmtPct(T.p), "Overall completion", true),
      stat(T.left, "Mounts remaining"),
      stat(T.allRuns, "Total farming runs"),
      stat(complete + " / " + EXPANSIONS.length, "Expansions complete", true),
      stat(runs(most.id) ? runs(most.id) + " runs" : "None yet", runs(most.id) ? "Most farmed: " + most.name : "Most farmed trial"),
    ].join("");
    $("stats-exp").innerHTML = bars(T.byExp.map((x) => ({ label: x.e.name, p: x.p, value: `${fmtPct(x.p)} · ${x.left} left` })));

    const remain = MOUNTS.filter((m) => !isGot(m) && progress(m))
      .map((m) => ({ m, p: progress(m) }))
      .filter((x) => x.p.left > 0)
      .sort((a, b) => b.p.left - a.p.left || a.m.name.localeCompare(b.m.name))
      .slice(0, 8);
    $("stats-remain").innerHTML = remain.length
      ? bars(remain.map(({ m, p }) => ({ label: m.name, p: pct(p.left, p.need), value: `${p.left} left` })))
      : `<p class="hint">No uncollected mount needs more totems.</p>`;

    const ran = TRIALS.filter((t) => runs(t.id) > 0).sort((a, b) => runs(b.id) - runs(a.id));
    const top = ran.length ? runs(ran[0].id) : 1;
    $("stats-runs").innerHTML = ran.length
      ? bars(ran.map((t) => ({ label: t.name, p: pct(runs(t.id), top), value: `${runs(t.id)}` })))
      : `<p class="hint">No runs logged yet. Use Log a run on the Trial Farm page after each clear.</p>`;
  }

  /* ---------- settings ---------- */
  let downloads = null;
  function renderSettings() {
    $("p-auto").checked = state.prefs.autoTotems;
    $("p-per").value = state.prefs.totemsPerRun;
    $("p-per").disabled = !state.prefs.autoTotems;
  }

  /* ---------- detail dialog ---------- */
  function renderDetail() {
    if (!openMount) return;
    const m = MOUNTS.find((x) => x.id === openMount);
    const got = isGot(m);
    const p = progress(m);
    const trs = m.trials.map((id) => trialById[id]);
    const trialFacts = trs
      .map((t) => `<dt>Trial</dt><dd>${esc(t.name)}<br><small class="hint">Level ${t.level} · item level ${t.ilvl} · Patch ${esc(t.patch)}</small></dd>`)
      .join("");
    const ex = p
      ? `<div class="box">
          <div class="rowc"><b>${esc(p.trial.totem.name)}</b><span>${p.have} / ${p.need} · ${p.left} remaining · ${fmtPct(p.pct)}</span></div>
          ${meter(p.pct)}
          <div class="rowc">${counter(p.trial.id, p.trial.totem.name + " count")}<button type="button" class="linkbtn" data-reset="${p.trial.id}">Reset count</button></div>
          <small class="hint">Exchange: ${esc(npcText(NPCS[p.trial.totem.npc]))}</small>
        </div>`
      : `<div class="box"><span>No totem exchange. This mount only drops.</span></div>`;
    $("detail-body").innerHTML = `<div class="dbody">
      <div class="dtop">${icon(m)}<div><h2 id="d-title">${esc(m.name)}</h2><div class="badges">${badge(m.exp)}<span class="badge patch">Patch ${esc(m.patch)}</span></div></div>
        <button type="button" class="x" data-close aria-label="Close">×</button></div>
      <dl class="facts">
        <dt>Expansion</dt><dd>${esc(expById[m.exp].name)}</dd>
        ${trialFacts}
        <dt>How it drops</dt><dd>${esc(m.drop)}${m.trials.length > 1 ? " from any of these trials" : ""}</dd>
        <dt>Availability</dt><dd>Currently obtainable</dd>
        ${m.note ? `<dt>Note</dt><dd>${esc(m.note)}</dd>` : ""}
        <dt>Runs logged</dt><dd>${m.trials.reduce((s, id) => s + runs(id), 0)}</dd>
        ${got ? `<dt>Collected</dt><dd>${esc(new Date(state.collected[m.id]).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }))}</dd>` : ""}
      </dl>
      ${ex}
      <div class="row"><button type="button" class="toggle" data-toggle="${m.id}" data-focus="dtg-${m.id}" aria-pressed="${got}">${got ? check + "Collected" : "Mark as collected"}</button></div>
      <small class="hint">Source: <a href="https://ffxiv.consolegameswiki.com/wiki/${encodeURIComponent(m.name.replace(/ /g, "_"))}${m.id === "rathalos" ? "_(Mount)" : ""}" target="_blank" rel="noopener">this mount on the FFXIV wiki</a></small>
    </div>`;
  }

  /* ---------- render everything, keeping focus where it was ---------- */
  function render() {
    const f = document.activeElement?.dataset?.focus;
    const T = totals();
    renderDashboard(T);
    renderCollection(T);
    renderFarm();
    renderStats(T);
    renderSettings();
    renderDetail();
    if (f) {
      const scope = $("detail").open ? $("detail") : document;
      scope.querySelector(`[data-focus="${f}"]`)?.focus();
    }
  }

  /* ---------- changes, with undo ---------- */
  let undoState = null;
  let toastTimer = null;
  function toast(text, undoable = true) {
    $("toast-text").textContent = text;
    $("toast-undo").hidden = !undoable;
    $("toast").hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ($("toast").hidden = true), 6000);
  }
  function change(fn, message) {
    undoState = JSON.stringify(state);
    fn(state);
    store.save(state);
    render();
    if (message) toast(message);
  }

  function setTotems(tid, value) {
    const n = store.clampInt(value);
    if (n === totems(tid)) return render();
    change((s) => {
      if (n) s.totems[tid] = n;
      else delete s.totems[tid];
      store.log(s, "totems", tid, n);
    });
  }

  function toggle(mid) {
    const m = MOUNTS.find((x) => x.id === mid);
    const was = isGot(m);
    change(
      (s) => {
        if (was) delete s.collected[mid];
        else s.collected[mid] = new Date().toISOString();
        store.log(s, was ? "uncollect" : "collect", mid);
      },
      was ? `${m.name} moved back to not collected.` : `${m.name} collected.`
    );
  }

  function logRun(tid) {
    const t = trialById[tid];
    const add = state.prefs.autoTotems && t.totem ? state.prefs.totemsPerRun : 0;
    change(
      (s) => {
        s.runs[tid] = runs(tid) + 1;
        if (add) s.totems[tid] = store.clampInt(totems(tid) + add);
        store.log(s, "run", tid, s.runs[tid]);
      },
      `Run ${runs(tid) + 1} logged for ${t.name}.` + (add ? ` Added ${add} totem${add > 1 ? "s" : ""}.` : t.totem ? " Update your totems if you got any." : "")
    );
    if (t.totem && !add) {
      const input = document.querySelector(`#page-farm [data-totem="${tid}"]`);
      input?.focus();
      input?.select();
    }
  }

  /* ---------- events ---------- */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button, [data-open]");
    if (!b) return;
    const d = b.dataset;
    if (d.toggle) toggle(d.toggle);
    else if (d.open) {
      openMount = d.open;
      renderDetail();
      if (!$("detail").open) $("detail").showModal();
    } else if (d.inc) setTotems(d.inc, totems(d.inc) + 1);
    else if (d.dec) setTotems(d.dec, totems(d.dec) - 1);
    else if (d.reset) {
      if (!totems(d.reset)) return;
      change((s) => {
        delete s.totems[d.reset];
        store.log(s, "totems", d.reset, 0);
      }, `Totems reset for ${trialById[d.reset].name}.`);
    } else if (d.run) logRun(d.run);
    else if (d.unrun) {
      change((s) => {
        s.runs[d.unrun] = Math.max(0, runs(d.unrun) - 1);
        if (!s.runs[d.unrun]) delete s.runs[d.unrun];
      }, `Removed one run from ${trialById[d.unrun].name}.`);
    } else if (d.status) {
      ui.status = d.status;
      render();
    } else if (d.farm) {
      ui.farm = d.farm;
      render();
    } else if ("close" in d) $("detail").close();
  });

  // Totem count typed by hand: saved when you leave the field or press Enter.
  document.addEventListener("change", (e) => {
    const tid = e.target.dataset?.totem;
    if (tid) setTotems(tid, e.target.value);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.dataset?.totem) e.target.blur();
  });
  // Block characters that can never be a valid count (minus, decimals, exponents).
  document.addEventListener("beforeinput", (e) => {
    if (e.target.dataset?.totem && e.data && /[^0-9]/.test(e.data)) e.preventDefault();
  });

  // Missing icon: swap in a lettered placeholder.
  document.addEventListener(
    "error",
    (e) => {
      const img = e.target;
      if (img.tagName !== "IMG" || !img.dataset.ph) return;
      const span = document.createElement("span");
      span.className = (img.className ? img.className + " " : "") + "ph";
      span.textContent = img.dataset.ph;
      img.replaceWith(span);
    },
    true
  );

  $("detail").addEventListener("close", () => (openMount = null));
  $("detail").addEventListener("click", (e) => e.target === $("detail") && $("detail").close());

  $("q").addEventListener("input", (e) => {
    ui.q = e.target.value;
    render();
  });
  $("f-exp").addEventListener("change", (e) => ((ui.exp = e.target.value), render()));
  $("f-trial").addEventListener("change", (e) => ((ui.trial = e.target.value), render()));
  $("f-sort").addEventListener("change", (e) => ((ui.sort = e.target.value), render()));
  $("f-clear").addEventListener("click", () => {
    Object.assign(ui, { q: "", status: "all", exp: "", trial: "", sort: "expansion" });
    render();
  });

  $("toast-undo").addEventListener("click", () => {
    if (!undoState) return;
    state = store.sanitize(JSON.parse(undoState));
    undoState = null;
    store.save(state);
    render();
    toast("Undone.", false);
  });

  /* settings */
  $("p-auto").addEventListener("change", (e) => change((s) => (s.prefs.autoTotems = e.target.checked)));
  $("p-per").addEventListener("change", (e) => change((s) => (s.prefs.totemsPerRun = Math.max(1, store.clampInt(e.target.value, 99)))));

  const exportText = () => JSON.stringify({ app: "Eorzea Mount Ledger", exportedAt: new Date().toISOString(), ...state }, null, 2);
  const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const msg = (text, ok) => {
    $("imp-msg").textContent = text;
    $("imp-msg").className = "msg " + (ok ? "ok" : "bad");
  };
  $("exp-dl").addEventListener("click", async () => {
    const filename = `eorzea-mount-ledger-${today()}.json`;
    // Inside Claude the page asks the platform to save the file;
    // on a normal website (GitHub Pages) a plain download link does it.
    if (!downloads) {
      const url = URL.createObjectURL(new Blob([exportText()], { type: "application/json" }));
      const a = Object.assign(document.createElement("a"), { href: url, download: filename });
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return msg("Backup downloaded.", true);
    }
    try {
      await downloads.save({ filename, data: exportText() });
      msg("Backup saved.", true);
    } catch (err) {
      msg(err?.code === "declined" ? "Download cancelled." : "Download is not available here. Use Copy JSON instead.", false);
    }
  });
  $("exp-copy").addEventListener("click", async () => {
    const txt = exportText();
    try {
      await navigator.clipboard.writeText(txt);
      msg("Copied. Paste it somewhere safe, like a note or a .json file.", true);
    } catch {
      $("imp-text").value = txt;
      $("imp-text").select();
      msg("Copying was blocked, so the JSON is in the box below. Select it and copy.", false);
    }
  });

  function importText(txt) {
    let raw;
    try {
      raw = JSON.parse(txt);
    } catch {
      return msg("That is not valid JSON. Check that you pasted the whole file.", false);
    }
    if (!raw || typeof raw !== "object" || !("collected" in raw || "totems" in raw || "runs" in raw)) {
      return msg("This JSON is not an Eorzea Mount Ledger backup.", false);
    }
    const clean = store.sanitize(raw);
    change((s) => Object.assign(s, clean));
    const n = Object.keys(clean.collected).length;
    msg(`Imported: ${n} collected mount${n === 1 ? "" : "s"}, totems for ${Object.keys(clean.totems).length} trials, ${Object.values(clean.runs).reduce((a, b) => a + b, 0)} runs.`, true);
    toast("Backup imported.");
  }
  $("imp-go").addEventListener("click", () => importText($("imp-text").value));
  $("imp-file").addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    importText(await f.text());
    e.target.value = "";
  });

  $("reset").addEventListener("click", () => $("confirm").showModal());
  $("confirm").addEventListener("close", () => {
    if ($("confirm").returnValue !== "yes") return;
    change((s) => {
      const prefs = s.prefs;
      Object.assign(s, store.blank(), { prefs });
    }, "All data reset.");
  });

  /* ---------- pages (hash routing) ---------- */
  const PAGES = ["dashboard", "collection", "farm", "stats", "settings"];
  function route() {
    const page = PAGES.includes(location.hash.slice(1)) ? location.hash.slice(1) : "dashboard";
    PAGES.forEach((p) => ($("page-" + p).hidden = p !== page));
    document.querySelectorAll(".nav a").forEach((a) => (a.dataset.page === page ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
    // On phones the nav scrolls sideways: bring the active page into view.
    const nav = document.querySelector(".nav");
    const cur = nav.querySelector("[aria-current]");
    if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = cur.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2;
    window.scrollTo(0, 0);
  }
  addEventListener("hashchange", route);

  /* ---------- save status ---------- */
  const syncText = {
    account: "Saved to your Claude account",
    local: "Saved in this browser",
    none: "Not saving: storage is blocked",
  };
  store.setStatusListener((s) => {
    $("sync").textContent = syncText[s];
    $("sync").className = "sync " + s;
    $("save-where").textContent =
      s === "account"
        ? "Your progress saves to your Claude account automatically, so it follows you to other devices. A backup file is still handy."
        : "Your progress saves in this browser. Download a backup now and then so you never lose it.";
  });

  $("about").innerHTML = `${MOUNTS.length} mounts from ${TRIALS.length} Extreme trials, up to patch ${esc(SOURCE.latestPatch)}. Data from the <a href="${SOURCE.url}" target="_blank" rel="noopener">${esc(
    SOURCE.name
  )}</a>, checked ${esc(SOURCE.checked)}. Mount icons © SQUARE ENIX, via the same wiki. Sidequest reward mounts such as Kirin, Firebird, Kamuy of the Nine Tails, Landerwaffe and Apocryphal Bahamut are left out because they are not trial drops.`;

  /* Markdown export of the page hands over the full list, not only what the filter shows. */
  addEventListener("claude:export", (e) =>
    e.detail?.setRows?.(
      "#grid",
      MOUNTS.map((m) => {
        const p = progress(m);
        return {
          Mount: m.name,
          Expansion: expById[m.exp].name,
          Trial: m.trials.map((id) => trialById[id].name).join(", "),
          Patch: m.patch,
          Status: isGot(m) ? "Collected" : "Not collected",
          Totems: p ? `${p.have} / ${p.need} ${p.trial.totem.name}` : "Drop only",
        };
      })
    )
  );

  /* Filters survive a page update. */
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ ...ui }));

  function start(data) {
    if (data && typeof data === "object") for (const k of Object.keys(ui)) if (typeof data[k] === typeof ui[k]) ui[k] = data[k];
    fillSelects();
    route();
    render();
    // Connect to the account database in the background; redraw if it had newer progress.
    store.connect(state).then((remote) => {
      if (remote) {
        state = remote;
        render();
      }
    });
    window.claude?.use?.("downloads").then((d) => (downloads = d));
    // Outside Claude: register the service worker so the app installs and works offline.
    if (!window.claude && "serviceWorker" in navigator && location.protocol === "https:") {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
  }
  hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}
