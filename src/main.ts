import '@mescius/spread-sheets/styles/gc.spread.sheets.excel2013white.css';
import * as GC from '@mescius/spread-sheets';
import './style.css';

declare global {
  interface Window {
    // Dev-only test bridge: lets the Playwright adapter call GC.Spread.Sheets.findControl().
    GC?: typeof GC;
  }
}

if (import.meta.env.DEV) {
  window.GC = GC;
}

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <div class="qa-app">
    <header class="qa-lab-header">
      <div>
        <h1>SpreadJS QA Lab</h1>
        <p style="color: #6c757d; margin: 0; font-size: 0.95rem;">Independent Quality Engineering Laboratory & Automation Target</p>
      </div>
      <div id="status-indicator" class="status-indicator" data-testid="status-indicator">Initializing...</div>
    </header>

    <div class="toolbar">
      <button id="load-sample-btn" class="btn" data-testid="load-sample-btn">Load Sample Data</button>
      <button id="reset-btn" class="btn btn-secondary" data-testid="reset-btn">Reset Workbook</button>
      <span id="row-count-info" style="margin-left: auto; font-size: 0.9rem; color: #495057;" data-testid="row-count-info">Active Sheet: Sales Data</span>
    </div>

    <div id="spreadsheet" class="spreadsheet-container" data-testid="spreadsheet-container"></div>
  </div>
`;

let spread: GC.Spread.Sheets.Workbook | undefined;

// Single source of the sample dataset (rows 2-5): data rows, multiplication formulas, Grand Total label and SUM formula.
function writeSampleData(sheet: GC.Spread.Sheets.Worksheet) {
  const sampleData = [
    ['Laptop', 2, 50000],
    ['Mouse', 5, 500],
    ['Keyboard', 3, 1000]
  ];

  sampleData.forEach((row, idx) => {
    const r = idx + 1;
    sheet.setValue(r, 0, row[0]);
    sheet.setValue(r, 1, row[1]);
    sheet.setValue(r, 2, row[2]);
    sheet.setFormula(r, 3, `=B${r + 1}*C${r + 1}`);
  });

  sheet.setValue(4, 0, 'Grand Total');
  sheet.setFormula(4, 3, '=SUM(D2:D4)');
}

function initializeSpreadJS() {
  if (spread) return;
  const container = document.getElementById('spreadsheet');
  if (!container) return;

  try {
    spread = new GC.Spread.Sheets.Workbook(container, { sheetCount: 1 });
    const sheet = spread.getActiveSheet();
    sheet.name('Sales Data');

    // Set column headers
    sheet.setValue(0, 0, 'Product');
    sheet.setValue(0, 1, 'Quantity');
    sheet.setValue(0, 2, 'Price');
    sheet.setValue(0, 3, 'Total');

    // Style header row
    const headerStyle = new GC.Spread.Sheets.Style();
    headerStyle.backColor = '#0d6efd';
    headerStyle.foreColor = '#ffffff';
    headerStyle.font = 'bold 12pt sans-serif';
    sheet.setStyle(0, -1, headerStyle, GC.Spread.Sheets.SheetArea.rowHeader);
    
    for (let c = 0; c < 4; c++) {
      sheet.setStyle(0, c, headerStyle);
    }

    // Set sample data
    writeSampleData(sheet);

    const totalStyle = new GC.Spread.Sheets.Style();
    totalStyle.font = 'bold 11pt sans-serif';
    sheet.setStyle(4, 0, totalStyle);
    sheet.setStyle(4, 3, totalStyle);

    // Auto fit columns
    sheet.autoFitColumn(0);
    sheet.autoFitColumn(1);
    sheet.autoFitColumn(2);
    sheet.autoFitColumn(3);

    updateStatus('Ready - Workbook Initialized', true);
  } catch (err) {
    console.error('Failed to initialize SpreadJS:', err);
    updateStatus('Error Initializing Workbook', false);
  }
}

function updateStatus(message: string, isReady: boolean) {
  const indicator = document.getElementById('status-indicator');
  if (indicator) {
    indicator.textContent = message;
    if (isReady) {
      indicator.classList.add('ready');
    } else {
      indicator.classList.remove('ready');
    }
  }
}

// Event Listeners
document.getElementById('load-sample-btn')?.addEventListener('click', () => {
  if (!spread) return;
  const sheet = spread.getActiveSheet();
  writeSampleData(sheet);

  updateStatus('Sample Data Loaded', true);
});

document.getElementById('reset-btn')?.addEventListener('click', () => {
  if (!spread) return;
  const sheet = spread.getActiveSheet();
  // Clears values and formulas in A2:D5 (data only), keeping cell styles.
  sheet.clear(1, 0, 4, 4, GC.Spread.Sheets.SheetArea.viewport, GC.Spread.Sheets.StorageType.data);
  updateStatus('Workbook Reset', true);
});

// Initialize on DOM load
window.addEventListener('DOMContentLoaded', () => {
  initializeSpreadJS();
});

// Fallback if DOMContentLoaded already fired
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  setTimeout(initializeSpreadJS, 50);
}

