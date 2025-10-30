'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useDropzone } from 'react-dropzone'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function CreatePostPage() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [isLocked, setIsLocked] = useState(true)
  const [price, setPrice] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles(prev => [...prev, ...acceptedFiles])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif'],
      'video/*': ['.mp4', '.mov', '.avi'],
    },
    maxSize: 100 * 1024 * 1024, // 100MB
  })

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setUploading(true)
    setError(null)

    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // Get creator profile
      const { data: creator } = await supabase
        .from('creator_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single()

      if (!creator) throw new Error('Creator profile not found')

      // Create post
      const { data: post, error: postError } = await supabase
        .from('posts')
        .insert({
          creator_id: creator.id,
          title,
          description,
          content_type: files.some(f => f.type.startsWith('video')) ? 'video' : 'image',
          is_locked: isLocked,
          price: price ? parseFloat(price) : null,
        })
        .select()
        .single()

      if (postError) throw postError

      // Upload files
      for (const file of files) {
        // In production, upload to R2 via API route
        const formData = new FormData()
        formData.append('file', file)
        formData.append('postId', post.id)

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        })

        if (!response.ok) {
          throw new Error('Upload failed')
        }
      }

      // Redirect to creator dashboard
      router.push('/creator/dashboard')
    } catch (err: any) {
      setError(err.message)
      setUploading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4">
      <div className="container mx-auto max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl">Create New Post</CardTitle>
            <CardDescription>Share content with your subscribers</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="title">Title (optional)</Label>
                <Input
                  id="title"
                  type="text"
                  placeholder="Give your post a title..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <textarea
                  id="description"
                  className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Describe your content..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                />
              </div>

              {/* Media Upload */}
              <div className="space-y-2">
                <Label>Media</Label>
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                    isDragActive
                      ? 'border-primary bg-primary/10'
                      : 'border-gray-300 dark:border-gray-700 hover:border-primary'
                  }`}
                >
                  <input {...getInputProps()} />
                  <div className="text-4xl mb-4">📁</div>
                  {isDragActive ? (
                    <p>Drop files here...</p>
                  ) : (
                    <div>
                      <p className="font-semibold mb-2">
                        Drag and drop files here, or click to select
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Images (PNG, JPG, GIF) or Videos (MP4, MOV) - Max 100MB
                      </p>
                    </div>
                  )}
                </div>

                {files.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {files.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-gray-100 dark:bg-gray-800 rounded-md"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">
                            {file.type.startsWith('video') ? '🎥' : '🖼️'}
                          </span>
                          <div>
                            <p className="font-semibold text-sm">{file.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {(file.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile(index)}
                        >
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Post Settings */}
              <div className="space-y-4 border-t pt-6">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="locked"
                    checked={isLocked}
                    onChange={(e) => setIsLocked(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <label htmlFor="locked" className="text-sm font-medium">
                    Subscribers only (locked content)
                  </label>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="price">
                    Additional Price (optional - for PPV content)
                  </Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Set a price for fans to unlock this specific content (on top of subscription)
                  </p>
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-900 rounded-md p-4">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  <strong>Content Guidelines:</strong> Ensure your content complies with platform
                  guidelines. Prohibited content will be removed and may result in account
                  suspension.
                </p>
              </div>

              <div className="flex gap-4">
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={uploading || files.length === 0}
                >
                  {uploading ? 'Creating Post...' : 'Publish Post'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
