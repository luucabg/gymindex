export function safeReturnPath(value: unknown, locale: string) {
  if (typeof value !== "string" || /[\\\r\n]/.test(value)) return `/${locale}/app`;
  const allowed = new RegExp(`^/${locale}/(?:app(?:/|\\?|$)|training(?:/|\\?|$)|student-invite(?:\\?|$)|onboarding(?:\\?|$)|invite(?:\\?|$)|set-password(?:\\?|$)|platform(?:/|$))`);
  return allowed.test(value) ? value : `/${locale}/app`;
}
