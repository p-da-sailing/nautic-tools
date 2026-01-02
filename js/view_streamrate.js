/* ============================================================
   view_streamrate.js — Tidal Stream Rate
   Fully isolated, conflict-free, iOS-style calculator
   Logic based 1:1 on SwiftUI version
   ============================================================ */

"use strict";

// helper: decimal parser (comma OK)
function sr_num(val) {
    if (!val) return null;
    const cleaned = val.trim().replace(",", ".");
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : null;
}

function init_streamrate() {

    const view = document.getElementById("view-streamrate");
    if (!view) return;

    view.innerHTML = `
        ${backButtonHTML()}
        <h2>Tidal Stream Rate</h2>

        <div class="form-card">

            <div class="dst-table">

                <!-- Stream Values -->
                <div class="dst-section-title first">Stream at HW (kn)</div>

                <div class="dst-row">
                    <div class="dst-label">Springs HW</div>
                    <input id="sr-sshw" class="dst-input" type="text"
                           inputmode="decimal" placeholder="0.0">
                </div>

                <div class="dst-row">
                    <div class="dst-label">Neaps HW</div>
                    <input id="sr-snhw" class="dst-input" type="text"
                           inputmode="decimal" placeholder="0.0">
                </div>


                <!-- Mean Range -->
                <div class="dst-section-title">Mean Range (m)</div>

                <div class="dst-row">
                    <div class="dst-label">Springs</div>
                    <input id="sr-mrs" class="dst-input" type="text"
                           inputmode="decimal" placeholder="0.0">
                </div>

                <div class="dst-row">
                    <div class="dst-label">Neaps</div>
                    <input id="sr-mrn" class="dst-input" type="text"
                           inputmode="decimal" placeholder="0.0">
                </div>


                <!-- Range on Day -->
                <div class="dst-section-title">Range on Day (m)</div>

                <div class="dst-row">
                    <div class="dst-label">HW</div>
                    <input id="sr-hw" class="dst-input" type="text"
                           inputmode="decimal" placeholder="0.0">
                </div>

                <div class="dst-row">
                    <div class="dst-label">LW</div>
                    <input id="sr-lw" class="dst-input" type="text"
                           inputmode="decimal" placeholder="0.0">
                </div>

                <div class="dst-row">
                    <div class="dst-label">Range (optional)</div>
                    <input id="sr-range" class="dst-input" type="text"
                           inputmode="decimal" placeholder="0.0">
                </div>

            </div>

            <!-- Buttons -->
            <div class="button-row" style="margin-top:18px; justify-content:center;">
                <button class="secondary danger" id="sr-clear">Clear</button>
                <button class="primary" id="sr-calc">Calculate</button>
            </div>

            <!-- Results + Errors -->
            <div id="sr-error" class="ti-error"></div>
            <div id="sr-result" class="ti-result"></div>

        </div>
    `;

    // ---- DOM refs ----
    const sshw  = document.getElementById("sr-sshw");
    const snhw  = document.getElementById("sr-snhw");
    const mrs   = document.getElementById("sr-mrs");
    const mrn   = document.getElementById("sr-mrn");
    const hw    = document.getElementById("sr-hw");
    const lw    = document.getElementById("sr-lw");
    const range = document.getElementById("sr-range");

    const btnC = document.getElementById("sr-clear");
    const btnK = document.getElementById("sr-calc");

    const errBox = document.getElementById("sr-error");
    const resBox = document.getElementById("sr-result");

    // ---- helpers ----
    function showError(msg) { errBox.textContent = msg; }
    function clearError()   { errBox.textContent = ""; }
    function clearRes()     { resBox.textContent = ""; }

    // ---- auto range logic ----
    function autoRange() {
        const hwV = sr_num(hw.value);
        const lwV = sr_num(lw.value);
        const rV  = sr_num(range.value);

        // if HW/LW given but Range missing → auto-fill
        if ((range.value.trim() === "" || rV === null) && hwV !== null && lwV !== null) {
            range.value = (hwV - lwV).toString();
        }
    }

    // ---- calculation ----
    function calculate() {
        clearError();
        clearRes();

        autoRange();

        const sshwV = sr_num(sshw.value);
        const snhwV = sr_num(snhw.value);
        const mrsV  = sr_num(mrs.value);
        const mrnV  = sr_num(mrn.value);
        const rV    = sr_num(range.value);

        if (
            sshwV === null || snhwV === null ||
            mrsV  === null || mrnV  === null ||
            rV    === null
        ) {
            showError("Please enter valid numbers in all fields.");
            return;
        }

        const diffRange = mrsV - mrnV;
        if (diffRange === 0) {
            showError("Mean range springs and neaps cannot be equal.");
            return;
        }

        // linear interpolation (Swift logic)
        const ratio = (rV - mrnV) / diffRange;
        const result = snhwV + ratio * (sshwV - snhwV);

        resBox.textContent = `Stream = ${result.toFixed(2)} kn`;
    }

    function clearAll() {
        sshw.value = "";
        snhw.value = "";
        mrs.value = "";
        mrn.value = "";
        hw.value = "";
        lw.value = "";
        range.value = "";
        clearRes();
        clearError();
    }

    // ---- bind ----
    btnC.addEventListener("click", clearAll);
    btnK.addEventListener("click", calculate);

    // ---- iPhone safe: delegate fallback ----
    view.addEventListener("click", (ev) => {
        if (ev.target.id === "sr-calc") calculate();
        if (ev.target.id === "sr-clear") clearAll();
    });
}
