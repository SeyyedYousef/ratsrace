/**
 * Feature-Sliced Design (FSD) — `features/` Layer Barrel
 *
 * Strictly adheres to FSD unidirectional dependency rules:
 *   app -> pages -> widgets -> features -> entities -> shared
 *
 * Exposes domain user-interaction feature engines and state slices.
 */

export * from '../shared/lib/negotiationsMatchmaker';
export * from '../shared/lib/customMouseAvatarEngine';
export * from '../shared/lib/luckyBoxEngine';
export * from '../shared/lib/hypeZoneEngine';
export * from '../shared/lib/communitiesEngine';
export * from '../shared/lib/morseCipherEngine';
export * from '../shared/lib/daily365CalendarEngine';
export * from '../shared/lib/telegramMiniAppEngine';
export * from '../shared/lib/splashScreenEngine';
