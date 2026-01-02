// ============================================================
// utils.js
// Shared helpers for all views
// ============================================================

"use strict";

// Get element by ID shortcut
const $ = (id) => document.getElementById(id);

// Normalize degrees into [0, 360)
const normalize360 = (value) => {
  let v = value % 360;
  if (v < 0) v += 360;
  return v;
};

// Safe parse (handles "" / commas)
const parseNumber = (str) => {
  if (str == null) return NaN;
  const cleaned = String(str).replace(",", ".").trim();
  if (cleaned === "") return NaN;
  return Number(cleaned);
};

