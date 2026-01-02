/* ============================================================
   view_timeinterpolation.js — Time Interpolation (with unique IDs)
   ============================================================ */

"use strict";

function init_timeinterpolation() {

  const view = document.getElementById("view-timeinterpolation");
  if (!view) return;

  view.innerHTML = `
    ${backButtonHTML()}
    <h2>Time Interpolation</h2>

    <div class="form-card">

      <div class="dst-table">

        <div class="dst-section-title first">TIME A</div>

        <div class="dst-row">
          <div class="dst-label">HH:MM</div>
          <div class="dst-time-row">
            <input id="tim-a-h" class="dst-input-small" type="number"
                   inputmode="numeric" placeholder="0">
            <span class="dst-sep">:</span>
            <input id="tim-a-m" class="dst-input-small" type="number"
                   inputmode="numeric" placeholder="00">
          </div>
        </div>

        <div class="dst-row">
          <div class="dst-label">Diff A</div>
          <div class="dst-time-row">
            <div class="segmented" data-key="A">
              <div class="seg-btn active" data-val="+">+</div>
              <div class="seg-btn" data-val="-">−</div>
            </div>
            <input id="tim-da" class="dst-input-small" type="number"
                   inputmode="numeric" placeholder="0">
          </div>
        </div>

        <div class="dst-section-title">TIME B</div>

        <div class="dst-row">
          <div class="dst-label">HH:MM</div>
          <div class="dst-time-row">
            <input id="tim-b-h" class="dst-input-small" type="number"
                   inputmode="numeric" placeholder="0">
            <span class="dst-sep">:</span>
            <input id="tim-b-m" class="dst-input-small" type="number"
                   inputmode="numeric" placeholder="00">
          </div>
        </div>

        <div class="dst-row">
          <div class="dst-label">Diff B</div>
          <div class="dst-time-row">
            <div class="segmented" data-key="B">
              <div class="seg-btn active" data-val="+">+</div>
              <div class="seg-btn" data-val="-">−</div>
            </div>
            <input id="tim-db" class="dst-input-small" type="number"
                   inputmode="numeric" placeholder="0">
          </div>
        </div>

        <div class="dst-section-title">TIME X</div>

        <div class="dst-row">
          <div class="dst-label">HH:MM</div>
          <div class="dst-time-row">
            <input id="tim-x-h" class="dst-input-small" type="number"
                   inputmode="numeric" placeholder="0">
            <span class="dst-sep">:</span>
            <input id="tim-x-m" class="dst-input-small" type="number"
                   inputmode="numeric" placeholder="00">
          </div>
        </div>

      </div>

      <div class="button-row" style="margin-top:18px; justify-content:center;">
        <button class="secondary danger" id="tim-clear">Clear</button>
        <button class="primary" id="tim-calc">Calculate</button>
      </div>

      <div id="tim-error" class="ti-error"></div>
      <div id="tim-result-diff" class="ti-result"></div>

    </div>
  `;

  // -------------------------
  // DOM references
  // -------------------------
  const aH = document.getElementById("tim-a-h");
  const aM = document.getElementById("tim-a-m");
  const bH = document.getElementById("tim-b-h");
  const bM = document.getElementById("tim-b-m");
  const xH = document.getElementById("tim-x-h");
  const xM = document.getElementById("tim-x-m");

  const dA = document.getElementById("tim-da");
  const dB = document.getElementById("tim-db");

  const btnClear = document.getElementById("tim-clear");
  const btnCalc  = document.getElementById("tim-calc");

  const errBox   = document.getElementById("tim-error");
  const resDiff  = document.getElementById("tim-result-diff");

  let signA = "+";
  let signB = "+";

  // -------------------------
  // Segmented (+/-)
  // -------------------------
  view.querySelectorAll(".segmented").forEach(seg => {
    const key = seg.getAttribute("data-key");
    seg.querySelectorAll(".seg-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        seg.querySelectorAll(".seg-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const v = btn.getAttribute("data-val");
        if (key === "A") signA = v;
        if (key === "B") signB = v;
      });
    });
  });

  // -------------------------
  // Helpers
  // -------------------------
  function showError(msg) {
    errBox.textContent = msg;
  }
  function clearError() {
    errBox.textContent = "";
  }
  function clearResults() {
    resDiff.textContent = "";
  }

  function toMinutes(h, m) {
    return h * 60 + m;
  }

  function mod24(minutes) {
    minutes = minutes % 1440;
    return minutes < 0 ? minutes + 1440 : minutes;
  }

  // -------------------------
  // Calculation
  // -------------------------
  function calculate() {

    clearError();
    clearResults();

    const AH = Number(aH.value) || 0;
    const AM = Number(aM.value) || 0;
    const BH = Number(bH.value) || 0;
    const BM = Number(bM.value) || 0;
    const XH = Number(xH.value) || 0;
    const XM = Number(xM.value) || 0;

    const DA = (Number(dA.value) || 0) * (signA === "+" ? 1 : -1);
    const DB = (Number(dB.value) || 0) * (signB === "+" ? 1 : -1);

    const tA = toMinutes(AH, AM);
    let tB   = toMinutes(BH, BM);
    const tX = toMinutes(XH, XM);

    // Swift rule: if tB < tA, add 24h
    if (tB < tA) tB += 1440;

    const totalT = tB - tA;
    const totalD = DB - DA;

    const partT = tX - tA;
    const slope = totalD / totalT;

    const DIFF = Math.round((DA + slope * partT));

    const hh = Math.floor(DIFF / 60);
    const mm = Math.abs(DIFF % 60);

    const sign = DIFF >= 0 ? "+" : "−";

    resDiff.textContent = `Diff X = ${sign}${Math.abs(hh)}h ${mm}m`;
  }

  // -------------------------
  // Clear
  // -------------------------
  function clearAll() {
    aH.value = ""; aM.value = "";
    bH.value = ""; bM.value = "";
    xH.value = ""; xM.value = "";
    dA.value = ""; dB.value = "";

    signA = "+"; signB = "+";

    view.querySelectorAll(".segmented").forEach(seg => {
      const btns = seg.querySelectorAll(".seg-btn");
      btns.forEach(b => b.classList.remove("active"));
      btns[0].classList.add("active");
    });

    clearResults();
    clearError();
  }

  // -------------------------
  // Buttons
  // -------------------------
  if (btnCalc)  btnCalc.addEventListener("click", calculate);
  if (btnClear) btnClear.addEventListener("click", clearAll);
}
