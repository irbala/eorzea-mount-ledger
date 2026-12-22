/*
 * Player progress: one plain JSON object, saved in two places.
 *
 * 1. localStorage, instantly, so the page opens with your data even offline.
 * 2. Your private space in the artifact database (data/users/<your id>),
 *    so progress follows you to other devices and survives a cleared browser.
 *
 * Shape of the saved state (version 1):
 * {
 *   v: 1,
 *   collected: { [mountId]: ISO date it was marked },   // a mount is collected if it has a key here
 *   totems:    { [trialId]: number },                   // balance per TRIAL, shared by its mounts
 *   runs:      { [trialId]: number },                   // farming runs logged per trial
 *   history:   [ { t: ISO date, kind, id, n? } ],        // newest first, capped
 *   prefs:     { autoTotems: false, totemsPerRun: 1 },
 *   updatedAt: ISO date
 * }
 * Totems are never cleared when a mount is collected, so the history stays.
 */
import { MOUNTS, TRIALS } from "./data.js";

const KEY = "eml-state-v1";
const HISTORY_CAP = 200;
export const TOTEM_MAX = 999; // the in-game stack size for a currency item

const mountIds = new Set(MOUNTS.map((m) => m.id));
const trialIds = new Set(TRIALS.map((t) => t.id));

export function blank() {
  return { v: 1, collected: {}, totems: {}, runs: {}, history: [], prefs: { autoTotems: false, totemsPerRun: 1 }, updatedAt: null };
}

/* Whole number between 0 and max; anything else becomes the nearest valid value. */
export function clampInt(value, max = TOTEM_MAX) {
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(n, max);
}

/*
 * Turns anything (an import, an old save) into a valid state.
 * Unknown ids are dropped, numbers are clamped, so a bad file cannot break the app.
 */
export function sanitize(raw) {
  const s = blank();
  if (!raw || typeof raw !== "object") return s;
  for (const [id, when] of Object.entries(raw.collected || {})) {
    if (mountIds.has(id)) s.collected[id] = typeof when === "string" && !isNaN(Date.parse(when)) ? when : new Date().toISOString();
  }
  for (const [id, n] of Object.entries(raw.totems || {})) if (trialIds.has(id) && clampInt(n)) s.totems[id] = clampInt(n);
  for (const [id, n] of Object.entries(raw.runs || {})) if (trialIds.has(id) && clampInt(n, 99999)) s.runs[id] = clampInt(n, 99999);
  if (Array.isArray(raw.history)) {
    s.history = raw.history
      .filter((h) => h && typeof h.t === "string" && typeof h.kind === "string" && (mountIds.has(h.id) || trialIds.has(h.id)))
      .slice(0, HISTORY_CAP)
      .map((h) => ({ t: h.t, kind: h.kind, id: h.id, ...(Number.isFinite(h.n) ? { n: h.n } : {}) }));
  }
  const p = raw.prefs || {};
  s.prefs.autoTotems = p.autoTotems === true;
  s.prefs.totemsPerRun = Math.max(1, clampInt(p.totemsPerRun ?? 1, 99));
  s.updatedAt = typeof raw.updatedAt === "string" ? raw.updatedAt : null;
  return s;
}

export function loadLocal() {
  try {
    const txt = localStorage.getItem(KEY);
    return txt ? sanitize(JSON.parse(txt)) : null;
  } catch {
    return null;
  }
}

function saveLocal(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

/* ---------- account sync (artifact database) ---------- */

let docRef = null;
let writing = false;
let pending = null;
let onStatus = () => {};

export function setStatusListener(fn) {
  onStatus = fn;
}

async function flush() {
  if (!docRef || writing || !pending) return;
  writing = true;
  const data = pending;
  pending = null;
  try {
    await docRef.set(JSON.parse(JSON.stringify(data)));
    onStatus("account");
  } catch {
    onStatus("local");
  }
  writing = false;
  if (pending) flush();
}

let timer = null;
export function save(state) {
  state.updatedAt = new Date().toISOString();
  const ok = saveLocal(state);
  if (docRef) {
    pending = state;
    clearTimeout(timer);
    timer = setTimeout(flush, 600); // one write at a time, batched while you click
  } else onStatus(ok ? "local" : "none");
}

/*
 * Connects to the database once it is ready. Resolves with the newer of the
 * account copy and the local copy, or null if nothing changed.
 * Never writes before the read has answered from the server.
 */
export async function connect(local) {
  try {
    const db = await window.claude?.use?.("db");
    const user = await window.claude?.use?.("user");
    if (!db || !user) return null;
    const id = await user.id();
    if (!id) return null;
    const ref = db.collection("data/users/" + id).doc("ledger");
    const snap = await Promise.race([ref.get(), new Promise((_, no) => setTimeout(() => no(new Error("timeout")), 10000))]);
    if (snap.metadata?.fromCache) return null;
    docRef = ref;
    const remote = snap.exists ? sanitize(snap.data()) : null;
    const localTime = Date.parse(local?.updatedAt || 0) || 0;
    const remoteTime = Date.parse(remote?.updatedAt || 0) || 0;
    if (remote && remoteTime >= localTime) {
      saveLocal(remote);
      onStatus("account");
      return remote;
    }
    if (local && local.updatedAt) {
      pending = local;
      flush();
    } else onStatus("account");
    return null;
  } catch {
    return null;
  }
}

/* Adds an entry to the history list, newest first. */
export function log(state, kind, id, n) {
  state.history.unshift({ t: new Date().toISOString(), kind, id, ...(n !== undefined ? { n } : {}) });
  if (state.history.length > HISTORY_CAP) state.history.length = HISTORY_CAP;
}
