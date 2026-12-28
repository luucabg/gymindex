// Keep every accepted document version accessible.
export const LEGAL_VERSION = '2026-12-28-r2';

export function legalVersionLabel(version:string) {
 const [date,revision]=version.split('-r');
 return date.split('-').reverse().join('/')+(revision?' (rev. '+revision+')':'');
}
