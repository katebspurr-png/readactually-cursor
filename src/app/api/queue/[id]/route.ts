import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient()
  const { id } = await params
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { status } = await request.json()

  // Update queue item
  const { error: queueError } = await supabase
    .from('queue')
    .update({ status })
    .eq('id', id)
    .eq('user_id', user.id)

  if (queueError) {
    return NextResponse.json({ error: 'Failed to update queue' }, { status: 500 })
  }

  // If marking as read, also update the item
  if (status === 'read') {
    const { data: queueItem } = await supabase
      .from('queue')
      .select('item_id')
      .eq('id', id)
      .single()

    if (queueItem) {
      await supabase
        .from('items')
        .update({ status: 'read', read_at: new Date().toISOString() })
        .eq('id', queueItem.item_id)
    }
  }

  return NextResponse.json({ success: true })
}
