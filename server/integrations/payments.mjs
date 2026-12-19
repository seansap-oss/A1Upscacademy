import crypto from 'node:crypto';

export function isRazorpayConfigured() {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

export function isStripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function verifyRazorpaySignature({ orderId, paymentId, signature }) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret || !orderId || !paymentId || !signature) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  if (expected.length !== signature.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export function calculateDiscountedOrder({ originalInr, couponCode }) {
  const cleanCode = String(couponCode || '').trim().toUpperCase();
  const discountPct = cleanCode === 'A1EARLY20' ? 0.2 : cleanCode === 'A1SOLO10' ? 0.1 : 0;
  const discountInr = Math.round(Number(originalInr || 0) * discountPct);
  return {
    originalInr: Number(originalInr || 0),
    discountInr,
    amountInr: Math.max(0, Number(originalInr || 0) - discountInr),
    appliedCoupon: discountPct > 0 ? cleanCode : '',
  };
}
