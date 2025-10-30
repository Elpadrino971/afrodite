import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { createTipPayment } from '@/lib/payments/ccbill'

export async function POST(request: Request) {
  try {
    const supabase = createRouteHandlerClient({ cookies })

    // Check authentication
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { creatorId, amount, message } = body

    if (!creatorId || !amount) {
      return NextResponse.json(
        { error: 'Creator ID and amount required' },
        { status: 400 }
      )
    }

    // Validate amount
    const tipAmount = parseFloat(amount)
    if (tipAmount < 1 || tipAmount > 500) {
      return NextResponse.json(
        { error: 'Tip amount must be between €1 and €500' },
        { status: 400 }
      )
    }

    // Generate payment URL
    const paymentUrl = await createTipPayment(creatorId, tipAmount, user.id)

    // Create pending tip record
    const { data: tip, error: tipError } = await supabase
      .from('tips')
      .insert({
        fan_id: user.id,
        creator_id: creatorId,
        amount: tipAmount,
        message: message || null,
      })
      .select()
      .single()

    if (tipError) {
      return NextResponse.json({ error: tipError.message }, { status: 500 })
    }

    return NextResponse.json({ paymentUrl, tip })
  } catch (error: any) {
    console.error('Tip error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
