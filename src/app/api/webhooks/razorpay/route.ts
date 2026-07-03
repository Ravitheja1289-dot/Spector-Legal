import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { logAuditAction } from '@/utils/audit';

export async function POST(req: Request) {
  try {
    const body = await req.text();
    const signature = req.headers.get('x-razorpay-signature');

    if (!signature) {
      return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
    }

    const secret = process.env.RAZORPAY_WEBHOOK_SECRET!;

    // Verify the webhook signature
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(body)
      .digest('hex');

    if (expectedSignature !== signature) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const event = JSON.parse(body);

    // Initialize Supabase Admin to bypass RLS in the webhook
    const supabaseAdmin = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SECRET_KEY!
    );

    // Handle the subscription events
    switch (event.event) {
      case 'subscription.charged':
      case 'subscription.activated': {
        const subscriptionId = event.payload.subscription.entity.id;
        const customerId = event.payload.subscription.entity.customer_id;
        const organizationId = event.payload.subscription.entity.notes?.organization_id;
        
        console.log('✅ Subscription active:', subscriptionId);
        
        if (organizationId) {
          // Update the organization's subscription in Supabase
          const { data: updateData } = await supabaseAdmin
            .from('subscriptions')
            .update({ 
              razorpay_subscription_id: subscriptionId,
              razorpay_customer_id: customerId,
              status: 'active',
              tier: 'pro'
            })
            .eq('organization_id', organizationId)
            .select();

          if (!updateData || updateData.length === 0) {
            await supabaseAdmin
              .from('subscriptions')
              .insert({
                organization_id: organizationId,
                razorpay_subscription_id: subscriptionId,
                razorpay_customer_id: customerId,
                status: 'active',
                tier: 'pro',
              });
          }
          
          await logAuditAction(supabaseAdmin, 'SUBSCRIPTION_ACTIVATED', organizationId, 'subscription', subscriptionId);
        }
        break;
      }
      case 'subscription.cancelled':
      case 'subscription.halted': {
        const subscriptionId = event.payload.subscription.entity.id;
        const organizationId = event.payload.subscription.entity.notes?.organization_id;
        
        console.log('❌ Subscription cancelled or halted:', subscriptionId);
        
        if (organizationId) {
          // Revert back to free tier
          await supabaseAdmin
            .from('subscriptions')
            .update({ status: 'inactive', tier: 'free' })
            .eq('organization_id', organizationId);
            
          await logAuditAction(supabaseAdmin, 'SUBSCRIPTION_CANCELLED', organizationId, 'subscription', subscriptionId);
        }
        break;
      }
      default:
        console.log(`Unhandled webhook event: ${event.event}`);
    }

    return NextResponse.json({ status: 'success' });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
