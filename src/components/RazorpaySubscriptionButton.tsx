'use client';

import { useState } from 'react';
import Script from 'next/script';
import { Button } from '@/components/ui/button';

interface RazorpaySubscriptionButtonProps {
  planId: string;
  onSuccess?: (response: any) => void;
  onError?: (error: any) => void;
  children?: React.ReactNode;
}

export function RazorpaySubscriptionButton({ 
  planId, 
  onSuccess, 
  onError,
  children
}: RazorpaySubscriptionButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async () => {
    setLoading(true);
    try {
      // 1. Call our API to create a Razorpay Subscription
      const res = await fetch('/api/subscriptions/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId }),
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || 'Failed to create subscription');

      // 2. Open the Razorpay Checkout Modal
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        subscription_id: data.subscriptionId,
        name: 'Spector Legal',
        description: 'Monthly Subscription',
        handler: async function (response: any) {
          console.log('Payment successful:', response);
          try {
            const verifyRes = await fetch('/api/subscriptions/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_subscription_id: response.razorpay_subscription_id,
                razorpay_signature: response.razorpay_signature
              })
            });
            if (!verifyRes.ok) throw new Error('Verification failed');
            if (onSuccess) onSuccess(response);
            else alert('Subscription successful! Thank you.');
          } catch (e) {
            console.error('Verification error:', e);
            if (onError) onError(new Error('Payment succeeded but verification failed. Please contact support.'));
            else alert('Payment succeeded but verification failed.');
          }
        },
        prefill: {
          name: 'Customer Name',
          email: 'customer@example.com',
          contact: '9999999999',
        },
        theme: {
          color: '#3399cc',
        },
      };

      // @ts-ignore
      const rzp = new window.Razorpay(options);
      
      rzp.on('payment.failed', function (response: any) {
        console.error('Payment failed:', response.error);
        if (onError) onError(response.error);
        else alert(`Payment failed: ${response.error.description}`);
      });
      
      rzp.open();
    } catch (error) {
      console.error(error);
      if (onError) onError(error);
      else alert('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Load the Razorpay Checkout script dynamically so it doesn't block page load */}
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <Button onClick={handleSubscribe} disabled={loading} className="w-full">
        {loading ? 'Processing...' : (children || 'Subscribe Now')}
      </Button>
    </>
  );
}
