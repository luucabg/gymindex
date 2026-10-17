// Non-secret identities of the isolated environment approved by the owner.
// Keep this allowlist in code: a deployment variable alone must not enable payments.
export const paymentStaging = Object.freeze({
 origin: 'https://staging.gymindex.app',
 database: 'https://qvwxeownfajlfqtkrdtr.supabase.co',
 project: 'prj_4sC4HDsINiYC3ZegclHRmZjXsZ8o',
 stripeAccount: 'acct_1URcU7LTwBWJk28b',
 squareApplication: 'sandbox-sq0idb-NY44OGDcO1cYfW3mFKs-dw',
});

export function isPaymentStaging(env) {
 return env.APP_ENV === 'staging' && env.VERCEL === '1'
  && env.VERCEL_PROJECT_ID === paymentStaging.project && env.VERCEL_ENV === 'production'
  && env.APP_URL === paymentStaging.origin && env.NEXT_PUBLIC_SUPABASE_URL === paymentStaging.database;
}

export function stagingStripeReady(env) {
 return isPaymentStaging(env) && env.SAAS_PAYMENTS_PROVIDER === 'stripe_sandbox'
  && env.STRIPE_EXPECTED_ACCOUNT_ID === paymentStaging.stripeAccount
  && /^sk_test_/.test(env.STRIPE_SECRET_KEY || '') && /^whsec_/.test(env.STRIPE_WEBHOOK_SECRET || '');
}

export function stagingSquareReady(env) {
 return isPaymentStaging(env) && env.TUITION_PAYMENTS_PROVIDER === 'square_sandbox'
  && env.SQUARE_APPLICATION_ID === paymentStaging.squareApplication && Boolean(env.SQUARE_APPLICATION_SECRET)
  && /^[a-f0-9]{64}$/.test(env.SQUARE_ENCRYPTION_KEY || '') && Boolean(env.SQUARE_WEBHOOK_SIGNATURE_KEY)
  && env.SQUARE_WEBHOOK_URL === `${paymentStaging.origin}/api/square/webhook`;
}

// Real inboxes are allowed only for the owner's explicitly configured test contacts
// in the isolated Sandbox deployment. Local and primary deployments stay synthetic.
export function squareSandboxMailRecipients(env) {
 return stagingSquareReady(env) && env.MAIL_PROVIDER === 'resend'
  ? (env.MAIL_ALLOWED_RECIPIENTS || '').split(',').map(email => email.trim().toLowerCase()).filter(Boolean)
  : [];
}
