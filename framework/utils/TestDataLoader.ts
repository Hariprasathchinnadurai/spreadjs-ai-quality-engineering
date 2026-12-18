import formulaScenarioFile from '../../test-data/formula-scenarios.json' with { type: 'json' };

export interface InputChange {
  quantity: number;
  price: number;
}

/**
 * One data-driven formula scenario. Quantity and price are typed into B2 and C2 of the sample
 * workbook; the other sample rows are unchanged. Expected totals are calculated independently
 * of the application and stored in the JSON file.
 */
export interface FormulaScenario extends InputChange {
  id: string;
  description: string;
  requirements: string[];
  testCases: string[];
  /** Edits applied before the final quantity and price, in order. */
  precedingChanges: InputChange[];
  expectedRowTotal: number;
  expectedGrandTotal: number;
}

export class TestDataValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TestDataValidationError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function describe(value: unknown): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

function requireNonEmptyString(source: Record<string, unknown>, field: string, where: string): string {
  const value = source[field];
  if (typeof value !== 'string') {
    throw new TestDataValidationError(`${where}: "${field}" must be a string, received ${describe(value)}`);
  }
  if (value.trim().length === 0) {
    throw new TestDataValidationError(`${where}: "${field}" must not be empty`);
  }
  return value;
}

function requireFiniteNumber(source: Record<string, unknown>, field: string, where: string): number {
  const value = source[field];
  if (typeof value !== 'number') {
    throw new TestDataValidationError(`${where}: "${field}" must be a number, received ${describe(value)}`);
  }
  if (!Number.isFinite(value)) {
    throw new TestDataValidationError(`${where}: "${field}" must be a finite number, received ${value}`);
  }
  return value;
}

function requireStringArray(
  source: Record<string, unknown>,
  field: string,
  where: string,
  options: { allowEmpty: boolean },
): string[] {
  const value = source[field];
  if (!Array.isArray(value)) {
    throw new TestDataValidationError(`${where}: "${field}" must be an array, received ${describe(value)}`);
  }
  if (!options.allowEmpty && value.length === 0) {
    throw new TestDataValidationError(`${where}: "${field}" must contain at least one entry`);
  }
  const entries: string[] = [];
  value.forEach((entry: unknown, index) => {
    if (typeof entry !== 'string' || entry.trim().length === 0) {
      throw new TestDataValidationError(`${where}: "${field}[${index}]" must be a non-empty string`);
    }
    entries.push(entry);
  });
  return entries;
}

function parseInputChange(value: unknown, where: string): InputChange {
  if (!isRecord(value)) {
    throw new TestDataValidationError(`${where}: must be an object, received ${describe(value)}`);
  }
  return {
    quantity: requireFiniteNumber(value, 'quantity', where),
    price: requireFiniteNumber(value, 'price', where),
  };
}

function parseScenario(value: unknown, index: number): FormulaScenario {
  const position = `scenarios[${index}]`;
  if (!isRecord(value)) {
    throw new TestDataValidationError(`${position}: must be an object, received ${describe(value)}`);
  }

  const id = requireNonEmptyString(value, 'id', position);
  const where = `${position} (${id})`;

  const rawPreceding = value.precedingChanges;
  const precedingChanges: InputChange[] = [];
  if (rawPreceding !== undefined) {
    if (!Array.isArray(rawPreceding)) {
      throw new TestDataValidationError(
        `${where}: "precedingChanges" must be an array, received ${describe(rawPreceding)}`,
      );
    }
    rawPreceding.forEach((change: unknown, changeIndex) => {
      precedingChanges.push(parseInputChange(change, `${where}.precedingChanges[${changeIndex}]`));
    });
  }

  return {
    id,
    description: requireNonEmptyString(value, 'description', where),
    requirements: requireStringArray(value, 'requirements', where, { allowEmpty: false }),
    testCases: requireStringArray(value, 'testCases', where, { allowEmpty: true }),
    precedingChanges,
    ...parseInputChange(value, where),
    expectedRowTotal: requireFiniteNumber(value, 'expectedRowTotal', where),
    expectedGrandTotal: requireFiniteNumber(value, 'expectedGrandTotal', where),
  };
}

/** Validates raw JSON data and returns typed scenarios. Throws TestDataValidationError with the failing path. */
export function parseFormulaScenarios(data: unknown): FormulaScenario[] {
  if (!isRecord(data)) {
    throw new TestDataValidationError(`Test data root must be an object, received ${describe(data)}`);
  }
  const rawScenarios = data.scenarios;
  if (!Array.isArray(rawScenarios)) {
    throw new TestDataValidationError(`"scenarios" must be an array, received ${describe(rawScenarios)}`);
  }
  if (rawScenarios.length === 0) {
    throw new TestDataValidationError('"scenarios" must contain at least one scenario');
  }

  const scenarios = rawScenarios.map((scenario: unknown, index) => parseScenario(scenario, index));

  const seen = new Set<string>();
  for (const scenario of scenarios) {
    if (seen.has(scenario.id)) {
      throw new TestDataValidationError(`Duplicate scenario id: ${scenario.id}`);
    }
    seen.add(scenario.id);
  }
  return scenarios;
}

/** Loads and validates test-data/formula-scenarios.json. */
export function loadFormulaScenarios(): FormulaScenario[] {
  return parseFormulaScenarios(formulaScenarioFile);
}
