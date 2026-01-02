/* ============================================================
   view_tidalladder.js — Tidal Ladder (finalised)
   ============================================================ */

"use strict";

// Parse integer safely
function tl_int(v) {
  if (!v) return null;
  let t = v.trim();
  if (t === "") return null;
  let n = Number(t);
  return Number.isFinite(n) ? n : null;
}

// HH:MM formatting
function tl_fmt(h, m) {
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

// Add minutes, wrap 24h
function tl_addMinutes(h, m, minutes) {
  let total = h * 60 + m + minutes;
  total = ((total % 1440) + 1440) % 1440;
  return { h: Math.floor(total / 60), m: total % 60 };
}

function init_tidalladder() {

  const view = document.getElementById("view-tidalladder");
  if (!view) return;

  // ------------------------------------------------------------
  // UI
  // ------------------------------------------------------------
  view.innerHTML = `
    ${backButtonHTML()}
    <h2 style="text-align:center;">Tidal Ladder</h2>

    <div class="form-card">

      <div class="dst-section-title first">Base Time HW</div>

      <div class="dst-row" style="justify-content:center;">
        <div class="dst-label">HW</div>

        <div class="dst-time-row" style="justify-content:center;">
          <input id="tl-hour" class="dst-input-small"
                 type="number" inputmode="numeric" placeholder="00">
          <span class="dst-sep">:</span>
          <input id="tl-min" class="dst-input-small"
                 type="number" inputmode="numeric" placeholder="00">
        </div>
      </div>

      <div class="button-row" style="margin-top:18px; justify-content:center;">
        <button class="secondary danger" id="tl-clear">Clear</button>
        <button class="primary" id="tl-gen">Generate</button>
      </div>

      <div id="tl-error" class="ti-error"></div>

      <div id="tl-ladder"
           style="text-align:center; margin-top:20px; font-size:20px; line-height:1.6;"></div>

    </div>
  `;

  // ------------------------------------------------------------
  // DOM refs
  // ------------------------------------------------------------
  const hEl = document.getElementById("tl-hour");
  const mEl = document.getElementById("tl-min");

  const btnC = document.getElementById("tl-clear");
  const btnG = document.getElementById("tl-gen");

  const errBox = document.getElementById("tl-error");
  const outBox = document.getElementById("tl-ladder");

  function showError(msg) { errBox.textContent = msg; }
  function clearError()   { errBox.textContent = ""; }
  function clearOutput()  { outBox.innerHTML = ""; }

  // ------------------------------------------------------------
  // GENERATE LADDER (three-row pattern)
  // ------------------------------------------------------------
  function generate() {
    clearError();
    clearOutput();

    let H = tl_int(hEl.value);
    let M = tl_int(mEl.value);

    if (H === null || M === null || H < 0 || H > 23 || M < 0 || M > 59) {
      showError("Enter a valid HW time (00:00–23:59).");
      return;
    }

    let html = `<div class="dst-section-title">Tidal Ladder</div>`;

    // Start at HW - 5h30m → offset = -5
    let t = tl_addMinutes(H, M, -(5 * 60 + 30));

    // NEGATIVE SIDE: -5 … -1
    for (let n = -5; n <= -1; n++) {
      html += `<div style="color:#000;">${tl_fmt(t.h, t.m)}</div>`;
      html += `<div style="color:#666;">${n}</div>`;
      t = tl_addMinutes(t.h, t.m, 60);
    }

    // ZERO BEFORE HW
    html += `<div style="color:#000;">${tl_fmt(t.h, t.m)}</div>`;
    html += `<div style="color:#666;">0</div>`;

    // HW ROW (bold, blue)
    html += `<div style="color:#007aff; font-weight:700;">${tl_fmt(H, M)} HW</div>`;
    html += `<div style="color:#666;">0</div>`;

    // POSITIVE SIDE:
    // +1 … +6 with label, +7 WITHOUT final label (just the time)
    let tp = tl_addMinutes(H, M, 30);

    for (let p = 1; p <= 7; p++) {
      html += `<div style="color:#000;">${tl_fmt(tp.h, tp.m)}</div>`;
      if (p <= 6) {
        html += `<div style="color:#666;">+${p}</div>`;
      }
      tp = tl_addMinutes(tp.h, tp.m, 60);
    }

    outBox.innerHTML = html;
  }

  // ------------------------------------------------------------
  // CLEAR
  // ------------------------------------------------------------
  function clearAll() {
    hEl.value = "";
    mEl.value = "";
    clearError();
    clearOutput();
  }

  btnC.addEventListener("click", clearAll);
  btnG.addEventListener("click", generate);

  // iPhone-safe delegation
  view.addEventListener("click", (ev) => {
    if (ev.target.id === "tl-clear") clearAll();
    if (ev.target.id === "tl-gen") generate();
  });
}
