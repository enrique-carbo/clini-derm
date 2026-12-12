/**
 * Versions stamped into every clinical report.
 *
 * APP_VERSION comes from package.json at build time. The clinimetric engine
 * version must be bumped whenever a score formula, threshold or instrument
 * variant changes, so a printed report can be traced back to the exact rules
 * that produced it.
 */
export const APP_VERSION =
  typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : 'dev';

export const CLINIMETRIC_ENGINE_VERSION = '1.0.0';
