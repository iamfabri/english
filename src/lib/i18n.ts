/** Every page is built twice: at the root in Portuguese and under en/ in English. */
import { url } from './url.ts';

export type Lang = 'pt' | 'en';

/** Static paths of a page under `[...lang]`. */
export const langPaths = () => [{ params: { lang: undefined } }, { params: { lang: 'en' } }];

export const langOf = (param: string | undefined): Lang => (param === 'en' ? 'en' : 'pt');

/** Returns a picker: `t(portuguese, english)`. */
export const translator =
  (lang: Lang) =>
  <T>(pt: T, en: T): T =>
    lang === 'en' ? en : pt;

export const htmlLang = (lang: Lang) => (lang === 'en' ? 'en-GB' : 'pt-BR');

/** Internal link to a page in the given language. Assets (audio, images) use `url()` instead. */
export const pageUrl = (lang: Lang, path = '') => url(lang === 'en' ? `en/${path}` : path);

/** The language of the page a browser script runs on. */
export const clientLang = (): Lang => (document.documentElement.lang.startsWith('en') ? 'en' : 'pt');
