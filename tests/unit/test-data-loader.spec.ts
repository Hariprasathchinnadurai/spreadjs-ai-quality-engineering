import { test, expect } from '@playwright/test';
import {
  loadFormulaScenarios,
  parseFormulaScenarios,
  TestDataValidationError,
} from '../../framework/utils/TestDataLoader';

// Unit-level validation of the test data loader (no browser or application needed).
function validScenario(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: 'T-001',
    description: 'valid scenario',
    requirements: ['REQ-FORM-05'],
    testCases: [],
    quantity: 2,
    price: 10,
    expectedRowTotal: 20,
    expectedGrandTotal: 5520,
    ...overrides,
  };
}

function expectInvalid(data: unknown, messagePart: string): void {
  expect(() => parseFormulaScenarios(data)).toThrow(TestDataValidationError);
  expect(() => parseFormulaScenarios(data)).toThrow(messagePart);
}

test.describe('TestDataLoader validation', () => {
  test('accepts a valid scenario and applies defaults', () => {
    const [scenario] = parseFormulaScenarios({ scenarios: [validScenario()] });
    expect(scenario).toMatchObject({ id: 'T-001', quantity: 2, price: 10, precedingChanges: [] });
  });

  test('the committed scenario file is valid and has unique ids', () => {
    const scenarios = loadFormulaScenarios();
    expect(scenarios.length).toBeGreaterThan(0);
    expect(new Set(scenarios.map((scenario) => scenario.id)).size).toBe(scenarios.length);
  });

  test('rejects duplicate scenario ids', () => {
    expectInvalid({ scenarios: [validScenario(), validScenario()] }, 'Duplicate scenario id: T-001');
  });

  test('rejects a missing required field', () => {
    const { expectedGrandTotal: _omitted, ...incomplete } = validScenario();
    expectInvalid({ scenarios: [incomplete] }, '"expectedGrandTotal" must be a number, received undefined');
  });

  test('rejects wrong field types', () => {
    expectInvalid({ scenarios: [validScenario({ quantity: '2' })] }, '"quantity" must be a number, received string');
    expectInvalid({ scenarios: [validScenario({ requirements: 'REQ-FORM-05' })] }, '"requirements" must be an array');
  });

  test('rejects non-finite numeric values', () => {
    // JSON cannot hold NaN or Infinity, but the loader also accepts in-memory data.
    expectInvalid({ scenarios: [validScenario({ price: Number.NaN })] }, '"price" must be a finite number');
    expectInvalid(
      { scenarios: [validScenario({ expectedRowTotal: Number.POSITIVE_INFINITY })] },
      '"expectedRowTotal" must be a finite number',
    );
  });

  test('rejects empty descriptions and ids', () => {
    expectInvalid({ scenarios: [validScenario({ description: '   ' })] }, '"description" must not be empty');
    expectInvalid({ scenarios: [validScenario({ id: '' })] }, '"id" must not be empty');
  });

  test('rejects malformed preceding changes with the failing path', () => {
    expectInvalid(
      { scenarios: [validScenario({ precedingChanges: [{ quantity: 1 }] })] },
      'precedingChanges[0]: "price" must be a number',
    );
  });

  test('rejects an invalid root and an empty scenario list', () => {
    expectInvalid(null, 'root must be an object');
    expectInvalid({ scenarios: 'none' }, '"scenarios" must be an array');
    expectInvalid({ scenarios: [] }, 'at least one scenario');
  });
});
