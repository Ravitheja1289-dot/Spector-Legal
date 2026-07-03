import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { logAuditAction } from '@/utils/audit';

export async function POST(req: Request) {
  try {
    const { razorpay_payment_id, razorpay_subscription_id, razorpay_signature } = await req.json();

    if (!razorpay_payment_id || !razorpay_subscription_id || !razorpay_signature) {
      return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET!;

    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(razorpay_payment_id + '|' + razorpay_subscription_id)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    // Authenticate the user and get their organization
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: orgMember } = await supabase
      .from('organization_members')
      .select('organization_id')
      .eq('user_id', user.id)
      .single();
      
    if (!orgMember || !orgMember.organization_id) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 });
    }

    // Initialize Supabase Admin to bypass RLS
    const supabaseAdmin = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SECRET_KEY!
    );

    // Synchronously upgrade to pro
    const { data: updateData } = await supabaseAdmin
      .from('subscriptions')
      .update({ 
        razorpay_subscription_id: razorpay_subscription_id,
        status: 'active',
        tier: 'pro'
      })
      .eq('organization_id', orgMember.organization_id)
      .select();

    if (!updateData || updateData.length === 0) {
      await supabaseAdmin
        .from('subscriptions')
        .insert({
          organization_id: orgMember.organization_id,
          razorpay_subscription_id: razorpay_subscription_id,
          status: 'active',
          tier: 'pro'
        });
    }

    await logAuditAction(supabase, 'SUBSCRIPTION_VERIFIED', orgMember.organization_id, 'subscription', undefined);

    return NextResponse.json({ status: 'success' });
  } catch (error) {
    console.error('Verify error:', error);
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 });
  }
}
