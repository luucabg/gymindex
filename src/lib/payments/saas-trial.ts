import type Stripe from 'stripe';

// A fixed billing anchor avoids Checkout's 48-hour trial_end minimum. The
// initial partial period is free, even when only a few hours of trial remain.
export function freePeriod(freeUntil: number | undefined): Partial<Stripe.Checkout.SessionCreateParams.SubscriptionData> {
 if (!freeUntil) return {};
 if (!Number.isSafeInteger(freeUntil) || freeUntil <= 0) throw new Error('invalid_trial_boundary');
 return {billing_cycle_anchor: freeUntil, proration_behavior: 'none'};
}
