// Independent host facts: Radix Themes 3 has a nonlinear 4..64px ladder;
// MUI's default spacing unit is 8px. The approved common anchor is 16px = R.
// This module imports no production calculations or tables.
export function spacingModel(rhythm: number, density: number) {
  return {
    radix: [1 / 4, 1 / 2, 3 / 4, 1, 3 / 2, 2, 5 / 2, 3, 4].map(
      (coefficient) => coefficient * rhythm * density
    ),
    mui: (rhythm * density) / 2,
  }
}

// Radix Themes3 keeps editor text400 and button labels medium500; its select
// uses the regular token. The adopted MUI adapter maps controls to the authored
// body role. These are the same native-role facts as integration-controls.
export function controlWeightModel(bodyWeight: number) {
  return {
    radix: { input: 400, button: 500, select: bodyWeight },
    mui: { input: bodyWeight, button: bodyWeight, select: bodyWeight },
  }
}
