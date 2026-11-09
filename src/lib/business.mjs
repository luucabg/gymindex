export function businessContact(env = process.env) {
  if (env.BUSINESS_DETAILS_CONFIRMED !== 'true') return null;
  const name = env.BUSINESS_LEGAL_NAME?.trim();
  const email = env.SUPPORT_EMAIL?.trim();
  return name && email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? { name, email } : null;
}

// Only publish identifiers deliberately supplied for the public legal notice.
export function businessDetails(env = process.env) {
  const contact = businessContact(env);
  const taxId = env.BUSINESS_TAX_ID?.trim();
  const address = env.BUSINESS_ADDRESS?.trim();
  if (!contact || !taxId || !address) return null;
  return { ...contact, taxId, address };
}
