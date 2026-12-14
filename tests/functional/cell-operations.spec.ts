import { test, expect } from '../../framework/fixtures/test.fixture';

// Real mouse and keyboard interaction (no component API mutation). State is verified with the
// read-only adapter. Indexing is zero-based: A2 = (1, 0), B2 = (1, 1), C2 = (1, 2).
// Test case mapping is approximate where the design document differs from the app layout.
test.describe('SpreadJS Cell Operations - Mouse and Keyboard Interaction', () => {
  test('TC-020: selecting B2 makes it the active cell', async ({ spreadsheet, spreadAdapter }) => {
    await spreadsheet.selectCell(1, 1);
    expect(await spreadAdapter.getActiveCell()).toEqual({ row: 1, column: 1 });
  });

  test('TC-006 (string entry, A2): changing Laptop to Monitor updates the value', async ({
    spreadsheet,
    spreadAdapter,
  }) => {
    expect(await spreadAdapter.getCellValue(1, 0)).toBe('Laptop');
    await spreadsheet.editCell(1, 0, 'Monitor');
    await expect.poll(() => spreadAdapter.getCellValue(1, 0)).toBe('Monitor');
  });

  test('TC-007: changing B2 from 2 to 3 stores numeric 3', async ({ spreadsheet, spreadAdapter }) => {
    expect(await spreadAdapter.getCellValue(1, 1)).toBe(2);
    await spreadsheet.editCell(1, 1, '3');
    await expect.poll(() => spreadAdapter.getCellValue(1, 1)).toBe(3);
  });

  test('TC-008 (numeric price, C2): changing 50000 to 40000 stores numeric 40000', async ({
    spreadsheet,
    spreadAdapter,
  }) => {
    expect(await spreadAdapter.getCellValue(1, 2)).toBe(50000);
    await spreadsheet.editCell(1, 2, '40000');
    await expect.poll(() => spreadAdapter.getCellValue(1, 2)).toBe(40000);
  });

  test('TC-010 (input only): changing B2 to zero stores numeric 0', async ({
    spreadsheet,
    spreadAdapter,
  }) => {
    await spreadsheet.editCell(1, 1, '0');
    await expect.poll(() => spreadAdapter.getCellValue(1, 1)).toBe(0);
  });

  // No dedicated test case exists for clearing a text cell (related: TC-014 clears the quantity cell).
  test('Clearing A2 leaves it empty (getValue returns null, text is empty)', async ({
    spreadsheet,
    spreadAdapter,
  }) => {
    await spreadsheet.clearCell(1, 0);
    await expect.poll(() => spreadAdapter.getCellValue(1, 0)).toBeNull();
    expect(await spreadAdapter.getCellText(1, 0)).toBe('');
  });
});
