import type { SkillCode } from './curriculum';

/**
 * School years a lesson serves, read from its curriculum skill codes: EF06 to EF09 name the year.
 * EM13 codes hold for any of the three years of high school, so that stage is not split.
 */
export const schoolYears = [
  { slug: '6-ano', prefix: 'EF06', name: '6º ano', nameEn: '6th year (6º ano)' },
  { slug: '7-ano', prefix: 'EF07', name: '7º ano', nameEn: '7th year (7º ano)' },
  { slug: '8-ano', prefix: 'EF08', name: '8º ano', nameEn: '8th year (8º ano)' },
  { slug: '9-ano', prefix: 'EF09', name: '9º ano', nameEn: '9th year (9º ano)' },
  { slug: 'ensino-medio', prefix: 'EM13', name: 'Ensino médio', nameEn: 'Upper secondary (ensino médio)' },
] as const;

export const inSchoolYear = (skills: readonly SkillCode[], prefix: string) => skills.some((code) => code.startsWith(prefix));
