/* ============================================================
   view_dst.js — Distance / Speed / Time calculator
   Swift logic 1:1, iPhone table layout
   ============================================================ */

"use strict";

// Convert decimal comma → dot safely
function toNum(val) {
  if (typeof val !== "string") return Number(val) || 0;
  return Number(val.replace(",", ".")) || 0;
}

function init_dst() {
  const view = document.getElementById("view-dst");

  // ------------------------------------------------------------
  // UI
  // ------------------------------------------------------------
  view.innerHTML = `
    ${backButtonHTML()}
    <h2>Distance / Speed / Time</h2>

    <div class="form-card">
      <div class="dst-table">

        <!-- DISTANCE -->
        <div class="dst-section-title first">Distance</div>

        <div class="dst-row">
          <div class="dst-label">NM</div>
          <input id="dst-nm" class="dst-input" type="text"
                 inputmode="decimal" placeholder="0.00">
        </div>

        <div class="dst-row">
          <div class="dst-label">KM</div>
          <input id="dst-km" class="dst-input" type="text"
                 inputmode="decimal" placeholder="0.00">
        </div>

        <!-- SPEED -->
        <div class="dst-section-title">Speed</div>

        <div class="dst-row">
          <div class="dst-label">KTS</div>
          <input id="dst-kts" class="dst-input" type="text"
                 inputmode="decimal" placeholder="0.0">
        </div>

        <!-- TIME -->
        <div class="dst-section-title">Time</div>

        <div class="dst-row">
          <div class="dst-label">HH : MM</div>
          <div class="dst-time-row">
            <input id="dst-h" class="dst-input-small" type="text"
                   inputmode="decimal" placeholder="0">
            <span>:</span>
            <input id="dst-m" class="dst-input-small" type="text"
                   inputmode="decimal" placeholder="00">
          </div>
        </div>

      </div>

      <!-- Buttons -->
      <div class="button-row" style="margin-top:18px; justify-content:center;">
        <button class="secondary danger" id="dst-clear">Clear</button>
        <button class="primary" id="dst-calc">Calculate</button>
      </div>
    </div>
  `;

  // ------------------------------------------------------------
  // STATE
  // ------------------------------------------------------------
  const state = {
    nm:  { value: 0, manual: false, calc: false },
    km:  { value: 0, manual: false, calc: false },
    kts: { value: 0, manual: false, calc: false },
    h:   { value: 0, manual: false, calc: false },
    m:   { value: 0, manual: false, calc: false }
  };

  function setManual(key, val) {
    state[key].value = val;
    state[key].manual = true;
    state[key].calc = false;
  }

  function setCalculated(key, val) {
    state[key].value = val;
    state[key].manual = false;
    state[key].calc = true;
  }

  function resetFlags(key) {
    state[key].manual = false;
    state[key].calc = false;
  }

  function colorFor(key) {
    if (state[key].manual) return "#000";
    if (state[key].calc)   return "#007aff";
    return "#999"; // default grey
  }

  function applyColors() {
    nm.style.color  = colorFor("nm");
    km.style.color  = colorFor("km");
    kts.style.color = colorFor("kts");
    h.style.color   = colorFor("h");
    m.style.color   = colorFor("m");
  }

  // ------------------------------------------------------------
  // DOM
  // ------------------------------------------------------------
  const nm   = $("dst-nm");
  const km   = $("dst-km");
  const kts  = $("dst-kts");
  const h    = $("dst-h");
  const m    = $("dst-m");
  const clearBtn = $("dst-clear");
  const calcBtn  = $("dst-calc");

  // ------------------------------------------------------------
  // UNIT CONVERSION
  // ------------------------------------------------------------
  function syncFromNM() {
    let nmv = toNum(nm.value);
    setManual("nm", nmv);

    const kmv = nmv * 1.852;
    setCalculated("km", kmv);

    km.value = kmv ? kmv.toFixed(2) : "";
    applyColors();
  }

  function syncFromKM() {
    let kmv = toNum(km.value);
    setManual("km", kmv);

    const nmv = kmv / 1.852;
    setCalculated("nm", nmv);

    nm.value = nmv ? nmv.toFixed(2) : "";
    applyColors();
  }

  // ------------------------------------------------------------
  // TIME NORMALIZATION
  // ------------------------------------------------------------
  function normalizeTime(hh, mm) {
    hh = toNum(hh);
    mm = toNum(mm);

    if (hh < 0) hh = 0;
    if (mm < 0) mm = 0;

    hh += Math.floor(mm / 60);
    mm = mm % 60;

    return { hh, mm };
  }

  // ------------------------------------------------------------
  // INPUT HANDLERS (MANUAL ENTRY)
  // ------------------------------------------------------------

  nm.addEventListener("input", () => {
    if (nm.value === "") {
      resetFlags("nm"); resetFlags("km");
      km.value = "";
      applyColors();
      return;
    }
    syncFromNM();
  });

  km.addEventListener("input", () => {
    if (km.value === "") {
      resetFlags("km"); resetFlags("nm");
      nm.value = "";
      applyColors();
      return;
    }
    syncFromKM();
  });

  kts.addEventListener("input", () => {
    let v = toNum(kts.value);
    setManual("kts", v);
    applyColors();
  });

  h.addEventListener("input", () => {
    const { hh, mm } = normalizeTime(h.value, m.value);

    setManual("h", hh);
    setManual("m", mm);

    h.value = hh ? hh : "";
    m.value = String(mm).padStart(2, "0");

    applyColors();
  });

  m.addEventListener("input", () => {
    const { hh, mm } = normalizeTime(h.value, m.value);

    setManual("h", hh);
    setManual("m", mm);

    h.value = hh ? hh : "";
    m.value = String(mm).padStart(2, "0");

    applyColors();
  });

  // ------------------------------------------------------------
  // CALCULATE
  // ------------------------------------------------------------
  calcBtn.addEventListener("click", () => {
    const D = state.nm.value;     // Distance (NM)
    const S = state.kts.value;    // Speed (KTS)
    const T = state.h.value * 60 + state.m.value; // Minutes

    const manualD = state.nm.manual || state.km.manual;
    const manualS = state.kts.manual;
    const manualT = state.h.manual || state.m.manual;

    // Distance + Speed -> Time
    if (manualD && manualS && !manualT && D > 0 && S > 0) {
      const minutes = (D / S) * 60;
      let hh = Math.floor(minutes / 60);
      let mm = Math.round(minutes % 60);

      setCalculated("h", hh);
      setCalculated("m", mm);

      h.value = hh;
      m.value = String(mm).padStart(2, "0");
      applyColors();
      return;
    }

    // Distance + Time -> Speed
    if (manualD && manualT && !manualS && D > 0 && T > 0) {
      const hours = T / 60;
      const spd = D / hours;

      setCalculated("kts", spd);
      kts.value = spd ? spd.toFixed(2) : "";
      applyColors();
      return;
    }

    // Speed + Time -> Distance
    if (manualS && manualT && !manualD && S > 0 && T > 0) {
      const hours = T / 60;
      const dist = S * hours; // NM

      setCalculated("nm", dist);
      nm.value = dist ? dist.toFixed(2) : "";

      const kmv = dist * 1.852;
      setCalculated("km", kmv);
      km.value = kmv ? kmv.toFixed(2) : "";

      applyColors();
      return;
    }
  });

  // ------------------------------------------------------------
  // CLEAR
  // ------------------------------------------------------------
  clearBtn.addEventListener("click", () => {
    ["nm", "km", "kts", "h", "m"].forEach(key => {
      state[key].value = 0;
      resetFlags(key);
    });

    nm.value = "";
    km.value = "";
    kts.value = "";
    h.value = "";
    m.value = "";

    applyColors();
  });

  // Initial colors
  applyColors();
}
