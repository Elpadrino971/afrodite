'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'

interface LikeButtonProps {
  postId: string
  initialLikes: number
  isLiked: boolean
}

export function LikeButton({ postId, initialLikes, isLiked: initialIsLiked }: LikeButtonProps) {
  const [likes, setLikes] = useState(initialLikes)
  const [isLiked, setIsLiked] = useState(initialIsLiked)
  const [isPending, startTransition] = useTransition()

  const handleLike = async () => {
    // Optimistic update
    const newIsLiked = !isLiked
    const newLikes = newIsLiked ? likes + 1 : likes - 1

    setIsLiked(newIsLiked)
    setLikes(newLikes)

    try {
      const response = await fetch('/api/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId, action: newIsLiked ? 'like' : 'unlike' }),
      })

      if (!response.ok) {
        // Revert on error
        setIsLiked(!newIsLiked)
        setLikes(likes)
      }
    } catch (error) {
      // Revert on error
      setIsLiked(!newIsLiked)
      setLikes(likes)
    }
  }

  return (
    <button
      onClick={handleLike}
      disabled={isPending}
      className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
    >
      <span className={`text-xl ${isLiked ? 'text-red-500' : ''}`}>
        {isLiked ? '❤️' : '🤍'}
      </span>
      <span className="font-semibold">{likes}</span>
    </button>
  )
}
