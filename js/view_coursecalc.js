// ============================================================
// view_coursecalc.js — Course Calculator (iPhone layout A)
// Swift Logic: Exact 1:1 Port from CourseCalcView.swift
// ============================================================

"use strict";

function init_coursecalc() {

  const view = document.getElementById("view-coursecalc");

  // ------------------------------------------------------------
  // FIELD DEFINITIONS
  // ------------------------------------------------------------
  const FIELDS = [
    { key: "cc",     label: "CC",      hasDir: false },
    { key: "dev",    label: "DEV",     hasDir: true, type: "EW" },
    { key: "mc",     label: "MC",      hasDir: false },
    { key: "vari",   label: "VAR",     hasDir: true, type: "EW" },
    { key: "tc",     label: "TC",      hasDir: false },
    { key: "leeway", label: "LEEWAY",  hasDir: true, type: "+-" },
    { key: "wt",     label: "WT",      hasDir: false },
    { key: "ts",     label: "TS",      hasDir: true, type: "+-" },
    { key: "cog",    label: "COG",     hasDir: false }
  ];

  // ------------------------------------------------------------
  // STATE
  // ------------------------------------------------------------
  const state = {
    value: {},
    manual: {},
    calc: {},
    dir: {}
  };

  FIELDS.forEach(f => {
    state.value[f.key] = 0;
    state.manual[f.key] = false;
    state.calc[f.key] = false;
    if (f.hasDir) state.dir[f.key] = (f.type === "EW" ? "E" : "+");
  });

  // ------------------------------------------------------------
  // COLOR LOGIC
  // ------------------------------------------------------------
  function colorFor(key) {
    if (state.manual[key]) return "#000";
    if (state.calc[key]) return "#007aff";
    return "#999";
  }

  // ------------------------------------------------------------
  // RENDER
  // ------------------------------------------------------------
  function render() {

    view.innerHTML = `
      ${backButtonHTML()}
      <h2>Course Calculator</h2>

      <div class="form-card">

        <div class="cc-table">
            ${FIELDS.map(buildField).join("")}
        </div>

        <div class="button-row" style="margin-top:22px;">
          <button class="secondary danger" id="cc-clear">Clear</button>
          <button class="primary" id="cc-calc">Calculate</button>
        </div>

      </div>
    `;

    attachEvents();
  }

  // ------------------------------------------------------------
  // BUILD FIELD ENTRY
  // ------------------------------------------------------------
  function buildField(f) {
  const key = f.key;
  const valueStr = String(state.value[key]).padStart(3, "0") + "°";

  // build optional controls
  const controls = f.hasDir ? `
    <div class="cc-controls" data-key="${key}">
      <div class="segmented">
        ${makeSegment(key, f.type)}
      </div>
    </div>
  ` : `<div class="cc-controls"></div>`;

  return `
    <div class="cc-table-row">
      <div class="cc-label">${f.label}</div>

      ${controls}

      <div class="cc-value"
           data-key="${key}"
           style="color:${colorFor(key)}">
        ${valueStr}
      </div>
    </div>
  `;
}



  // Build segmented control HTML
  function makeSegment(key, type) {
    const a = (type === "EW" ? "E" : "+");
    const b = (type === "EW" ? "W" : "-");
    const sel = state.dir[key];

    return `
      <div class="seg-btn ${sel === a ? "active" : ""}" data-val="${a}">${a}</div>
      <div class="seg-btn ${sel === b ? "active" : ""}" data-val="${b}">${b}</div>
    `;
  }

  // ------------------------------------------------------------
  // EVENTS
  // ------------------------------------------------------------
  function attachEvents() {

    // segmented controls
document.querySelectorAll(".cc-controls .seg-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const segmented = btn.closest(".segmented");
    const key = segmented.parentElement.getAttribute("data-key");

    segmented.querySelectorAll(".seg-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    state.dir[key] = btn.getAttribute("data-val");
  });
});


    // tap-to-edit numeric input
document.querySelectorAll(".cc-value").forEach(el => {
  el.addEventListener("click", () => {
    const key = el.getAttribute("data-key");
    const currentVal = state.value[key];

    const input = document.createElement("input");
    input.type = "number";
    input.className = "c360-input";
    input.style.width = "100%";

    // force numeric keypad on iOS
    input.inputMode = "decimal";
    input.pattern = "[0-9]*";

    // show current value as placeholder, but start with empty field,
    // so there is NO leading "0" the user has to delete
    input.placeholder = String(currentVal).padStart(3, "0");
    input.value = "";

    el.replaceWith(input);
    input.focus();

    input.addEventListener("blur", () => {
      let v = parseNumber(input.value);
      if (isNaN(v)) v = 0;
      v = normalize360(v);

      state.value[key] = v;
      state.manual[key] = true;
      state.calc[key] = false;

      render();
    });

    // allow "Return" to confirm
    input.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") {
        input.blur();
      }
    });
  });
});


    // CLEAR
    $("cc-clear").addEventListener("click", () => {
      FIELDS.forEach(f => {
        state.value[f.key] = 0;
        state.manual[f.key] = false;
        state.calc[f.key] = false;
        if (f.hasDir) state.dir[f.key] = (f.type === "EW" ? "E" : "+");
      });
      render();
    });

    // CALCULATE
    $("cc-calc").addEventListener("click", () => {
      calculate();
      render();
    });
  }

    
  // ------------------------------------------------------------
  // + - E W Values
  // ------------------------------------------------------------    
    // helper: signed value for DEV / VAR (E/W) and LEEWAY / TS (+/-)
function signedValue(value, dir, type) {
  if (type === "EW") {
    // East = positive, West = negative
    return dir === "E" ? value : -value;
  } else {
    // + = positive, - = negative
    return dir === "+" ? value : -value;
  }
}

    
    
    
    
  // ------------------------------------------------------------
  // EXACT 1:1 LOGIC FROM SWIFT
  // ------------------------------------------------------------
  function calculate() {

    const CC  = normalize360(state.value.cc);
    const MC  = normalize360(state.value.mc);
    const TC  = normalize360(state.value.tc);
    const WT  = normalize360(state.value.wt);
    const COG = normalize360(state.value.cog);

    const DEV = signedValue(state.value.dev, state.dir.dev, "EW");
    const VAR = signedValue(state.value.vari, state.dir.vari, "EW");
    const LW  = signedValue(state.value.leeway, state.dir.leeway, "+-");
    const TS  = signedValue(state.value.ts, state.dir.ts, "+-");

    const M = state.manual;

    // Swift priority order
    let start = "cc";
    if (M.cog) start = "cog";
    else if (M.wt) start = "wt";
    else if (M.tc) start = "tc";
    else if (M.mc) start = "mc";
    else if (M.cc) start = "cc";

    function set(k, v) {
      state.value[k] = normalize360(v);
      state.manual[k] = false;
      state.calc[k] = true;
    }

    switch (start) {

      case "cog":
        set("wt", COG - TS);
        set("tc", state.value.wt - LW);
        set("mc", state.value.tc - VAR);
        set("cc", state.value.mc - DEV);
        break;

      case "wt":
        set("tc", WT - LW);
        set("mc", state.value.tc - VAR);
        set("cc", state.value.mc - DEV);
        set("cog", WT + TS);
        break;

      case "tc":
        set("mc", TC - VAR);
        set("cc", state.value.mc - DEV);
        set("wt", TC + LW);
        set("cog", state.value.wt + TS);
        break;

      case "mc":
        set("cc", MC - DEV);
        set("tc", MC + VAR);
        set("wt", state.value.tc + LW);
        set("cog", state.value.wt + TS);
        break;

      case "cc":
      default:
        set("mc", CC + DEV);
        set("tc", state.value.mc + VAR);
        set("wt", state.value.tc + LW);
        set("cog", state.value.wt + TS);
        break;
    }
  }

  // ------------------------------------------------------------
  // START
  // ------------------------------------------------------------
  render();
}
