import type { Page, Locator } from '@playwright/test';
import locatorConfig from './spreadjs.locators.json' with { type: 'json' };
import type {
  LocatorDefinition,
  LocatorRole,
  ExpectedElementIdentity,
  HealingExecutionMode,
  LocatorResolutionResult,
} from '../healing/HealingTypes';
import type { HealingConfig } from '../healing/HealingConfig';
import { DEFAULT_HEALING_CONFIG } from '../healing/HealingConfig';
import { HealingEngine, type ResolvableLocatorMetadata } from '../healing/HealingEngine';

const ROLES: readonly LocatorRole[] = ['heading', 'button', 'link', 'textbox', 'checkbox'];

export type LocatorKey = keyof typeof locatorConfig;
export interface ValidatedLocatorEntry {
  primary: LocatorDefinition;
  fallbacks: readonly LocatorDefinition[];
  expectedIdentity: ExpectedElementIdentity | undefined;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}

function isLocatorRole(value: unknown): value is LocatorRole {
  return ROLES.some((role) => role === value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function validateLocatorDef(key: string, candidate: unknown): LocatorDefinition {
  if (!isRecord(candidate)) {
    throw new Error(`Invalid locator definition for key "${key}": expected an object`);
  }
  if (candidate.type === 'testid' && isNonEmptyString(candidate.value)) {
    return { type: 'testid', value: candidate.value };
  }
  if (
    candidate.type === 'role' &&
    isLocatorRole(candidate.role) &&
    isNonEmptyString(candidate.name) &&
    (candidate.level === undefined || typeof candidate.level === 'number')
  ) {
    return {
      type: 'role',
      role: candidate.role,
      name: candidate.name,
      level: typeof candidate.level === 'number' ? candidate.level : undefined,
    };
  }
  throw new Error(`Invalid locator definition for key "${key}"`);
}

function validateExpectedIdentity(
  key: string,
  candidate: unknown,
): ExpectedElementIdentity | undefined {
  if (candidate === undefined) return undefined;
  if (!isRecord(candidate)) {
    throw new Error(`Invalid healing metadata for key "${key}": "expectedIdentity" must be an object`);
  }

  const identity: ExpectedElementIdentity = {};
  if (candidate.tagName !== undefined) {
    if (!isNonEmptyString(candidate.tagName)) {
      throw new Error(`Invalid healing metadata for key "${key}": "tagName" must be a non-empty string`);
    }
    identity.tagName = candidate.tagName;
  }
  if (candidate.role !== undefined) {
    if (!isLocatorRole(candidate.role)) {
      throw new Error(`Invalid healing metadata for key "${key}": unsupported identity role "${String(candidate.role)}"`);
    }
    identity.role = candidate.role;
  }
  if (candidate.accessibleName !== undefined) {
    if (!isNonEmptyString(candidate.accessibleName)) {
      throw new Error(`Invalid healing metadata for key "${key}": "accessibleName" must be a non-empty string`);
    }
    identity.accessibleName = candidate.accessibleName;
  }
  if (candidate.testId !== undefined) {
    if (!isNonEmptyString(candidate.testId)) {
      throw new Error(`Invalid healing metadata for key "${key}": "testId" must be a non-empty string`);
    }
    identity.testId = candidate.testId;
  }
  if (candidate.exactText !== undefined) {
    if (!isNonEmptyString(candidate.exactText)) {
      throw new Error(`Invalid healing metadata for key "${key}": "exactText" must be a non-empty string`);
    }
    identity.exactText = candidate.exactText;
  }
  if (Object.keys(identity).length === 0) {
    throw new Error(`Invalid healing metadata for key "${key}": "expectedIdentity" is empty`);
  }
  return identity;
}

function fallbackSignature(definition: LocatorDefinition): string {
  if (definition.type === 'testid') return `testid:${definition.value}`;
  return `role:${definition.role}:${definition.name}:${definition.level ?? ''}`;
}

function validateLocatorEntry(key: string, candidate: unknown): ValidatedLocatorEntry {
  if (!isRecord(candidate)) {
    throw new Error(`Invalid locator definition for key "${key}": expected an object`);
  }
  const primary = validateLocatorDef(key, candidate);
  let fallbacks: readonly LocatorDefinition[] = [];

  if (candidate.fallbacks !== undefined) {
    if (!Array.isArray(candidate.fallbacks)) {
      throw new Error(`Invalid healing metadata for key "${key}": "fallbacks" must be an array`);
    }
    const seen = new Set<string>();
    const validatedFallbacks: LocatorDefinition[] = [];
    candidate.fallbacks.forEach((fallback: unknown, index) => {
      const validated = validateLocatorDef(`${key}.fallbacks[${index}]`, fallback);
      const signature = fallbackSignature(validated);
      if (seen.has(signature)) {
        throw new Error(`Invalid healing metadata for key "${key}": duplicate fallback "${signature}"`);
      }
      seen.add(signature);
      validatedFallbacks.push(validated);
    });
    fallbacks = validatedFallbacks;
  }

  const expectedIdentity = validateExpectedIdentity(key, candidate.expectedIdentity);
  if (fallbacks.length > 0 && expectedIdentity === undefined) {
    throw new Error(`Invalid healing metadata for key "${key}": expectedIdentity is required when fallbacks are present`);
  }
  return { primary, fallbacks, expectedIdentity };
}

const validatedLocators = new Map<string, ValidatedLocatorEntry>(
  Object.entries(locatorConfig).map(([key, def]) => [key, validateLocatorEntry(key, def)]),
);

export class LocatorProvider {
  private page: Page;
  private readonly healingConfig: HealingConfig;

  constructor(page: Page, healingConfig: HealingConfig = DEFAULT_HEALING_CONFIG) {
    this.page = page;
    this.healingConfig = healingConfig;
  }

  get(key: LocatorKey): Locator {
    const entry = validatedLocators.get(key);
    if (!entry) {
      throw new Error(`Locator definition not found for key: ${key}`);
    }
    const config = entry.primary;

    if (config.type === 'testid') {
      return this.page.getByTestId(config.value);
    }
    return this.page.getByRole(config.role, {
      name: config.name,
      level: config.level,
    });
  }

  async resolveAsync(
    key: LocatorKey,
    mode: HealingExecutionMode = 'OFF',
    locatorTimeoutMs = this.healingConfig.locatorTimeoutMs,
  ): Promise<LocatorResolutionResult<Locator, LocatorKey>> {
    const entry = validatedLocators.get(key);
    if (!entry) {
      throw new Error(`Locator definition not found for key: ${key}`);
    }

    const config: HealingConfig = {
      mode,
      acceptanceThreshold: this.healingConfig.acceptanceThreshold,
      locatorTimeoutMs,
    };
    const metadata: ResolvableLocatorMetadata = {
      primary: entry.primary,
      fallbacks: entry.fallbacks,
      expectedIdentity: entry.expectedIdentity,
    };
    return new HealingEngine(this.page, config).resolve(key, metadata);
  }
}
