// useSuppliers - 供应商列表查询 Hook
import { useQuery } from '@tanstack/react-query'
import { supabase, FilterParams, Supplier } from '@/lib/supabase'
import { PAGE_SIZE } from '@/lib/constants'

async function fetchSuppliers(filters: FilterParams) {
  const page = filters.page ?? 1
  const from = (page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  let query = supabase
    .from('suppliers')
    .select('*', { count: 'exact' })
    .eq('status', 'active')
    .range(from, to)

  // 关键词搜索（支持公司名模糊匹配 + 全文搜索）
  if (filters.keyword?.trim()) {
    const kw = filters.keyword.trim()
    // 用 ilike 做公司名模糊匹配，同时用全文搜索覆盖描述
    query = query.or(
      `company_name.ilike.%${kw}%,company_name_local.ilike.%${kw}%,description.ilike.%${kw}%`
    )
  }

  // 游戏类型（OR 关系）
  if (filters.game_types?.length) {
    query = query.overlaps('game_types', filters.game_types)
  }

  // 营销品类（OR 关系）- 同时搜索两个字段
  if (filters.service_categories?.length) {
    query = query.or(
      filters.service_categories.map(cat =>
        `service_categories.cs.{${cat}},procurement_categories.cs.{${cat}}`
      ).join(',')
    )
  }

  // 区域（OR 关系）
  if (filters.regions?.length) {
    query = query.in('region', filters.regions)
  }

  // 服务平台（OR 关系）
  if (filters.platforms?.length) {
    query = query.overlaps('platforms', filters.platforms)
  }

  // 公司规模
  if (filters.company_size) {
    query = query.eq('company_size', filters.company_size)
  }

  // 数据质量
  if (filters.data_quality === 'tier1') {
    query = query.eq('data_tier', 'tier1')
  } else if (filters.data_quality === 'verified') {
    query = query.eq('verified_badge', true)
  }

  // 成立年份范围
  if (filters.founded_year_min) {
    query = query.gte('founded_year', filters.founded_year_min)
  }
  if (filters.founded_year_max) {
    query = query.lte('founded_year', filters.founded_year_max)
  }

  // 数据来源
  if (filters.sources?.length) {
    query = query.in('source_engine', filters.sources)
  }

  // 排序
  switch (filters.sort) {
    case 'rating':
      query = query.order('rating_score', { ascending: false, nullsFirst: false })
      break
    case 'oldest':
      query = query.order('founded_year', { ascending: true, nullsFirst: false })
      break
    case 'size':
      // 公司规模排序（近似：500+ > 101-500 > 21-100 > 1-20）
      query = query.order('company_size', { ascending: false, nullsFirst: false })
      break
    case 'newest':
    default:
      query = query.order('crawled_at', { ascending: false })
      break
  }

  const { data, error, count } = await query

  // 打印错误帮助调试
  if (error) {
    console.error('suppliers query error:', error)
    return { suppliers: [], total: 0 }
  }

  return { suppliers: (data as Supplier[]) ?? [], total: count ?? 0 }
}

export function useSuppliers(filters: FilterParams) {
  return useQuery({
    queryKey: ['suppliers', filters],
    queryFn: () => fetchSuppliers(filters),
    placeholderData: (prev) => prev,
  })
}

// useSupplier - 单个供应商详情
async function fetchSupplier(id: string) {
  const { data, error } = await supabase
    .from('suppliers')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw error
  return data as Supplier
}

export function useSupplier(id: string) {
  return useQuery({
    queryKey: ['supplier', id],
    queryFn: () => fetchSupplier(id),
    enabled: !!id,
  })
}
