import { test, expect } from '../../framework/fixtures/test.fixture';
import { loadFormulaScenarios } from '../../framework/utils/TestDataLoader';

// Data-driven formula tests generated from test-data/formula-scenarios.json.
// To add a scenario, add an entry to that file; no change to this spec is needed.
// Inputs are typed into B2 (quantity) and C2 (price) with real mouse and keyboard actions through
// SpreadsheetComponent; state is read with the read-only SpreadJSAdapter. Expected totals come from
// the JSON file (calculated independently), never from the application's formula engine.
// Zero-based indexing: B2 = (1, 1), C2 = (1, 2), D2 = (1, 3), D5 = (4, 3).
const QUANTITY = { row: 1, column: 1 } as const;
const PRICE = { row: 1, column: 2 } as const;
const ROW_TOTAL = { row: 1, column: 3 } as const;
const GRAND_TOTAL = { row: 4, column: 3 } as const;

// Digits of absolute tolerance for decimal results (binary floating point, e.g. 3 x 19.99).
const PRECISION_DIGITS = 6;

test.describe('Data-driven formulas (JSON scenarios)', () => {
  for (const scenario of loadFormulaScenarios()) {
    const mapping = scenario.testCases.length > 0 ? scenario.testCases.join(', ') : 'no dedicated TC';

    test(`${scenario.id} [${mapping}] ${scenario.description}`, async ({ spreadsheet, spreadAdapter }) => {
      for (const change of [...scenario.precedingChanges, scenario]) {
        await spreadsheet.editCell(QUANTITY.row, QUANTITY.column, String(change.quantity));
        await spreadsheet.editCell(PRICE.row, PRICE.column, String(change.price));
      }

      await expect.poll(() => spreadAdapter.getCellValue(QUANTITY.row, QUANTITY.column)).toBe(scenario.quantity);
      await expect.poll(() => spreadAdapter.getCellValue(PRICE.row, PRICE.column)).toBe(scenario.price);

      await expect
        .poll(() => spreadAdapter.getCellValue(ROW_TOTAL.row, ROW_TOTAL.column), { message: 'row total D2' })
        .toBeCloseTo(scenario.expectedRowTotal, PRECISION_DIGITS);
      await expect
        .poll(() => spreadAdapter.getCellValue(GRAND_TOTAL.row, GRAND_TOTAL.column), { message: 'grand total D5' })
        .toBeCloseTo(scenario.expectedGrandTotal, PRECISION_DIGITS);

      // Formula integrity: editing inputs must not replace any formula.
      expect(await spreadAdapter.getCellFormula(1, 3)).toBe('B2*C2');
      expect(await spreadAdapter.getCellFormula(2, 3)).toBe('B3*C3');
      expect(await spreadAdapter.getCellFormula(3, 3)).toBe('B4*C4');
      expect(await spreadAdapter.getCellFormula(4, 3)).toBe('SUM(D2:D4)');
    });
  }
});
