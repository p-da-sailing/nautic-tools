/* ============================================================
   view_rule12.js — Rule of 12
   1:1 Swift-Logik, Layout wie DST
   ============================================================ */

"use strict";

function init_rule12() {
  const view = document.getElementById("view-rule12");
  if (!view) return;

  // ------------------------------------------------------------
  // UI
  // ------------------------------------------------------------
  view.innerHTML = `
    ${backButtonHTML()}
    <h2 class="title-center">Rule of 12</h2>

    <div class="form-card">
      <div class="dst-table">

        <!-- HIGH WATER TIME -->
        <div class="dst-section-title first">HIGH WATER TIME</div>
        <div class="dst-row">
          <div class="dst-label">HH : MM</div>
          <div class="dst-time-row">
            <input id="r12-hh" class="dst-input-small dst-input-time"
                   type="number" inputmode="numeric" min="0" max="23" placeholder="12">
            <span class="dst-sep">:</span>
            <input id="r12-mm" class="dst-input-small dst-input-time"
                   type="number" inputmode="numeric" min="0" max="59" placeholder="30">
          </div>
        </div>

        <!-- HEIGHTS (HoT) -->
        <div class="dst-section-title">HEIGHTS (HoT) (m)</div>

        <div class="dst-row">
          <div class="dst-label">LW before HW</div>
          <input id="r12-lw-before" class="dst-input"
                 type="text" inputmode="decimal" placeholder="1.0">
        </div>

        <div class="dst-row">
          <div class="dst-label">HW</div>
          <input id="r12-hw" class="dst-input"
                 type="text" inputmode="decimal" placeholder="6.0">
        </div>

        <div class="dst-row">
          <div class="dst-label">LW after HW</div>
          <input id="r12-lw-after" class="dst-input"
                 type="text" inputmode="decimal" placeholder="1.5">
        </div>

        <!-- CHART DATUM -->
        <div class="dst-section-title">CHART DATUM (OPTIONAL)</div>
        <div class="dst-row">
          <div class="dst-label">CD</div>
          <input id="r12-cd" class="dst-input"
                 type="text" inputmode="decimal" placeholder="0.0">
        </div>
      </div>

      <!-- Buttons -->
      <div class="button-row" style="margin-top:20px; justify-content:center;">
        <button class="secondary danger" id="r12-clear">Clear</button>
        <button class="primary" id="r12-calc">Calculate</button>
      </div>

      <!-- Results -->
      <div id="r12-results" class="rule12-results"></div>
    </div>
  `;

  // ------------------------------------------------------------
  // DOM refs
  // ------------------------------------------------------------
  const hh  = document.getElementById("r12-hh");
  const mm  = document.getElementById("r12-mm");
  const lwB = document.getElementById("r12-lw-before");
  const hw  = document.getElementById("r12-hw");
  const lwA = document.getElementById("r12-lw-after");
  const cd  = document.getElementById("r12-cd");
  const results = document.getElementById("r12-results");

  const btnClear = document.getElementById("r12-clear");
  const btnCalc  = document.getElementById("r12-calc");

  // ------------------------------------------------------------
  // Helpers
  // ------------------------------------------------------------
  function parseDec(str) {
    if (!str) return null;
    const cleaned = str.replace(",", ".");
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : null;
  }

  function formatTime(baseH, baseM, offsetHours) {
    let total = baseH * 60 + baseM + offsetHours * 60;
    while (total < 0) total += 1440;
    total = total % 1440;
    const H = Math.floor(total / 60);
    const M = total % 60;
    return `${String(H).padStart(2, "0")}:${String(M).padStart(2, "0")}`;
  }

  // Swift ruleFractions array :contentReference[oaicite:1]{index=1}
  const ruleFractions = [
    1.0,
    11 / 12.0,
    9  / 12.0,
    6  / 12.0,
    3  / 12.0,
    1  / 12.0,
    0.0,
    1  / 12.0,
    3  / 12.0,
    6  / 12.0,
    9  / 12.0,
    11 / 12.0,
    1.0
  ];

  // ------------------------------------------------------------
  // CALCULATE (1:1 zur Swift-Logik)
  // ------------------------------------------------------------
  function calculate() {
    results.innerHTML = "";

    const H = parseInt(hh.value, 10);
    const M = parseInt(mm.value, 10);

    if (!Number.isFinite(H) || !Number.isFinite(M) ||
        H < 0 || H > 23 || M < 0 || M > 59) {
      results.innerHTML = `<div class="ti-error">Enter valid HW time.</div>`;
      return;
    }

    const hwVal    = parseDec(hw.value);
    const lwBefore = parseDec(lwB.value);
    const lwAfter  = parseDec(lwA.value);
    const cdVal    = parseDec(cd.value);

    if (hwVal === null || lwBefore === null || lwAfter === null) {
      results.innerHTML = `<div class="ti-error">Enter valid height values.</div>`;
      return;
    }

    const rangePre  = hwVal - lwBefore;  // hw - LW before
    const rangePost = hwVal - lwAfter;   // hw - LW after  (Swift: hw - lwPost)

    let inner = `
      <div class="rule12-header">
        <div>±</div>
        <div>Time</div>
        <div>HoT</div>
        ${cdVal !== null ? `<div>WD</div>` : ""}
      </div>
    `;

    for (let i = 0; i < ruleFractions.length; i++) {
      const offset = i - 6;       // -6 .. +6
      const frac   = ruleFractions[i];

      const timeStr = formatTime(H, M, offset);

      let height;
      if (offset < 0) {
        // vor HW: hw - (rangePre * frac)
        height = hwVal - rangePre * frac;
      } else {
        // HW und nach HW: hw - (rangePost * frac)
        height = hwVal - rangePost * frac;
      }

      const hotStr = height.toFixed(2);
      const wdStr  = cdVal !== null ? (height + cdVal).toFixed(2) : "";

      const label =
        offset === 0 ? "HW" :
        offset > 0   ? `+${offset}` :
                       `${offset}`;

      const rowClass = offset === 0 ? "rule12-row hw-row" : "rule12-row";

      inner += `
        <div class="${rowClass}">
          <div class="r12-offset">${label}</div>
          <div class="r12-time">${timeStr}</div>
          <div class="r12-hot">${hotStr}</div>
          ${cdVal !== null ? `<div class="r12-wd">${wdStr}</div>` : ""}
        </div>
      `;
    }

    results.innerHTML =
      `<div class="rule12-table-wrapper"><div class="rule12-table">${inner}</div></div>`;
  }

  // ------------------------------------------------------------
  // CLEAR
  // ------------------------------------------------------------
  function clearAll() {
    hh.value  = "";
    mm.value  = "";
    lwB.value = "";
    hw.value  = "";
    lwA.value = "";
    cd.value  = "";
    results.innerHTML = "";
  }

  btnClear.addEventListener("click", clearAll);
  btnCalc.addEventListener("click", calculate);

  // kleiner Fallback für iOS-Touch (falls mal Event „verschluckt“)
  view.addEventListener("click", (ev) => {
    if (ev.target.id === "r12-clear") clearAll();
    if (ev.target.id === "r12-calc")  calculate();
  });
}
