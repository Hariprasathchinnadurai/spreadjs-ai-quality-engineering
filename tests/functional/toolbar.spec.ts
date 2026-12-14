import { test, expect } from '../../framework/fixtures/test.fixture';
import type { SpreadJSAdapter, CellValue } from '../../framework/adapters/SpreadJSAdapter';

// Toolbar and data-integrity tests. Mutations use real UI actions (mouse, keyboard, toolbar clicks);
// state is read through the read-only SpreadJSAdapter. Zero-based indexing: A1 = (0, 0), D5 = (4, 3).
// Documented reset scope: TC-032 "All data cells (rows 1-4) cleared" = zero-based rows 1-4 = A2:D5.

const SAMPLE_ROWS = 5;
const SAMPLE_COLUMNS = 4;

const SAMPLE_VALUES: CellValue[][] = [
  ['Product', 'Quantity', 'Price', 'Total'],
  ['Laptop', 2, 50000, 100000],
  ['Mouse', 5, 500, 2500],
  ['Keyboard', 3, 1000, 3000],
  ['Grand Total', null, null, 105500],
];

// Total column formulas as reported by SpreadJS (without the leading "="), rows 2-5.
const TOTAL_FORMULAS: (string | null)[] = ['B2*C2', 'B3*C3', 'B4*C4', 'SUM(D2:D4)'];

async function readTotalFormulas(adapter: SpreadJSAdapter): Promise<(string | null)[]> {
  const formulas: (string | null)[] = [];
  for (let row = 1; row <= 4; row++) {
    formulas.push(await adapter.getCellFormula(row, 3));
  }
  return formulas;
}

test.describe('SpreadJS Toolbar and Data Integrity', () => {
  test('TC-031/TC-035 (partial): Load Sample Data restores edited sample values', async ({
    spreadLabPage,
    spreadsheet,
    spreadAdapter,
  }) => {
    await spreadsheet.editCell(1, 0, 'Monitor');
    await spreadsheet.editCell(1, 1, '3');
    await spreadsheet.editCell(1, 2, '40000');
    await expect.poll(() => spreadAdapter.getRangeValues(1, 0, 1, 3)).toEqual([['Monitor', 3, 40000]]);

    await spreadLabPage.clickLoadSample();
    await spreadLabPage.waitForStatus('Sample Data Loaded');

    await expect.poll(() => spreadAdapter.getRangeValues(1, 0, 3, 3)).toEqual([
      ['Laptop', 2, 50000],
      ['Mouse', 5, 500],
      ['Keyboard', 3, 1000],
    ]);
  });

  test('TC-031: D2:D4 formulas and values are intact after Load Sample Data', async ({
    spreadLabPage,
    spreadsheet,
    spreadAdapter,
  }) => {
    await spreadsheet.editCell(1, 1, '3');
    await expect.poll(() => spreadAdapter.getCellValue(1, 3)).toBe(150000);

    await spreadLabPage.clickLoadSample();
    await spreadLabPage.waitForStatus('Sample Data Loaded');

    await expect.poll(() => spreadAdapter.getRangeValues(1, 3, 3, 1)).toEqual([[100000], [2500], [3000]]);
    expect((await readTotalFormulas(spreadAdapter)).slice(0, 3)).toEqual(TOTAL_FORMULAS.slice(0, 3));
  });

  // Regression test for BUG-004 (fixed): Reset must remove the D2:D5 formulas as well as the values.
  test('TC-032 / BUG-004: Reset Workbook clears the documented data range A2:D5', async ({
    spreadLabPage,
    spreadAdapter,
  }) => {
    test.info().annotations.push({ type: 'defect', description: 'BUG-004' });
    await spreadLabPage.clickReset();
    await spreadLabPage.waitForStatus('Workbook Reset');

    // Soft assertions separate input cells (A2:C5) from calculated cells (D2:D5).
    expect
      .soft(await spreadAdapter.getRangeValues(1, 0, 4, 3), 'input cells A2:C5')
      .toEqual(Array.from({ length: 4 }, () => [null, null, null]));
    expect
      .soft(await spreadAdapter.getRangeValues(1, 3, 4, 1), 'D2:D5 values')
      .toEqual([[null], [null], [null], [null]]);
    expect.soft(await readTotalFormulas(spreadAdapter), 'D2:D5 formulas').toEqual([null, null, null, null]);
  });

  test('TC-032 (partial): column headers A1:D1 are unchanged after Reset Workbook', async ({
    spreadLabPage,
    spreadAdapter,
  }) => {
    await spreadLabPage.clickReset();
    await spreadLabPage.waitForStatus('Workbook Reset');

    await expect
      .poll(() => spreadAdapter.getRangeValues(0, 0, 1, SAMPLE_COLUMNS))
      .toEqual([['Product', 'Quantity', 'Price', 'Total']]);
  });

  // Representative cells only (header A1/D1, data A2/C3, Grand Total A5/D5) and three properties
  // (font, foreColor, backColor): this does not establish complete formatting coverage.
  test('Reset Workbook preserves formatting of representative header, data and Grand Total cells', async ({
    spreadLabPage,
    spreadAdapter,
  }) => {
    const representativeCells = [
      { name: 'A1 header', row: 0, column: 0 },
      { name: 'D1 header', row: 0, column: 3 },
      { name: 'A2 data', row: 1, column: 0 },
      { name: 'C3 data', row: 2, column: 2 },
      { name: 'A5 Grand Total', row: 4, column: 0 },
      { name: 'D5 Grand Total', row: 4, column: 3 },
    ];
    const readFormats = async () =>
      Promise.all(representativeCells.map((cell) => spreadAdapter.getCellFormat(cell.row, cell.column)));

    const before = await readFormats();
    // Guard against a vacuous comparison: styled cells must actually carry a font before Reset.
    for (const index of [0, 1, 4, 5]) {
      expect(before[index]?.font, `${representativeCells[index]?.name} font before Reset`).not.toBeNull();
    }

    await spreadLabPage.clickReset();
    await spreadLabPage.waitForStatus('Workbook Reset');

    expect(await readFormats()).toEqual(before);
  });

  // Regression test for BUG-001 (fixed): Load Sample must restore the A5 label after a Reset.
  test('TC-035 / BUG-001: Reset then Load Sample restores the complete original dataset', async ({
    spreadLabPage,
    spreadAdapter,
  }) => {
    test.info().annotations.push({ type: 'defect', description: 'BUG-001' });
    const initialValues = await spreadAdapter.getRangeValues(0, 0, SAMPLE_ROWS, SAMPLE_COLUMNS);
    const initialFormulas = await readTotalFormulas(spreadAdapter);
    expect(initialValues).toEqual(SAMPLE_VALUES);
    expect(initialFormulas).toEqual(TOTAL_FORMULAS);

    await spreadLabPage.clickReset();
    await spreadLabPage.waitForStatus('Workbook Reset');
    await spreadLabPage.clickLoadSample();
    await spreadLabPage.waitForStatus('Sample Data Loaded');

    // Soft assertions record every deviation from the initial state instead of stopping at the first.
    expect.soft(await spreadAdapter.getCellValue(4, 0), 'A5 Grand Total label').toBe('Grand Total');
    expect.soft(await spreadAdapter.getCellFormula(4, 3), 'D5 formula').toBe('SUM(D2:D4)');
    expect.soft(await spreadAdapter.getCellValue(4, 3), 'D5 calculated value').toBe(105500);
    expect
      .soft(await spreadAdapter.getRangeValues(0, 0, SAMPLE_ROWS, SAMPLE_COLUMNS), 'full dataset')
      .toEqual(initialValues);
    expect.soft(await readTotalFormulas(spreadAdapter), 'Total formulas').toEqual(initialFormulas);
  });

  test('TC-033: repeated Load Sample Data keeps data and formulas consistent', async ({
    spreadLabPage,
    spreadAdapter,
  }) => {
    for (let click = 0; click < 3; click++) {
      await spreadLabPage.clickLoadSample();
      await spreadLabPage.waitForStatus('Sample Data Loaded');
    }

    await expect
      .poll(() => spreadAdapter.getRangeValues(0, 0, SAMPLE_ROWS, SAMPLE_COLUMNS))
      .toEqual(SAMPLE_VALUES);
    expect(await readTotalFormulas(spreadAdapter)).toEqual(TOTAL_FORMULAS);
  });

  test('TC-034: repeated Reset Workbook keeps A2:D5 cleared and headers intact', async ({
    spreadLabPage,
    spreadAdapter,
  }) => {
    for (let click = 0; click < 3; click++) {
      await spreadLabPage.clickReset();
      await spreadLabPage.waitForStatus('Workbook Reset');
    }

    expect(await spreadAdapter.getRangeValues(1, 0, 4, SAMPLE_COLUMNS)).toEqual(
      Array.from({ length: 4 }, () => [null, null, null, null]),
    );
    expect(await readTotalFormulas(spreadAdapter)).toEqual([null, null, null, null]);
    expect(await spreadAdapter.getRangeValues(0, 0, 1, SAMPLE_COLUMNS)).toEqual([SAMPLE_VALUES[0]]);
  });

  test('TC-035/TC-033: repeated Reset then Load Sample cycles restore the complete dataset each time', async ({
    spreadLabPage,
    spreadAdapter,
  }) => {
    for (let cycle = 0; cycle < 3; cycle++) {
      await spreadLabPage.clickReset();
      await spreadLabPage.waitForStatus('Workbook Reset');
      await spreadLabPage.clickLoadSample();
      await spreadLabPage.waitForStatus('Sample Data Loaded');

      expect(
        await spreadAdapter.getRangeValues(0, 0, SAMPLE_ROWS, SAMPLE_COLUMNS),
        `cycle ${cycle + 1} values`,
      ).toEqual(SAMPLE_VALUES);
      expect(await readTotalFormulas(spreadAdapter), `cycle ${cycle + 1} formulas`).toEqual(TOTAL_FORMULAS);
    }
  });

  // Observation (BUG-003): the reset scope for cells outside A2:D5 is not defined by any requirement.
  // This test records the actual behaviour: such cells are NOT cleared.
  test('Observation BUG-003: Reset Workbook leaves data outside A2:D5 untouched', async ({
    spreadLabPage,
    spreadsheet,
    spreadAdapter,
  }) => {
    test.info().annotations.push({ type: 'observation', description: 'BUG-003 reset scope undefined' });
    await spreadsheet.editCell(1, 4, 'Outside');
    await spreadsheet.editCell(6, 0, 'Below');
    await expect.poll(() => spreadAdapter.getCellValue(1, 4)).toBe('Outside');
    await expect.poll(() => spreadAdapter.getCellValue(6, 0)).toBe('Below');

    await spreadLabPage.clickReset();
    await spreadLabPage.waitForStatus('Workbook Reset');

    expect(await spreadAdapter.getCellValue(1, 4)).toBe('Outside');
    expect(await spreadAdapter.getCellValue(6, 0)).toBe('Below');
  });

  test('TC-036: edits are in-memory only and a browser refresh restores the initial state', async ({
    page,
    spreadLabPage,
    spreadsheet,
    spreadAdapter,
  }) => {
    await spreadsheet.editCell(1, 1, '3');
    await expect.poll(() => spreadAdapter.getCellValue(1, 1)).toBe(3);

    await page.reload();
    await spreadLabPage.waitForReady();

    await expect
      .poll(() => spreadAdapter.getRangeValues(0, 0, SAMPLE_ROWS, SAMPLE_COLUMNS))
      .toEqual(SAMPLE_VALUES);
  });
});
