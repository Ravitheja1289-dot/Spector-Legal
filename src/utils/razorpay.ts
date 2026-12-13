import Razorpay from 'razorpay';

let razorpayInstance: Razorpay | null = null;

/**
 * Lazily initializes the Razorpay client at request time so Next.js build-time
 * page data collection does not fail when runtime secrets are absent in CI.
 */
export function getRazorpayClient(): Razorpay {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error('Razorpay API keys are missing in the environment variables');
  }

  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  }

  return razorpayInstance;
}
