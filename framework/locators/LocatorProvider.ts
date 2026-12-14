import type { Page, Locator } from '@playwright/test';
import locatorConfig from './spreadjs.locators.json' with { type: 'json' };

interface TestIdLocatorDef {
  type: 'testid';
  value: string;
}

const ROLES = ['heading', 'button', 'link', 'textbox', 'checkbox'] as const;
type LocatorRole = (typeof ROLES)[number];

interface RoleLocatorDef {
  type: 'role';
  role: LocatorRole;
  name: string;
  level?: number;
}

type LocatorDef = TestIdLocatorDef | RoleLocatorDef;

export type LocatorKey = keyof typeof locatorConfig;

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}

function isLocatorRole(value: unknown): value is LocatorRole {
  return ROLES.some((role) => role === value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function validateLocatorDef(key: string, candidate: unknown): LocatorDef {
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

const validatedLocators = new Map<string, LocatorDef>(
  Object.entries(locatorConfig).map(([key, def]) => [key, validateLocatorDef(key, def)]),
);

export class LocatorProvider {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  get(key: LocatorKey): Locator {
    const config = validatedLocators.get(key);
    if (!config) {
      throw new Error(`Locator definition not found for key: ${key}`);
    }

    if (config.type === 'testid') {
      return this.page.getByTestId(config.value);
    }
    return this.page.getByRole(config.role, {
      name: config.name,
      level: config.level,
    });
  }
}
