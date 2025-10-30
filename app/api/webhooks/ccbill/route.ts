import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { handleCCBillWebhook } from '@/lib/payments/ccbill'

// Use service role key for webhooks
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(request: Request) {
  try {
    const payload = await request.json()

    // Verify webhook signature
    const signature = request.headers.get('x-ccbill-signature')
    if (!signature) {
      return NextResponse.json({ error: 'Missing signature' }, { status: 401 })
    }

    // Handle webhook event
    const result = await handleCCBillWebhook(payload)

    // Process based on event type
    switch (payload.eventType) {
      case 'NewSaleSuccess':
        await handleNewSubscription(payload)
        break
      case 'RenewalSuccess':
        await handleRenewal(payload)
        break
      case 'Cancellation':
        await handleCancellation(payload)
        break
      case 'Refund':
        await handleRefund(payload)
        break
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

async function handleNewSubscription(payload: any) {
  const { customData, accountingAmount, subscriptionId } = payload
  const { creatorId, userId } = customData

  // Create subscription record
  const { error: subError } = await supabase.from('subscriptions').insert({
    fan_id: userId,
    creator_id: creatorId,
    status: 'active',
    amount: parseFloat(accountingAmount),
    started_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
  })

  if (subError) throw subError

  // Create transaction record
  const amount = parseFloat(accountingAmount)
  const platformFee = amount * 0.2

  const { error: txError } = await supabase.from('transactions').insert({
    user_id: userId,
    creator_id: creatorId,
    type: 'subscription',
    amount,
    platform_fee: platformFee,
    status: 'completed',
    gateway: 'ccbill',
    gateway_transaction_id: subscriptionId,
  })

  if (txError) throw txError

  // Update creator stats
  const { error: statsError } = await supabase.rpc('increment_creator_stats', {
    creator_id: creatorId,
    subscribers: 1,
    earnings: amount - platformFee,
  })

  if (statsError) console.error('Stats update error:', statsError)
}

async function handleRenewal(payload: any) {
  const { customData, accountingAmount, subscriptionId } = payload
  const { creatorId, userId } = customData

  // Update subscription expiry
  const { error: subError } = await supabase
    .from('subscriptions')
    .update({
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    })
    .eq('fan_id', userId)
    .eq('creator_id', creatorId)

  if (subError) throw subError

  // Create transaction record
  const amount = parseFloat(accountingAmount)
  const platformFee = amount * 0.2

  const { error: txError } = await supabase.from('transactions').insert({
    user_id: userId,
    creator_id: creatorId,
    type: 'subscription',
    amount,
    platform_fee: platformFee,
    status: 'completed',
    gateway: 'ccbill',
    gateway_transaction_id: subscriptionId,
  })

  if (txError) throw txError

  // Update creator earnings
  await supabase.rpc('increment_creator_stats', {
    creator_id: creatorId,
    subscribers: 0,
    earnings: amount - platformFee,
  })
}

async function handleCancellation(payload: any) {
  const { customData } = payload
  const { creatorId, userId } = customData

  // Update subscription status
  const { error } = await supabase
    .from('subscriptions')
    .update({
      status: 'cancelled',
      cancelled_at: new Date().toISOString(),
    })
    .eq('fan_id', userId)
    .eq('creator_id', creatorId)

  if (error) throw error

  // Decrement subscriber count
  await supabase.rpc('increment_creator_stats', {
    creator_id: creatorId,
    subscribers: -1,
    earnings: 0,
  })
}

async function handleRefund(payload: any) {
  const { customData, accountingAmount, subscriptionId } = payload
  const { creatorId, userId } = customData

  // Update transaction status
  const { error } = await supabase
    .from('transactions')
    .update({ status: 'refunded' })
    .eq('gateway_transaction_id', subscriptionId)

  if (error) throw error

  // Update creator earnings (deduct refunded amount)
  const amount = parseFloat(accountingAmount)
  const platformFee = amount * 0.2

  await supabase.rpc('increment_creator_stats', {
    creator_id: creatorId,
    subscribers: 0,
    earnings: -(amount - platformFee),
  })
}
