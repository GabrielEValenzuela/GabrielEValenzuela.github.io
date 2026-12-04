/** Languages the site publishes in. Spanish (Argentina) is the default. */
export const LANGS = ['es', 'en'] as const;
export type Lang = (typeof LANGS)[number];

/** A text that exists in every published language. */
export type Localized<T = string> = Readonly<Record<Lang, T>>;
