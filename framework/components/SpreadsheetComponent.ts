import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import type { SpreadJSAdapter } from '../adapters/SpreadJSAdapter';

/**
 * Reusable spreadsheet interactions driven by real Playwright mouse and keyboard input.
 *
 * Rows and columns are ZERO-BASED (A1 = row 0, column 0).
 * Cell coordinates are resolved dynamically: the read-only adapter reports the cell
 * rectangle relative to the spreadsheet host, which is combined with the host's
 * current viewport position. No spreadsheet state is mutated through the component API.
 * Cells outside the visible spreadsheet viewport fail with a clear error (no auto-scroll yet).
 */
export class SpreadsheetComponent {
  private readonly page: Page;
  private readonly host: Locator;
  private readonly adapter: SpreadJSAdapter;

  constructor(page: Page, host: Locator, adapter: SpreadJSAdapter) {
    this.page = page;
    this.host = host;
    this.adapter = adapter;
  }

  async selectCell(row: number, column: number): Promise<void> {
    const geometry = await this.adapter.getCellGeometry(row, column);
    if (!geometry.isVisible) {
      throw new Error(
        `Cell (row ${row}, column ${column}) is outside the visible spreadsheet viewport; automatic scrolling is not implemented.`,
      );
    }

    await this.host.scrollIntoViewIfNeeded();
    const hostBox = await this.host.boundingBox();
    if (!hostBox) {
      throw new Error('Spreadsheet host element has no bounding box (not rendered).');
    }

    const x = hostBox.x + geometry.x + geometry.width / 2;
    const y = hostBox.y + geometry.y + geometry.height / 2;
    const viewport = this.page.viewportSize();
    if (viewport && (x < 0 || y < 0 || x > viewport.width || y > viewport.height)) {
      throw new Error(
        `Cell (row ${row}, column ${column}) is outside the browser viewport at (${x}, ${y}).`,
      );
    }

    await this.page.mouse.click(x, y);
    await expect
      .poll(() => this.adapter.getActiveCell(), {
        message: `Active cell should become (row ${row}, column ${column})`,
      })
      .toEqual({ row, column });
  }

  /** Selects the cell, types the value (which starts in-cell editing) and commits with Enter. */
  async editCell(row: number, column: number, value: string): Promise<void> {
    if (value.length === 0) {
      throw new Error('editCell requires a non-empty value; use clearCell to empty a cell.');
    }
    await this.selectCell(row, column);
    await this.page.keyboard.type(value);
    await this.page.keyboard.press('Enter');
  }

  /** Selects the cell and removes its content with the Delete key. */
  async clearCell(row: number, column: number): Promise<void> {
    await this.selectCell(row, column);
    await this.page.keyboard.press('Delete');
  }

  async pressKey(key: string): Promise<void> {
    await this.page.keyboard.press(key);
  }
}
