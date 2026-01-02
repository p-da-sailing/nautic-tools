/* ============================================================
   view_timecalc.js — Time Calculator (Days + HH:MM)
   ============================================================ */

"use strict";

function init_timecalc() {
  const view = document.getElementById("view-timecalc");
  if (!view) return;

  // ------------------------------------------------------------
  // UI
  // ------------------------------------------------------------
  view.innerHTML = `
    ${backButtonHTML()}
    <h2 class="title-center">Time Calculator</h2>

    <div class="form-card">

      <div class="dst-table">

        <!-- Time A -->
        <div class="dst-section-title first">Time A</div>
        <div class="dst-row">
          <div class="dst-label">DD : HH : MM</div>
          <div class="tc-time-row">
            <input id="tc-a-d" class="dst-input-small" type="number"
                   inputmode="numeric" placeholder="0">
            <span class="dst-sep">:</span>
            <input id="tc-a-h" class="dst-input-small" type="number"
                   inputmode="numeric" placeholder="00">
            <span class="dst-sep">:</span>
            <input id="tc-a-m" class="dst-input-small" type="number"
                   inputmode="numeric" placeholder="00">
          </div>
        </div>

        <!-- Time B -->
        <div class="dst-section-title">Time B</div>
        <div class="dst-row">
          <div class="dst-label">DD : HH : MM</div>
          <div class="tc-time-row">
            <input id="tc-b-d" class="dst-input-small" type="number"
                   inputmode="numeric" placeholder="0">
            <span class="dst-sep">:</span>
            <input id="tc-b-h" class="dst-input-small" type="number"
                   inputmode="numeric" placeholder="00">
            <span class="dst-sep">:</span>
            <input id="tc-b-m" class="dst-input-small" type="number"
                   inputmode="numeric" placeholder="00">
          </div>
        </div>

        <!-- Operation -->
        <div class="dst-section-title">Operation</div>
        <div class="dst-row" style="justify-content:center;">
          <div class="segmented" data-key="op">
            <div class="seg-btn active" data-val="+">+</div>
            <div class="seg-btn" data-val="-">−</div>
          </div>
        </div>

      </div>

      <!-- Buttons -->
      <div class="button-row" style="margin-top:18px; justify-content:center;">
        <button class="secondary danger" id="tc-clear">Clear</button>
        <button class="primary" id="tc-calc">Calculate</button>
      </div>

      <div id="tc-error" class="ti-error"></div>
      <div id="tc-result" class="ti-result"></div>

    </div>
  `;

  // ------------------------------------------------------------
  // DOM references
  // ------------------------------------------------------------
  const aD = document.getElementById("tc-a-d");
  const aH = document.getElementById("tc-a-h");
  const aM = document.getElementById("tc-a-m");

  const bD = document.getElementById("tc-b-d");
  const bH = document.getElementById("tc-b-h");
  const bM = document.getElementById("tc-b-m");

  const errBox = document.getElementById("tc-error");
  const resBox = document.getElementById("tc-result");

  let operation = "+";

  // Operator segmented
  const opSeg = view.querySelector(".segmented[data-key='op']");
  opSeg.querySelectorAll(".seg-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      opSeg.querySelectorAll(".seg-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      operation = btn.getAttribute("data-val");
    });
  });

  // ------------------------------------------------------------
  // Helpers
  // ------------------------------------------------------------
  function parse(input) {
    const v = Number(input.value);
    return Number.isFinite(v) ? v : 0;
  }

  function toMinutes(d, h, m) {
    return ((d * 24 + h) * 60) + m;
  }

  // Signed days / HH:MM
  function fmtDHM(totalMins) {
    if (totalMins === 0) return "0 d 00:00";

    if (totalMins > 0) {
      let mins = totalMins;
      const days = Math.floor(mins / 1440);
      mins = mins % 1440;
      const hours = Math.floor(mins / 60);
      const minutes = mins % 60;
      return `${days} d ${String(hours).padStart(2,"0")}:${String(minutes).padStart(2,"0")}`;
    } else {
      // Negative: represent e.g. -3h as -1 d 21:00
      let minsAbs = Math.abs(totalMins);
      let days = Math.ceil(minsAbs / 1440);
      const back = days * 1440 - minsAbs; // minutes into the last day
      const hours = Math.floor(back / 60);
      const minutes = back % 60;
      return `-${days} d ${String(hours).padStart(2,"0")}:${String(minutes).padStart(2,"0")}`;
    }
  }

  // Total hours:MM (always positive, for display)
  function fmtHoursPositive(totalMins) {
    let mins = Math.abs(totalMins);
    const hours = Math.floor(mins / 60);
    const minutes = mins % 60;
    return `${hours}:${String(minutes).padStart(2,"0")}`;
  }

  function showError(msg) {
    errBox.textContent = msg;
  }
  function clearError() { errBox.textContent = ""; }

  function clearResult() { resBox.textContent = ""; }

  // ------------------------------------------------------------
  // Calculate
  // ------------------------------------------------------------
  function calculate() {
    clearError();
    clearResult();

    let A = toMinutes(parse(aD), parse(aH), parse(aM));
    let B = toMinutes(parse(bD), parse(bH), parse(bM));

    if (A < 0 || B < 0) {
      showError("Values must be non-negative.");
      return;
    }

    let result;

    if (operation === "+") {
      result = A + B;
      // PLUS: line1 = D HH:MM, line2 = total hours
      resBox.innerHTML = `
        <div>${fmtDHM(result)}</div>
        <div>${fmtHoursPositive(result)}</div>
      `;
    } else {
      // MINUS
      // Pure signed difference:
      const diff = A - B;

      if (diff >= 0) {
        // normal positive diff
        resBox.innerHTML = `
          <div>${fmtDHM(diff)}</div>
          <div>${fmtHoursPositive(diff)}</div>
        `;
      } else {
        // A < B: we want:
        // line1: negative days, e.g. -1 d 21:00
        // line2: wrapped positive hours, e.g. 21:00 (24h - 3h)
        const wrap = ((diff % 1440) + 1440) % 1440; // 0..1439
        resBox.innerHTML = `
          <div>${fmtDHM(diff)}</div>
          <div>${fmtHoursPositive(wrap)}</div>
        `;
      }
    }
  }

  // ------------------------------------------------------------
  // Clear
  // ------------------------------------------------------------
  function clearAll() {
    aD.value = aH.value = aM.value = "";
    bD.value = bH.value = bM.value = "";
    clearError();
    clearResult();
  }

  document.getElementById("tc-calc").addEventListener("click", calculate);
  document.getElementById("tc-clear").addEventListener("click", clearAll);

  // iPhone fallback
  view.addEventListener("click", (e) => {
    if (e.target.id === "tc-calc") calculate();
    if (e.target.id === "tc-clear") clearAll();
  });
}
