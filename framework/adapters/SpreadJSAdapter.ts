import type { Locator } from '@playwright/test';

export type CellValue = string | number | boolean | null;

export interface CellSnapshot {
  value: CellValue;
  formula: string | null;
  text: string;
}

export interface CellPosition {
  row: number;
  column: number;
}

interface WorkbookInfo {
  activeSheetName: string;
  sheetCount: number;
  activeCell: CellPosition;
}

/**
 * Selected formatting properties of a cell, read with the documented `Worksheet.getStyle`.
 * Only these three properties are exposed; a missing style or property is reported as null.
 * Non-string fills (pattern or gradient objects) are reported as null.
 */
export interface CellFormat {
  font: string | null;
  foreColor: string | null;
  backColor: string | null;
}

interface RangeRequest {
  startRow: number;
  startColumn: number;
  rowCount: number;
  columnCount: number;
}

/**
 * Cell rectangle in CSS pixels relative to the top-left corner of the spreadsheet
 * host element, as reported by `Worksheet.getCellRect` for the main viewport.
 * `isVisible` is true when the cell is inside the scrolled viewport and its centre
 * lies within the host element.
 */
export interface CellGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
  isVisible: boolean;
}

/**
 * Read-only adapter over the SpreadJS component API.
 *
 * The workbook is resolved from its host element with the documented
 * `GC.Spread.Sheets.findControl(host)`. The host `Locator` is supplied by the
 * caller, so DOM locator resolution stays outside this class. `window.GC` is
 * exposed by the application in dev mode only (see src/main.ts).
 *
 * Indexing convention: all row and column arguments and results are ZERO-BASED,
 * matching SpreadJS (A1 is row 0, column 0; D5 is row 4, column 3).
 * Formulas are returned as SpreadJS reports them via `Worksheet.getFormula`, i.e. WITHOUT
 * the leading "=" (for example "B2*C2"); cells without a formula return null.
 * Non-primitive cell values (for example Date) are returned as strings.
 */
export class SpreadJSAdapter {
  private readonly host: Locator;

  constructor(host: Locator) {
    this.host = host;
  }

  async getActiveSheetName(): Promise<string> {
    return (await this.readWorkbookInfo()).activeSheetName;
  }

  async getSheetCount(): Promise<number> {
    return (await this.readWorkbookInfo()).sheetCount;
  }

  async getActiveCell(): Promise<CellPosition> {
    return (await this.readWorkbookInfo()).activeCell;
  }

  async getCellValue(row: number, column: number): Promise<CellValue> {
    return (await this.readCell(row, column)).value;
  }

  async getCellFormula(row: number, column: number): Promise<string | null> {
    return (await this.readCell(row, column)).formula;
  }

  async getCellText(row: number, column: number): Promise<string> {
    return (await this.readCell(row, column)).text;
  }

  async getRangeValues(
    startRow: number,
    startColumn: number,
    rowCount: number,
    columnCount: number,
  ): Promise<CellValue[][]> {
    const cells = await this.readRange({ startRow, startColumn, rowCount, columnCount });
    return cells.map((rowCells) => rowCells.map((cell) => cell.value));
  }

  async getCellFormat(row: number, column: number): Promise<CellFormat> {
    for (const [name, value] of [['row', row], ['column', column]] as const) {
      if (!Number.isInteger(value) || value < 0) {
        throw new RangeError(`${name} must be an integer >= 0, received ${value}`);
      }
    }

    return this.host.evaluate(
      (element, target) => {
        const spread =
          element instanceof HTMLElement ? window.GC?.Spread.Sheets.findControl(element) : undefined;
        if (!spread) {
          throw new Error('SpreadJS workbook not found. Is the dev-only window.GC bridge available?');
        }
        const style = spread.getActiveSheet().getStyle(target.row, target.column);
        const text = (value: unknown): string | null => (typeof value === 'string' ? value : null);
        return {
          font: text(style?.font),
          foreColor: text(style?.foreColor),
          backColor: text(style?.backColor),
        };
      },
      { row, column },
    );
  }

  async getCellGeometry(row: number, column: number): Promise<CellGeometry> {
    for (const [name, value] of [['row', row], ['column', column]] as const) {
      if (!Number.isInteger(value) || value < 0) {
        throw new RangeError(`${name} must be an integer >= 0, received ${value}`);
      }
    }

    return this.host.evaluate(
      (element, target) => {
        const spread =
          element instanceof HTMLElement ? window.GC?.Spread.Sheets.findControl(element) : undefined;
        if (!spread || !(element instanceof HTMLElement)) {
          throw new Error('SpreadJS workbook not found. Is the dev-only window.GC bridge available?');
        }
        const sheet = spread.getActiveSheet();
        const rect = sheet.getCellRect(target.row, target.column);
        const centreX = rect.x + rect.width / 2;
        const centreY = rect.y + rect.height / 2;
        const inViewport =
          target.row >= sheet.getViewportTopRow(1) &&
          target.row <= sheet.getViewportBottomRow(1) &&
          target.column >= sheet.getViewportLeftColumn(1) &&
          target.column <= sheet.getViewportRightColumn(1);
        const centreInHost =
          centreX >= 0 &&
          centreY >= 0 &&
          centreX <= element.clientWidth &&
          centreY <= element.clientHeight;
        return {
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height,
          isVisible: inViewport && centreInHost,
        };
      },
      { row, column },
    );
  }

  private async readCell(row: number, column: number): Promise<CellSnapshot> {
    const cells = await this.readRange({
      startRow: row,
      startColumn: column,
      rowCount: 1,
      columnCount: 1,
    });
    const cell = cells[0]?.[0];
    if (!cell) {
      throw new Error(`No cell returned for row ${row}, column ${column}`);
    }
    return cell;
  }

  private async readRange(request: RangeRequest): Promise<CellSnapshot[][]> {
    for (const [name, value] of Object.entries(request)) {
      const minimum = name === 'rowCount' || name === 'columnCount' ? 1 : 0;
      if (!Number.isInteger(value) || value < minimum) {
        throw new RangeError(`${name} must be an integer >= ${minimum}, received ${value}`);
      }
    }

    return this.host.evaluate((element, req) => {
      const spread =
        element instanceof HTMLElement ? window.GC?.Spread.Sheets.findControl(element) : undefined;
      if (!spread) {
        throw new Error('SpreadJS workbook not found. Is the dev-only window.GC bridge available?');
      }
      const sheet = spread.getActiveSheet();
      const toCellValue = (raw: unknown): string | number | boolean | null => {
        if (raw === null || raw === undefined) return null;
        if (typeof raw === 'string' || typeof raw === 'number' || typeof raw === 'boolean') {
          return raw;
        }
        return String(raw);
      };

      const rows: { value: string | number | boolean | null; formula: string | null; text: string }[][] = [];
      for (let r = req.startRow; r < req.startRow + req.rowCount; r++) {
        const rowCells = [];
        for (let c = req.startColumn; c < req.startColumn + req.columnCount; c++) {
          const formula = sheet.getFormula(r, c);
          rowCells.push({
            value: toCellValue(sheet.getValue(r, c)),
            formula: formula ? formula : null,
            text: sheet.getText(r, c),
          });
        }
        rows.push(rowCells);
      }
      return rows;
    }, request);
  }

  private async readWorkbookInfo(): Promise<WorkbookInfo> {
    return this.host.evaluate((element) => {
      const spread =
        element instanceof HTMLElement ? window.GC?.Spread.Sheets.findControl(element) : undefined;
      if (!spread) {
        throw new Error('SpreadJS workbook not found. Is the dev-only window.GC bridge available?');
      }
      const sheet = spread.getActiveSheet();
      return {
        activeSheetName: sheet.name(),
        sheetCount: spread.getSheetCount(),
        activeCell: { row: sheet.getActiveRowIndex(), column: sheet.getActiveColumnIndex() },
      };
    });
  }
}
