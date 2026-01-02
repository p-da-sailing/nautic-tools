// ============================================================
// view_mainmenu.js
// Navigation + back button + initAllViews
// ============================================================

"use strict";

// Show specific view by name (e.g. "menu", "360calc", "timecalc")
function showView(name) {
  document.querySelectorAll(".view").forEach((v) => {
    v.classList.remove("view-active");
    v.classList.add("hidden");
  });

  const target = document.getElementById(`view-${name}`);
  if (target) {
    target.classList.remove("hidden");
    target.classList.add("view-active");
  }
}

// Back button HTML snippet for tool views
function backButtonHTML() {
  return `
    <div class="view-back" onclick="showView('menu')">
      <span>◁</span> Menu
    </div>
  `;
}

// Initialize all view modules
function initAllViews() {

  // Tides first — they must initialize on clean DOM
  if (typeof init_timeinterpolation === "function") init_timeinterpolation();
  if (typeof init_tideinterpolation === "function") init_tideinterpolation();

  // Time & Distance
  if (typeof init_dst === "function") init_dst();
  if (typeof init_rule3 === "function") init_rule3();
  if (typeof init_timecalc === "function") init_timecalc();

  // Navigation
  if (typeof init_360calc === "function") init_360calc();
  if (typeof init_coursecalc === "function") init_coursecalc();
  if (typeof init_streamrate === "function") init_streamrate();
  if (typeof init_tidalladder === "function") init_tidalladder();
  if (typeof init_rule12 === "function") init_rule12();



}

