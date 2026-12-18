import type { HealingExecutionMode } from './HealingTypes';

export interface HealingConfig {
  /** OFF preserves the existing locator-provider behaviour. */
  mode: HealingExecutionMode;
  /** Deterministic 0-100 acceptance threshold for an approved fallback. */
  acceptanceThreshold: number;
  /** Maximum time for each bounded Playwright locator check. */
  locatorTimeoutMs: number;
}

export function parseHealingMode(value: string | undefined): HealingExecutionMode {
  if (value === undefined || value === '') return 'OFF';
  const normalized = value.toUpperCase();
  if (normalized === 'OFF' || normalized === 'OBSERVE' || normalized === 'CONTROLLED') {
    return normalized;
  }
  throw new Error(
    `Invalid HEALING_MODE "${value}". Expected one of: OFF, OBSERVE, CONTROLLED`,
  );
}

/** Healing is deliberately opt-in; standard resolution remains unchanged. */
export const DEFAULT_HEALING_CONFIG: Readonly<HealingConfig> = Object.freeze({
  mode: 'OFF',
  acceptanceThreshold: 90,
  locatorTimeoutMs: 1000,
});
