/* ============================================================
   view_360calc.js — 360° Calculator (harmonized layout)
   ============================================================ */

"use strict";

function init_360calc() {
  const view = document.getElementById("view-360calc");

  // ------------------------------------------------------------
  // UI
  // ------------------------------------------------------------
  view.innerHTML = `
    ${backButtonHTML()}
    <h2>360° Calculator</h2>

    <div class="form-card">
      <div class="c360-block">

        <!-- FIRST VALUE -->
        <input id="c360-v1" class="c360-input" type="number"
               placeholder="000" inputmode="decimal">

        <!-- OPERATION -->
        <div class="c360-op-row">
          <button id="c360-plus"  class="c360-op-btn">+</button>
          <button id="c360-minus" class="c360-op-btn">−</button>
        </div>

        <!-- SECOND VALUE -->
        <input id="c360-v2" class="c360-input" type="number"
               placeholder="000" inputmode="decimal">

        <!-- = -->
        <button id="c360-eq" class="c360-eq-btn">=</button>

        <!-- RESULT -->
        <div id="c360-result" class="c360-result">000°</div>

        <!-- COMPASS -->
        <div class="c360-compass-wrapper">
          <canvas id="c360-compass" width="200" height="200"></canvas>
        </div>

        <!-- CLEAR -->
        <div class="button-row" style="margin-top:10px;">
          <button class="secondary danger" id="c360-clear">Clear</button>
        </div>

      </div>
    </div>
  `;

  // ------------------------------------------------------------
  // STATE & DOM
  // ------------------------------------------------------------
  let isAddition = true;

  const v1 = document.getElementById("c360-v1");
  const v2 = document.getElementById("c360-v2");
  const opPlus = document.getElementById("c360-plus");
  const opMinus = document.getElementById("c360-minus");
  const eqBtn = document.getElementById("c360-eq");
  const clearBtn = document.getElementById("c360-clear");
  const resultBox = document.getElementById("c360-result");

  const canvas = document.getElementById("c360-compass");
  const ctx = canvas.getContext("2d");

  // ------------------------------------------------------------
  // HELPERS
  // ------------------------------------------------------------
  function normalize360(v) {
    v = Number(v);
    if (isNaN(v)) return 0;
    v = v % 360;
    if (v < 0) v += 360;
    return v;
  }

  // ------------------------------------------------------------
  // OP BUTTONS
  // ------------------------------------------------------------
  function updateOpButtons() {
    opPlus.classList.toggle("active", isAddition);
    opMinus.classList.toggle("active", !isAddition);
  }

  opPlus.addEventListener("click", () => {
    isAddition = true;
    updateOpButtons();
  });

  opMinus.addEventListener("click", () => {
    isAddition = false;
    updateOpButtons();
  });

  updateOpButtons();

  // ------------------------------------------------------------
  // COMPASS
  // ------------------------------------------------------------
  function drawCompass(angle) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const cx = 100, cy = 100;

  // Outer circle
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 90, 0, Math.PI * 2);
  ctx.stroke();

  // 8-point labels (full compass rose)
  const labels = [
    ["N",   0],
    ["NE", 45],
    ["E",  90],
    ["SE",135],
    ["S", 180],
    ["SW",225],
    ["W", 270],
    ["NW",315]
  ];

  ctx.fillStyle = "#444";
  ctx.font = "bold 16px -apple-system";

  labels.forEach(([label, deg]) => {
    const rad = (deg * Math.PI) / 180;

    // Major marks stick out farther (N, E, S, W)
    const radius = (deg % 90 === 0) ? 70 : 60;

    const x = cx + radius * Math.sin(rad);
    const y = cy - radius * Math.cos(rad);

    const offsetX = label.length === 1 ? -6 : -10;
    const offsetY = 6;

    ctx.fillText(label, x + offsetX, y + offsetY);
  });

  // Needle
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angle * Math.PI) / 180);
  ctx.fillStyle = "#007aff";
  ctx.fillRect(-3, -80, 6, 80);
  ctx.restore();
}


  drawCompass(0);

  // ------------------------------------------------------------
  // CALCULATE
  // ------------------------------------------------------------
  eqBtn.addEventListener("click", () => {
    let a = normalize360(v1.value);
    let b = normalize360(v2.value);

    let r = isAddition ? a + b : a - b;
    r = normalize360(r);

    resultBox.textContent = `${String(r).padStart(3, "0")}°`;
    drawCompass(r);
  });

  // ------------------------------------------------------------
  // CLEAR
  // ------------------------------------------------------------
  clearBtn.addEventListener("click", () => {
    v1.value = "";
    v2.value = "";
    isAddition = true;
    updateOpButtons();
    resultBox.textContent = "000°";
    drawCompass(0);
  });
}
