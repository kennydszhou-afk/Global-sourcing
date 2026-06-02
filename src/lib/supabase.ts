// Supabase 客户端实例
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,          // session 持久化到 localStorage
    autoRefreshToken: true,        // 自动刷新 token
    detectSessionInUrl: true,      // 从 URL 检测 session（邮件登录跳转）
    storageKey: 'gamesource-auth', // 固定 storage key，避免冲突
  },
})

// ── 类型定义 ─────────────────────────────────────────────────
export interface Supplier {
  id: string
  company_name: string
  company_name_local?: string
  country?: string
  city?: string
  region?: string
  game_types?: string[]
  service_categories?: string[]
  platforms?: string[]
  company_size?: string
  founded_year?: number
  website?: string
  description?: string
  description_local?: string
  notable_clients?: string[]
  rating_score?: number
  review_count?: number
  verified_badge?: boolean
  listed_platform?: string
  awards?: string[]
  data_tier?: 'tier1' | 'tier2'
  source_engine?: string
  source_url?: string
  search_keyword?: string
  language_searched?: string
  crawled_at?: string
  status?: string
  created_at?: string
}

export interface FilterParams {
  keyword?: string
  game_types?: string[]
  service_categories?: string[]
  regions?: string[]
  platforms?: string[]
  company_size?: string
  data_quality?: 'all' | 'tier1' | 'verified'
  founded_year_min?: number
  founded_year_max?: number
  sources?: string[]
  page?: number
  sort?: 'newest' | 'rating' | 'size' | 'oldest'
}

export interface FavoriteTag {
  id: string
  supplier_id: string
  tag: string
  note?: string
  created_at: string
  supplier?: Supplier
}

export interface CrawlLog {
  run_id: string
  run_type: string
  engine_type: string
  region_code: string
  source_site: string
  start_time: string
  end_time?: string
  total_new: number
  total_updated: number
  total_failed: number
  error_messages?: string[]
}
