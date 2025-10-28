// Cloudflare R2 Storage Integration
// This module handles media uploads to Cloudflare R2

import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID || ''
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID || ''
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY || ''
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME || ''
const R2_PUBLIC_URL = process.env.NEXT_PUBLIC_R2_PUBLIC_URL || ''

// Create S3 client configured for R2
const r2Client = new S3Client({
  region: 'auto',
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
  },
})

export interface UploadOptions {
  file: File | Buffer
  fileName: string
  contentType: string
  folder?: string
}

export async function uploadToR2({ file, fileName, contentType, folder = 'media' }: UploadOptions): Promise<string> {
  try {
    const key = `${folder}/${Date.now()}-${fileName}`

    // Convert File to Buffer if needed
    let fileBuffer: Buffer
    if (file instanceof File) {
      const arrayBuffer = await file.arrayBuffer()
      fileBuffer = Buffer.from(arrayBuffer)
    } else {
      fileBuffer = file
    }

    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
      Body: fileBuffer,
      ContentType: contentType,
    })

    await r2Client.send(command)

    // Return the public URL
    return `${R2_PUBLIC_URL}/${key}`
  } catch (error) {
    console.error('Error uploading to R2:', error)
    throw new Error('Failed to upload file')
  }
}

export async function deleteFromR2(fileUrl: string): Promise<void> {
  try {
    // Extract the key from the URL
    const key = fileUrl.replace(`${R2_PUBLIC_URL}/`, '')

    const command = new DeleteObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
    })

    await r2Client.send(command)
  } catch (error) {
    console.error('Error deleting from R2:', error)
    throw new Error('Failed to delete file')
  }
}

export function generateThumbnailUrl(videoUrl: string): string {
  // In production, you would generate an actual thumbnail
  // For now, return a placeholder
  return videoUrl.replace(/\.(mp4|mov|avi)$/, '-thumb.jpg')
}
