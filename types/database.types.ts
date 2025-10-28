export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          role: 'fan' | 'creator' | 'admin'
          age_verified: boolean
          age_verified_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'fan' | 'creator' | 'admin'
          age_verified?: boolean
          age_verified_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'fan' | 'creator' | 'admin'
          age_verified?: boolean
          age_verified_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      creator_profiles: {
        Row: {
          id: string
          user_id: string
          username: string
          display_name: string | null
          bio: string | null
          banner_url: string | null
          subscription_price: number
          is_verified: boolean
          kyc_verified: boolean
          kyc_verified_at: string | null
          total_subscribers: number
          total_earnings: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          username: string
          display_name?: string | null
          bio?: string | null
          banner_url?: string | null
          subscription_price?: number
          is_verified?: boolean
          kyc_verified?: boolean
          kyc_verified_at?: string | null
          total_subscribers?: number
          total_earnings?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          username?: string
          display_name?: string | null
          bio?: string | null
          banner_url?: string | null
          subscription_price?: number
          is_verified?: boolean
          kyc_verified?: boolean
          kyc_verified_at?: string | null
          total_subscribers?: number
          total_earnings?: number
          created_at?: string
          updated_at?: string
        }
      }
      subscriptions: {
        Row: {
          id: string
          fan_id: string
          creator_id: string
          status: 'active' | 'cancelled' | 'expired'
          started_at: string
          expires_at: string | null
          cancelled_at: string | null
          amount: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          fan_id: string
          creator_id: string
          status?: 'active' | 'cancelled' | 'expired'
          started_at?: string
          expires_at?: string | null
          cancelled_at?: string | null
          amount: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          fan_id?: string
          creator_id?: string
          status?: 'active' | 'cancelled' | 'expired'
          started_at?: string
          expires_at?: string | null
          cancelled_at?: string | null
          amount?: number
          created_at?: string
          updated_at?: string
        }
      }
      posts: {
        Row: {
          id: string
          creator_id: string
          title: string | null
          description: string | null
          content_type: 'image' | 'video' | 'text'
          is_locked: boolean
          price: number | null
          likes_count: number
          comments_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          creator_id: string
          title?: string | null
          description?: string | null
          content_type: 'image' | 'video' | 'text'
          is_locked?: boolean
          price?: number | null
          likes_count?: number
          comments_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          creator_id?: string
          title?: string | null
          description?: string | null
          content_type?: 'image' | 'video' | 'text'
          is_locked?: boolean
          price?: number | null
          likes_count?: number
          comments_count?: number
          created_at?: string
          updated_at?: string
        }
      }
      media: {
        Row: {
          id: string
          post_id: string
          url: string
          thumbnail_url: string | null
          media_type: 'image' | 'video'
          size: number
          duration: number | null
          created_at: string
        }
        Insert: {
          id?: string
          post_id: string
          url: string
          thumbnail_url?: string | null
          media_type: 'image' | 'video'
          size: number
          duration?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          post_id?: string
          url?: string
          thumbnail_url?: string | null
          media_type?: 'image' | 'video'
          size?: number
          duration?: number | null
          created_at?: string
        }
      }
      transactions: {
        Row: {
          id: string
          user_id: string
          creator_id: string | null
          type: 'subscription' | 'tip' | 'content_purchase' | 'payout'
          amount: number
          platform_fee: number
          status: 'pending' | 'completed' | 'failed' | 'refunded'
          gateway: 'ccbill' | 'segpay' | 'test'
          gateway_transaction_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          creator_id?: string | null
          type: 'subscription' | 'tip' | 'content_purchase' | 'payout'
          amount: number
          platform_fee: number
          status?: 'pending' | 'completed' | 'failed' | 'refunded'
          gateway?: 'ccbill' | 'segpay' | 'test'
          gateway_transaction_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          creator_id?: string | null
          type?: 'subscription' | 'tip' | 'content_purchase' | 'payout'
          amount?: number
          platform_fee?: number
          status?: 'pending' | 'completed' | 'failed' | 'refunded'
          gateway?: 'ccbill' | 'segpay' | 'test'
          gateway_transaction_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      reports: {
        Row: {
          id: string
          reporter_id: string
          reported_user_id: string | null
          reported_post_id: string | null
          reason: string
          description: string | null
          status: 'pending' | 'reviewed' | 'resolved' | 'dismissed'
          reviewed_by: string | null
          reviewed_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          reporter_id: string
          reported_user_id?: string | null
          reported_post_id?: string | null
          reason: string
          description?: string | null
          status?: 'pending' | 'reviewed' | 'resolved' | 'dismissed'
          reviewed_by?: string | null
          reviewed_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          reporter_id?: string
          reported_user_id?: string | null
          reported_post_id?: string | null
          reason?: string
          description?: string | null
          status?: 'pending' | 'reviewed' | 'resolved' | 'dismissed'
          reviewed_by?: string | null
          reviewed_at?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
