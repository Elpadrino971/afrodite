import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

export default async function MessagesPage() {
  const supabase = createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Get conversations (distinct users the current user has messaged with)
  const { data: sentMessages } = await supabase
    .from('messages')
    .select(`
      receiver_id,
      receiver:profiles!messages_receiver_id_fkey(*)
    `)
    .eq('sender_id', user.id)
    .order('created_at', { ascending: false })

  const { data: receivedMessages } = await supabase
    .from('messages')
    .select(`
      sender_id,
      sender:profiles!messages_sender_id_fkey(*)
    `)
    .eq('receiver_id', user.id)
    .order('created_at', { ascending: false })

  // Combine and deduplicate conversations
  const conversations = new Map()

  sentMessages?.forEach((msg: any) => {
    if (msg.receiver_id && !conversations.has(msg.receiver_id)) {
      conversations.set(msg.receiver_id, msg.receiver)
    }
  })

  receivedMessages?.forEach((msg: any) => {
    if (msg.sender_id && !conversations.has(msg.sender_id)) {
      conversations.set(msg.sender_id, msg.sender)
    }
  })

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
            Afrodite
          </Link>
          <div className="flex gap-4">
            <Link href="/dashboard">
              <Button variant="ghost">Dashboard</Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Messages</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Conversations List */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Conversations</CardTitle>
            </CardHeader>
            <CardContent>
              {conversations.size > 0 ? (
                <div className="space-y-2">
                  {Array.from(conversations.entries()).map(([userId, profile]: [string, any]) => (
                    <Link key={userId} href={`/messages/${userId}`}>
                      <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer">
                        <Avatar>
                          <AvatarImage src={profile?.avatar_url || ''} />
                          <AvatarFallback>
                            {profile?.full_name?.[0] || profile?.email?.[0].toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <p className="font-semibold">{profile?.full_name || 'User'}</p>
                          <p className="text-sm text-muted-foreground">{profile?.email}</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No conversations yet</p>
                  <p className="text-sm mt-2">Start chatting with creators!</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Message Area */}
          <Card className="lg:col-span-2">
            <CardContent className="flex items-center justify-center h-96">
              <div className="text-center text-muted-foreground">
                <div className="text-6xl mb-4">💬</div>
                <p>Select a conversation to start messaging</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
