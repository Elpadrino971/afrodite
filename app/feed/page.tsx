import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { LikeButton } from '@/components/like-button'
import { CommentSection } from '@/components/comment-section'
import { ReportButton } from '@/components/report-button'

export const dynamic = 'force-dynamic'

export default async function FeedPage() {
  const supabase = createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Get user's subscriptions
  const { data: subscriptions } = await supabase
    .from('subscriptions')
    .select('creator_id')
    .eq('fan_id', user.id)
    .eq('status', 'active')

  const subscribedCreatorIds = subscriptions?.map(sub => sub.creator_id) || []

  // Get posts from subscribed creators
  const { data: posts } = await supabase
    .from('posts')
    .select(`
      *,
      creator:creator_profiles(*),
      media(*),
      likes(user_id)
    `)
    .in('creator_id', subscribedCreatorIds.length > 0 ? subscribedCreatorIds : ['00000000-0000-0000-0000-000000000000'])
    .order('created_at', { ascending: false })
    .limit(20)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
            Afrodite
          </Link>
          <div className="flex gap-4 items-center">
            <Link href="/feed">
              <Button variant="ghost">Feed</Button>
            </Link>
            <Link href="/explore">
              <Button variant="ghost">Explore</Button>
            </Link>
            <Link href="/messages">
              <Button variant="ghost">Messages</Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="ghost">Dashboard</Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <h1 className="text-3xl font-bold mb-8">Your Feed</h1>

        {posts && posts.length > 0 ? (
          <div className="space-y-6">
            {posts.map((post: any) => (
              <Card key={post.id}>
                {/* Post Header */}
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <Link href={`/creator/${post.creator.username}`} className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={post.creator.profile?.avatar_url || ''} />
                        <AvatarFallback>
                          {post.creator.display_name?.[0] || post.creator.username[0].toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold">{post.creator.display_name || post.creator.username}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(post.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </Link>
                    <ReportButton reportedPostId={post.id} variant="ghost" />
                  </div>

                  {/* Post Content */}
                  {post.title && <h3 className="text-xl font-semibold mb-2">{post.title}</h3>}
                  {post.description && <p className="text-muted-foreground mb-4">{post.description}</p>}

                  {/* Media */}
                  {post.media && post.media.length > 0 && (
                    <div className="grid grid-cols-1 gap-2 mb-4">
                      {post.media.map((media: any) => (
                        <div key={media.id} className="relative aspect-video rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-800">
                          {media.media_type === 'image' ? (
                            <Image
                              src={media.url}
                              alt={post.title || 'Post media'}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <video
                              src={media.url}
                              controls
                              className="w-full h-full"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-6 py-2 border-t">
                    <LikeButton
                      postId={post.id}
                      initialLikes={post.likes_count}
                      isLiked={post.likes?.some((like: any) => like.user_id === user.id)}
                    />
                    <button className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
                      <span>💬</span>
                      <span>{post.comments_count}</span>
                    </button>
                    <button className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
                      <span>🔖</span>
                      <span>Save</span>
                    </button>
                  </div>

                  {/* Comments Section */}
                  <CommentSection postId={post.id} />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <div className="text-6xl mb-4">📭</div>
              <h3 className="text-xl font-semibold mb-2">Your feed is empty</h3>
              <p className="text-muted-foreground mb-6">
                Subscribe to creators to see their content in your feed
              </p>
              <Link href="/explore">
                <Button size="lg">Explore Creators</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
