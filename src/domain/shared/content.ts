/**
 * Content-completeness rules shared by every context.
 * Text the owner has not provided yet is stored as "TODO: …" so it renders
 * as a visible placeholder instead of silently disappearing.
 */
export const isPlaceholder = (value: unknown): boolean => typeof value === 'string' && /^\s*TODO\b/.test(value);
