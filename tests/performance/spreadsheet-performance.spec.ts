import { test, expect } from '../../framework/fixtures/test.fixture';

interface Summary {
  name: string;
  samples: number;
  min: number;
  median: number;
  mean: number;
  max: number;
}

function summarize(name: string, values: readonly number[]): Summary {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 1
      ? sorted[middle] ?? 0
      : ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2;
  return {
    name,
    samples: values.length,
    min: sorted[0] ?? 0,
    median,
    mean: values.reduce((total, value) => total + value, 0) / values.length,
    max: sorted.at(-1) ?? 0,
  };
}

async function elapsed(action: () => Promise<void>): Promise<number> {
  const started = Date.now();
  await action();
  return Date.now() - started;
}

test.describe.configure({ mode: 'serial' });

test.describe('SpreadJS observed performance samples', () => {
  test('application initialization and workbook readiness', async ({ page, spreadLabPage }, testInfo) => {
    const samples: number[] = [];
    for (let index = 0; index < 3; index++) {
      const milliseconds = await elapsed(async () => {
        await page.goto('/');
        await spreadLabPage.waitForReady();
      });
      samples.push(milliseconds);
    }
    const summary = summarize('initialization-and-readiness', samples);
    console.log(JSON.stringify({ test: summary.name, samples, summary }));
    await testInfo.attach('initialization-performance.json', {
      body: Buffer.from(JSON.stringify({ samples, summary }, null, 2)),
      contentType: 'application/json',
    });
    expect(summary.samples).toBe(3);
  });

  test('numeric edit and formula recalculation', async ({
    spreadsheet,
    spreadAdapter,
  }, testInfo) => {
    const samples: number[] = [];
    for (let index = 0; index < 5; index++) {
      const value = index % 2 === 0 ? '3' : '2';
      const milliseconds = await elapsed(async () => {
        await spreadsheet.editCell(1, 1, value);
        await expect
          .poll(() => spreadAdapter.getCellValue(1, 3))
          .toBe(value === '3' ? 150000 : 100000);
      });
      samples.push(milliseconds);
    }
    const summary = summarize('numeric-edit-and-recalculation', samples);
    console.log(JSON.stringify({ test: summary.name, samples, summary }));
    await testInfo.attach('edit-recalculation-performance.json', {
      body: Buffer.from(JSON.stringify({ samples, summary }, null, 2)),
      contentType: 'application/json',
    });
    expect(summary.samples).toBe(5);
  });

  test('sample data loading', async ({ spreadLabPage }, testInfo) => {
    const samples: number[] = [];
    for (let index = 0; index < 3; index++) {
      const milliseconds = await elapsed(async () => {
        await spreadLabPage.clickLoadSample();
        await spreadLabPage.waitForStatus('Sample Data Loaded');
      });
      samples.push(milliseconds);
    }
    const summary = summarize('sample-data-loading', samples);
    console.log(JSON.stringify({ test: summary.name, samples, summary }));
    await testInfo.attach('load-sample-performance.json', {
      body: Buffer.from(JSON.stringify({ samples, summary }, null, 2)),
      contentType: 'application/json',
    });
    expect(summary.samples).toBe(3);
  });

  test('workbook reset', async ({ spreadLabPage }, testInfo) => {
    const samples: number[] = [];
    for (let index = 0; index < 3; index++) {
      await spreadLabPage.clickLoadSample();
      await spreadLabPage.waitForStatus('Sample Data Loaded');
      const milliseconds = await elapsed(async () => {
        await spreadLabPage.clickReset();
        await spreadLabPage.waitForStatus('Workbook Reset');
      });
      samples.push(milliseconds);
    }
    const summary = summarize('workbook-reset', samples);
    console.log(JSON.stringify({ test: summary.name, samples, summary }));
    await testInfo.attach('reset-performance.json', {
      body: Buffer.from(JSON.stringify({ samples, summary }, null, 2)),
      contentType: 'application/json',
    });
    expect(summary.samples).toBe(3);
  });

  test('repeated reset and reload operations', async ({ spreadLabPage }, testInfo) => {
    const samples: number[] = [];
    for (let index = 0; index < 5; index++) {
      const milliseconds = await elapsed(async () => {
        await spreadLabPage.clickReset();
        await spreadLabPage.waitForStatus('Workbook Reset');
        await spreadLabPage.clickLoadSample();
        await spreadLabPage.waitForStatus('Sample Data Loaded');
      });
      samples.push(milliseconds);
    }
    const summary = summarize('repeated-reset-and-reload', samples);
    console.log(JSON.stringify({ test: summary.name, samples, summary }));
    await testInfo.attach('reset-reload-performance.json', {
      body: Buffer.from(JSON.stringify({ samples, summary }, null, 2)),
      contentType: 'application/json',
    });
    expect(summary.samples).toBe(5);
  });
});
