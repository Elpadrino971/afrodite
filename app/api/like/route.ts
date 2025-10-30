import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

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
    const { postId, action } = body

    if (!postId || !action) {
      return NextResponse.json({ error: 'Missing postId or action' }, { status: 400 })
    }

    if (action === 'like') {
      // Add like
      const { error } = await supabase
        .from('likes')
        .insert({ user_id: user.id, post_id: postId })

      if (error) {
        // Ignore duplicate key errors (user already liked)
        if (error.code !== '23505') {
          return NextResponse.json({ error: error.message }, { status: 500 })
        }
      }
    } else if (action === 'unlike') {
      // Remove like
      const { error } = await supabase
        .from('likes')
        .delete()
        .eq('user_id', user.id)
        .eq('post_id', postId)

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
    } else {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Like error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
