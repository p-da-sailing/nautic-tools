/* ============================================================
   view_rule3.js — Rule of 3 Calculator
   Swift logic 1:1, unified card layout, iPhone-friendly
   ============================================================ */

"use strict";

// Convert decimal comma → dot
function r3_toNum(val) {
  if (typeof val !== "string") return Number(val) || 0;
  return Number(val.replace(",", ".")) || 0;
}

function init_rule3() {
  const view = document.getElementById("view-rule3");

  // ------------------------------------------------------------
  // UI
  // ------------------------------------------------------------
  view.innerHTML = `
    ${backButtonHTML()}
    <h2>Rule of 3</h2>

    <div class="form-card">
      <div class="dst-table">

        <!-- SECTION 1 -->
        <div class="dst-section-title first">Given Distance → Find Time B</div>

        <div class="dst-row">
          <div class="dst-label">Distance A (nm)</div>
          <input id="r3-distA1" class="dst-input" type="text" inputmode="decimal" placeholder="0">
        </div>

        <div class="dst-row">
          <div class="dst-label">Time A (min)</div>
          <input id="r3-timeA1" class="dst-input" type="text" inputmode="decimal" placeholder="0">
        </div>

        <div class="dst-row">
          <div class="dst-label">Distance B (nm)</div>
          <input id="r3-distB1" class="dst-input" type="text" inputmode="decimal" placeholder="0">
        </div>

        <div class="button-row" style="margin-top:12px; justify-content:center;">
          <button class="secondary danger" id="r3-clear1">Clear</button>
          <button class="primary" id="r3-calc1">Calculate</button>
        </div>

        <div id="r3-result1" style="text-align:center; margin-top:10px; font-size:18px; font-weight:600; color:#007aff;"></div>

        <!-- SECTION 2 -->
        <div class="dst-section-title" style="margin-top:24px;">Given Time → Find Distance B</div>

        <div class="dst-row">
          <div class="dst-label">Time A (min)</div>
          <input id="r3-timeA2" class="dst-input" type="text" inputmode="decimal" placeholder="0">
        </div>

        <div class="dst-row">
          <div class="dst-label">Distance A (nm)</div>
          <input id="r3-distA2" class="dst-input" type="text" inputmode="decimal" placeholder="0">
        </div>

        <div class="dst-row">
          <div class="dst-label">Time B (min)</div>
          <input id="r3-timeB2" class="dst-input" type="text" inputmode="decimal" placeholder="0">
        </div>

        <div class="button-row" style="margin-top:12px; justify-content:center;">
          <button class="secondary danger" id="r3-clear2">Clear</button>
          <button class="primary" id="r3-calc2">Calculate</button>
        </div>

        <div id="r3-result2" style="text-align:center; margin-top:10px; font-size:18px; font-weight:600; color:#007aff;"></div>

        <!-- ERROR MESSAGE -->
        <div id="r3-error" style="margin-top:14px; text-align:center; font-size:16px; color:red;"></div>

      </div>
    </div>
  `;

  // ------------------------------------------------------------
  // DOM ELEMENTS
  // ------------------------------------------------------------
  const distA1 = $("r3-distA1");
  const timeA1 = $("r3-timeA1");
  const distB1 = $("r3-distB1");
  const result1 = $("r3-result1");

  const timeA2 = $("r3-timeA2");
  const distA2 = $("r3-distA2");
  const timeB2 = $("r3-timeB2");
  const result2 = $("r3-result2");

  const errorBox = $("r3-error");

  // ------------------------------------------------------------
  // HELPERS
  // ------------------------------------------------------------
  function clearColors() {
    [
      distA1, timeA1, distB1,
      timeA2, distA2, timeB2
    ].forEach(el => el.style.color = "#999");
  }

  function markManual(el) {
    el.style.color = "#000";
  }

  function showError(msg) {
    errorBox.textContent = msg;
  }

  function clearError() {
    errorBox.textContent = "";
  }

  // ------------------------------------------------------------
  // INPUT: mark manual entries
  // ------------------------------------------------------------
  [distA1, timeA1, distB1, timeA2, distA2, timeB2].forEach(el => {
    el.addEventListener("input", () => {
      if (el.value === "") {
        el.style.color = "#999";
      } else {
        markManual(el);
      }
    });
  });

  clearColors();

  // ------------------------------------------------------------
  // CALCULATE TIME B
  // ------------------------------------------------------------
  $("r3-calc1").addEventListener("click", () => {
    clearError();
    result1.textContent = "";

    const a = r3_toNum(distA1.value);
    const tA = r3_toNum(timeA1.value);
    const b = r3_toNum(distB1.value);

    if (a === 0 || isNaN(a) || isNaN(tA) || isNaN(b)) {
      showError("Please enter valid numbers for Distance A, Time A, and Distance B.");
      return;
    }

    const tB = Math.round((b * tA) / a);

    result1.textContent = `Time B = ${tB} min`;
    result1.style.color = "#007aff";
  });

  // ------------------------------------------------------------
  // CALCULATE DISTANCE B
  // ------------------------------------------------------------
  $("r3-calc2").addEventListener("click", () => {
    clearError();
    result2.textContent = "";

    const tA = r3_toNum(timeA2.value);
    const a = r3_toNum(distA2.value);
    const tB = r3_toNum(timeB2.value);

    if (a === 0 || isNaN(a) || isNaN(tA) || isNaN(tB)) {
      showError("Please enter valid numbers for Distance A, Time A, and Time B.");
      return;
    }

    const dB = (tB * a) / tA;

    result2.textContent = `Distance B = ${dB.toFixed(1)} nm`;
    result2.style.color = "#007aff";
  });

  // ------------------------------------------------------------
  // CLEAR BUTTONS
  // ------------------------------------------------------------
  $("r3-clear1").addEventListener("click", () => {
    distA1.value = "";
    timeA1.value = "";
    distB1.value = "";
    result1.textContent = "";
    clearError();
    clearColors();
  });

  $("r3-clear2").addEventListener("click", () => {
    timeA2.value = "";
    distA2.value = "";
    timeB2.value = "";
    result2.textContent = "";
    clearError();
    clearColors();
  });
}
