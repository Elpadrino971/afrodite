import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

interface CreatorPageProps {
  params: {
    username: string
  }
}

export default async function CreatorProfilePage({ params }: CreatorPageProps) {
  const supabase = createClient()

  // Get creator profile
  const { data: creator } = await supabase
    .from('creator_profiles')
    .select(`
      *,
      profile:profiles(*)
    `)
    .eq('username', params.username)
    .single()

  if (!creator) {
    notFound()
  }

  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Check if current user is subscribed
  let isSubscribed = false
  let subscription = null

  if (user) {
    const { data: sub } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('fan_id', user.id)
      .eq('creator_id', creator.id)
      .eq('status', 'active')
      .single()

    if (sub) {
      isSubscribed = true
      subscription = sub
    }
  }

  // Get creator's posts
  const { data: posts } = await supabase
    .from('posts')
    .select(`
      *,
      media(*)
    `)
    .eq('creator_id', creator.id)
    .order('created_at', { ascending: false })

  // Filter posts based on subscription status
  const visiblePosts = posts?.filter(post => {
    if (!post.is_locked) return true
    if (isSubscribed) return true
    return false
  })

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Navigation */}
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
            Afrodite
          </Link>
          <div className="flex gap-4">
            {user ? (
              <Link href="/dashboard">
                <Button variant="ghost">Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link href="/auth/login">
                  <Button variant="ghost">Sign In</Button>
                </Link>
                <Link href="/auth/register">
                  <Button>Sign Up</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Banner */}
      <div className="relative h-64 bg-gradient-to-r from-pink-500 to-purple-600">
        {creator.banner_url && (
          <Image
            src={creator.banner_url}
            alt="Banner"
            fill
            className="object-cover"
          />
        )}
      </div>

      {/* Profile Header */}
      <div className="container mx-auto px-4 -mt-20 relative z-10">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <div className="flex flex-col md:flex-row items-start md:items-end gap-6">
            <Avatar className="w-32 h-32 border-4 border-white dark:border-gray-800">
              <AvatarImage src={creator.profile?.avatar_url || ''} />
              <AvatarFallback className="text-3xl">
                {creator.display_name?.[0] || creator.username[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold">
                  {creator.display_name || creator.username}
                </h1>
                {creator.is_verified && (
                  <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded">
                    ✓ Verified
                  </span>
                )}
              </div>
              <p className="text-muted-foreground mb-1">@{creator.username}</p>
              <p className="text-sm mb-4">{creator.bio}</p>

              <div className="flex gap-6 text-sm">
                <div>
                  <span className="font-bold">{creator.total_subscribers}</span>
                  <span className="text-muted-foreground ml-1">Subscribers</span>
                </div>
                <div>
                  <span className="font-bold">{posts?.length || 0}</span>
                  <span className="text-muted-foreground ml-1">Posts</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {isSubscribed ? (
                <>
                  <Button disabled className="bg-green-600">
                    ✓ Subscribed
                  </Button>
                  <Button variant="outline" asChild>
                    <Link href={`/messages/${creator.user_id}`}>
                      Send Message
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  {user ? (
                    <Link href={`/subscribe/${creator.username}`}>
                      <Button size="lg" className="w-full">
                        Subscribe for {formatCurrency(creator.subscription_price)}/month
                      </Button>
                    </Link>
                  ) : (
                    <Link href="/auth/register">
                      <Button size="lg" className="w-full">
                        Subscribe for {formatCurrency(creator.subscription_price)}/month
                      </Button>
                    </Link>
                  )}
                  <Button variant="outline">
                    Send Tip
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Content Tabs */}
        <div className="mt-8">
          <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
            <div className="flex gap-8">
              <button className="pb-4 border-b-2 border-primary font-semibold">
                Posts
              </button>
              <button className="pb-4 text-muted-foreground hover:text-foreground">
                About
              </button>
            </div>
          </div>

          {/* Posts Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visiblePosts && visiblePosts.length > 0 ? (
              visiblePosts.map((post: any) => (
                <Card key={post.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative aspect-square bg-gray-200 dark:bg-gray-700">
                    {post.media && post.media[0] && (
                      <>
                        {post.media[0].media_type === 'image' ? (
                          <Image
                            src={post.media[0].url}
                            alt={post.title || 'Post'}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="text-white text-6xl">▶</div>
                          </div>
                        )}
                      </>
                    )}
                    {post.is_locked && !isSubscribed && (
                      <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                        <div className="text-center text-white">
                          <div className="text-4xl mb-2">🔒</div>
                          <p className="text-sm">Subscribe to unlock</p>
                        </div>
                      </div>
                    )}
                  </div>
                  <CardHeader>
                    <CardTitle className="text-lg">{post.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {post.description}
                    </p>
                    <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
                      <span>{post.likes_count} likes</span>
                      <span>{post.comments_count} comments</span>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-muted-foreground">No posts yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
