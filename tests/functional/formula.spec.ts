import { test, expect } from '../../framework/fixtures/test.fixture';

// Formula and recalculation tests. Inputs are changed with real mouse and keyboard actions
// (SpreadsheetComponent); results are read through the read-only SpreadJSAdapter.
// Zero-based indexing: B2 = (1, 1), C2 = (1, 2), D2 = (1, 3), D5 = (4, 3), E2 = (1, 4).
// Expected values are calculated independently of the application:
//   initial rows: 2 x 50000 = 100000, 5 x 500 = 2500, 3 x 1000 = 3000; total = 105500.
const D2 = { row: 1, column: 3 } as const;
const D3 = { row: 2, column: 3 } as const;
const D4 = { row: 3, column: 3 } as const;
const D5 = { row: 4, column: 3 } as const;

test.describe('SpreadJS Formulas and Recalculation', () => {
  test('TC-021/TC-022/TC-023: initial row totals D2, D3 and D4 are calculated', async ({
    spreadAdapter,
  }) => {
    expect(await spreadAdapter.getCellValue(D2.row, D2.column)).toBe(100000);
    expect(await spreadAdapter.getCellValue(D3.row, D3.column)).toBe(2500);
    expect(await spreadAdapter.getCellValue(D4.row, D4.column)).toBe(3000);
  });

  test('TC-024: initial grand total D5 equals 105500', async ({ spreadAdapter }) => {
    expect(await spreadAdapter.getCellValue(D5.row, D5.column)).toBe(105500);
  });

  test('TC-025/TC-009: changing B2 from 2 to 3 recalculates D2 and D5', async ({
    spreadsheet,
    spreadAdapter,
  }) => {
    await spreadsheet.editCell(1, 1, '3');
    await expect.poll(() => spreadAdapter.getCellValue(D2.row, D2.column)).toBe(150000);
    await expect.poll(() => spreadAdapter.getCellValue(D5.row, D5.column)).toBe(155500);
  });

  test('Partial TC-025: changing C2 from 50000 to 40000 recalculates D2 and D5', async ({
    spreadsheet,
    spreadAdapter,
  }) => {
    await spreadsheet.editCell(1, 2, '40000');
    await expect.poll(() => spreadAdapter.getCellValue(D2.row, D2.column)).toBe(80000);
    await expect.poll(() => spreadAdapter.getCellValue(D5.row, D5.column)).toBe(85500);
  });

  test('TC-010/TC-026 (partial): changing B2 to zero gives D2 = 0 and D5 = 5500', async ({
    spreadsheet,
    spreadAdapter,
  }) => {
    await spreadsheet.editCell(1, 1, '0');
    await expect.poll(() => spreadAdapter.getCellValue(D2.row, D2.column)).toBe(0);
    await expect.poll(() => spreadAdapter.getCellValue(D5.row, D5.column)).toBe(5500);
  });

  test('Partial TC-025: changing B2 to 3 and C2 to 40000 gives D2 = 120000 and D5 = 125500', async ({
    spreadsheet,
    spreadAdapter,
  }) => {
    await spreadsheet.editCell(1, 1, '3');
    await spreadsheet.editCell(1, 2, '40000');
    await expect.poll(() => spreadAdapter.getCellValue(D2.row, D2.column)).toBe(120000);
    await expect.poll(() => spreadAdapter.getCellValue(D5.row, D5.column)).toBe(125500);
  });

  // No dedicated test case exists for entering a new formula via the keyboard.
  test('Entering =B2*C2 into E2 by keyboard stores the formula and calculates 100000', async ({
    spreadsheet,
    spreadAdapter,
  }) => {
    await spreadsheet.editCell(1, 4, '=B2*C2');
    await expect.poll(() => spreadAdapter.getCellFormula(1, 4)).toBe('B2*C2');
    await expect.poll(() => spreadAdapter.getCellValue(1, 4)).toBe(100000);
  });

  test('Partial TC-021/TC-024: existing formulas are unchanged after editing their inputs', async ({
    spreadsheet,
    spreadAdapter,
  }) => {
    await spreadsheet.editCell(1, 1, '3');
    await spreadsheet.editCell(1, 2, '40000');
    await expect.poll(() => spreadAdapter.getCellValue(D2.row, D2.column)).toBe(120000);

    expect(await spreadAdapter.getCellFormula(D2.row, D2.column)).toBe('B2*C2');
    expect(await spreadAdapter.getCellFormula(D3.row, D3.column)).toBe('B3*C3');
    expect(await spreadAdapter.getCellFormula(D4.row, D4.column)).toBe('B4*C4');
    expect(await spreadAdapter.getCellFormula(D5.row, D5.column)).toBe('SUM(D2:D4)');
  });
});
