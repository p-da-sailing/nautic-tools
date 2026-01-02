/* ============================================================
   view_tideinterpolation.js — Tide Interpolation (unique IDs)
   ============================================================ */

"use strict";

function tideNum(val) {
  if (typeof val !== "string") return null;
  const t = val.trim();
  if (t === "") return null;
  const cleaned = t.replace(",", ".");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

function init_tideinterpolation() {

  const view = document.getElementById("view-tideinterpolation");
  if (!view) return;

  view.innerHTML = `
    ${backButtonHTML()}
    <h2>Tide Interpolation</h2>

    <div class="form-card">
      <div class="dst-table">

        <div class="dst-section-title first">Tide Inputs (m)</div>

        <div class="dst-row">
          <div class="dst-label">MHWS / MLWS</div>
          <input id="tid-mhws" class="dst-input" type="text"
                 inputmode="decimal" placeholder="0.0">
        </div>

        <div class="dst-row">
          <div class="dst-label">MHWN / MLWN</div>
          <input id="tid-mhwn" class="dst-input" type="text"
                 inputmode="decimal" placeholder="0.0">
        </div>

        <div class="dst-section-title">Diffs ±m</div>

        <div class="ti-diff-block">

          <div class="dst-row">
            <div class="dst-label">Diff S</div>
            <div class="dst-time-row">
              <div class="segmented" data-key="S">
                <div class="seg-btn active" data-val="+">+</div>
                <div class="seg-btn" data-val="-">−</div>
              </div>
              <input id="tid-ds" class="dst-input-small" type="text"
                     inputmode="decimal" placeholder="0.0">
            </div>
          </div>

          <div class="dst-row">
            <div class="dst-label">Diff N</div>
            <div class="dst-time-row">
              <div class="segmented" data-key="N">
                <div class="seg-btn active" data-val="+">+</div>
                <div class="seg-btn" data-val="-">−</div>
              </div>
              <input id="tid-dn" class="dst-input-small" type="text"
                     inputmode="decimal" placeholder="0.0">
            </div>
          </div>

        </div>

        <div class="dst-section-title">HW / LW Std. Port (m)</div>

        <div class="dst-row">
          <div class="dst-label">Stand. Port</div>
          <input id="tid-hws" class="dst-input" type="text"
                 inputmode="decimal" placeholder="0.0">
        </div>

      </div>

      <div class="button-row" style="margin-top:18px; justify-content:center;">
        <button class="secondary danger" id="tid-clear">Clear</button>
        <button class="primary" id="tid-calc">Calculate</button>
      </div>

      <div id="tid-error" class="ti-error"></div>
      <div id="tid-result-diff" class="ti-result"></div>
      <div id="tid-result-sec" class="ti-result"></div>

    </div>
  `;

  // -------------------------
  // DOM refs
  // -------------------------
  const mhws = document.getElementById("tid-mhws");
  const mhwn = document.getElementById("tid-mhwn");
  const ds   = document.getElementById("tid-ds");
  const dn   = document.getElementById("tid-dn");
  const hws  = document.getElementById("tid-hws");

  const btnClear = document.getElementById("tid-clear");
  const btnCalc  = document.getElementById("tid-calc");

  const errBox  = document.getElementById("tid-error");
  const diffBox = document.getElementById("tid-result-diff");
  const secBox  = document.getElementById("tid-result-sec");

  let diffSSign = "+";
  let diffNSign = "+";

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
        if (key === "S") diffSSign = v;
        if (key === "N") diffNSign = v;
      });
    });
  });

  // -------------------------
  // Helpers
  // -------------------------
  function showError(msg) { errBox.textContent = msg; }
  function clearError() { errBox.textContent = ""; }
  function clearResults() {
    diffBox.textContent = "";
    secBox.textContent = "";
  }

  // -------------------------
  // Calculation
  // -------------------------
  function calculate() {

    clearError();
    clearResults();

    const mhwsV = tideNum(mhws.value);
    const mhwnV = tideNum(mhwn.value);
    const dsV   = tideNum(ds.value);
    const dnV   = tideNum(dn.value);
    const hwsV  = tideNum(hws.value);

    if (
      mhwsV === null || mhwnV === null ||
      dsV   === null || dnV   === null ||
      hwsV  === null
    ) {
      showError("Please enter valid numbers in all fields.");
      return;
    }

    if (mhwnV === mhwsV) {
      showError("MHWS and MHWN cannot be equal.");
      return;
    }

    const S = dsV * (diffSSign === "+" ? 1 : -1);
    const N = dnV * (diffNSign === "+" ? 1 : -1);

    const slope = (N - S) / (mhwnV - mhwsV);
    const X = S + slope * (hwsV - mhwsV);

    const diff = Math.round(X * 10) / 10;
    const sec  = hwsV + diff;
    const secR = Math.round(sec * 10) / 10;

    diffBox.textContent = `Diff = ${diff.toFixed(1)} m`;
    secBox.textContent  = `HW/LW Std. Port = ${secR.toFixed(1)} m`;
  }

  // -------------------------
  // Clear
  // -------------------------
  function clearAll() {
    mhws.value = "";
    mhwn.value = "";
    ds.value   = "";
    dn.value   = "";
    hws.value  = "";

    diffSSign = "+";
    diffNSign = "+";

    view.querySelectorAll(".segmented").forEach(seg => {
      const btns = seg.querySelectorAll(".seg-btn");
      btns.forEach(b => b.classList.remove("active"));
      if (btns[0]) btns[0].classList.add("active");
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
