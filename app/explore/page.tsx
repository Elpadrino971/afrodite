import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { formatCurrency } from '@/lib/utils'

export default async function ExplorePage() {
  const supabase = createClient()

  // Get all creators
  const { data: creators } = await supabase
    .from('creator_profiles')
    .select(`
      *,
      profile:profiles(*)
    `)
    .order('total_subscribers', { ascending: false })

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
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">Discover Creators</h1>
          <p className="text-muted-foreground mb-6">
            Find and support your favorite content creators
          </p>

          <div className="max-w-md">
            <Input
              type="search"
              placeholder="Search creators..."
              className="w-full"
            />
          </div>
        </div>

        {/* Featured Creators */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Featured Creators</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {creators?.slice(0, 4).map((creator: any) => (
              <Link key={creator.id} href={`/creator/${creator.username}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-3">
                      <Avatar className="w-16 h-16">
                        <AvatarImage src={creator.profile?.avatar_url || ''} />
                        <AvatarFallback>
                          {creator.display_name?.[0] || creator.username[0].toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className="text-lg">
                          {creator.display_name || creator.username}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">@{creator.username}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {creator.bio || 'No bio yet'}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold">
                        {formatCurrency(creator.subscription_price)}/mo
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {creator.total_subscribers} subscribers
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        {/* All Creators */}
        <section>
          <h2 className="text-2xl font-bold mb-6">All Creators</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {creators?.map((creator: any) => (
              <Link key={creator.id} href={`/creator/${creator.username}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="relative h-48 bg-gradient-to-r from-pink-500 to-purple-600">
                    {creator.banner_url && (
                      <img
                        src={creator.banner_url}
                        alt="Banner"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <CardHeader className="-mt-10 relative">
                    <Avatar className="w-20 h-20 border-4 border-white dark:border-gray-800 mb-3">
                      <AvatarImage src={creator.profile?.avatar_url || ''} />
                      <AvatarFallback className="text-2xl">
                        {creator.display_name?.[0] || creator.username[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <CardTitle className="flex items-center gap-2">
                      {creator.display_name || creator.username}
                      {creator.is_verified && (
                        <span className="bg-blue-500 text-white text-xs px-2 py-0.5 rounded">
                          ✓
                        </span>
                      )}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">@{creator.username}</p>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                      {creator.bio || 'No bio yet'}
                    </p>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-lg font-bold text-primary">
                        {formatCurrency(creator.subscription_price)}<span className="text-sm">/month</span>
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {creator.total_subscribers} subscribers
                      </span>
                    </div>
                    <Button className="w-full">View Profile</Button>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
