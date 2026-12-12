// Single source of truth for the monument's real-world dimensions, in metres.
// Measured values from HABS DC-428 / NPS (see research/day11-research.md).
// 1 ft = 0.3048 m. +Y is up, ground is y = 0, monument centred on the origin.

export const FT = 0.3048;

// Side of the square shaft at its base: 55 ft 1 1/2 in.
export const SHAFT_BASE = 55.125 * FT; // 16.80 m
// Side of the square shaft at its top (below the pyramidion): 34 ft 5 1/2 in.
export const SHAFT_TOP = 34.458 * FT; // 10.50 m
// The pyramidion cap: 55 ft tall.
export const PYR_H = 55 * FT; // 16.76 m
// Total height 555 ft 5 1/8 in; shaft is whatever is left under the pyramidion.
export const TOTAL_H = 555.4271 * FT; // 169.29 m
export const SHAFT_H = TOTAL_H - PYR_H; // 152.53 m

// The grassy mound the monument stands on (a "bit of the hill").
export const HILL_PEAK = 2.6;

// Calibration references used in the grey-box pass.
export const HUMAN_H = 1.8;
export const CUBE = 0.1;