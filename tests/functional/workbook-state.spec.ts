import { test, expect } from '../../framework/fixtures/test.fixture';

// Component API state validation (read-only). These are NOT end-to-end cell editing tests.
// Indexing is zero-based: A1 = (0, 0), D5 = (4, 3).
test.describe('SpreadJS Workbook State - Component API Validation', () => {
  test('TC-001/TC-005: workbook contains exactly one worksheet', async ({ spreadAdapter }) => {
    expect(await spreadAdapter.getSheetCount()).toBe(1);
  });

  test('TC-002: active worksheet name is "Sales Data"', async ({ spreadAdapter }) => {
    expect(await spreadAdapter.getActiveSheetName()).toBe('Sales Data');
  });

  test('TC-003 (labels only): header row A1:D1 contains expected labels', async ({ spreadAdapter }) => {
    expect(await spreadAdapter.getRangeValues(0, 0, 1, 4)).toEqual([
      ['Product', 'Quantity', 'Price', 'Total'],
    ]);
  });

  test('TC-007 (initial state, read-only): B2 holds numeric value 2', async ({ spreadAdapter }) => {
    expect(await spreadAdapter.getCellValue(1, 1)).toBe(2);
  });

  test('TC-008 (initial state, read-only): C2 holds numeric value 50000', async ({ spreadAdapter }) => {
    expect(await spreadAdapter.getCellValue(1, 2)).toBe(50000);
  });

  test('TC-021: D2 calculates 100000 from formula B2*C2', async ({ spreadAdapter }) => {
    expect(await spreadAdapter.getCellValue(1, 3)).toBe(100000);
    expect(await spreadAdapter.getCellFormula(1, 3)).toBe('B2*C2');
  });

  test('TC-024: D5 calculates 105500 from formula SUM(D2:D4)', async ({ spreadAdapter }) => {
    expect(await spreadAdapter.getCellValue(4, 3)).toBe(105500);
    expect(await spreadAdapter.getCellFormula(4, 3)).toBe('SUM(D2:D4)');
  });
});
