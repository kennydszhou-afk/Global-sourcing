// HomePage.tsx - 主筛选页
import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Loader2, CheckCircle2 } from 'lucide-react'
import FilterPanel from '@/components/FilterPanel'
import SupplierCard from '@/components/SupplierCard'
import { useSuppliers } from '@/hooks/useSuppliers'
import { useAuth } from '@/hooks/useAuth'
import { useFavorites, useToggleFavorite } from '@/hooks/useFavorites'
import type { FilterParams } from '@/lib/supabase'
import { GAME_TYPES, SORT_OPTIONS, PAGE_SIZE } from '@/lib/constants'
import { cn } from '@/lib/utils'

// URL ↔ FilterParams 双向同步
function filtersToSearch(f: FilterParams): URLSearchParams {
  const p = new URLSearchParams()
  if (f.keyword) p.set('q', f.keyword)
  if (f.game_types?.length) p.set('gt', f.game_types.join(','))
  if (f.service_categories?.length) p.set('sc', f.service_categories.join(','))
  if (f.regions?.length) p.set('r', f.regions.join(','))
  if (f.platforms?.length) p.set('pl', f.platforms.join(','))
  if (f.company_size) p.set('cs', f.company_size)
  if (f.data_quality) p.set('dq', f.data_quality)
  if (f.founded_year_min) p.set('ymin', String(f.founded_year_min))
  if (f.founded_year_max) p.set('ymax', String(f.founded_year_max))
  if (f.sources?.length) p.set('src', f.sources.join(','))
  if (f.sort && f.sort !== 'newest') p.set('sort', f.sort)
  if (f.page && f.page > 1) p.set('page', String(f.page))
  return p
}

function searchToFilters(p: URLSearchParams): FilterParams {
  return {
    keyword: p.get('q') ?? undefined,
    game_types: p.get('gt') ? p.get('gt')!.split(',') : undefined,
    service_categories: p.get('sc') ? p.get('sc')!.split(',') : undefined,
    regions: p.get('r') ? p.get('r')!.split(',') : undefined,
    platforms: p.get('pl') ? p.get('pl')!.split(',') : undefined,
    company_size: p.get('cs') ?? undefined,
    data_quality: (p.get('dq') as FilterParams['data_quality']) ?? undefined,
    founded_year_min: p.get('ymin') ? Number(p.get('ymin')) : undefined,
    founded_year_max: p.get('ymax') ? Number(p.get('ymax')) : undefined,
    sources: p.get('src') ? p.get('src')!.split(',') : undefined,
    sort: (p.get('sort') as FilterParams['sort']) ?? 'newest',
    page: p.get('page') ? Number(p.get('page')) : 1,
  }
}

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [filters, setFilters] = useState<FilterParams>(() =>
    searchToFilters(searchParams)
  )

  // 防抖：关键词变化 300ms 后触发
  const [debouncedFilters, setDebouncedFilters] = useState(filters)
  useEffect(() => {
    const t = setTimeout(() => setDebouncedFilters(filters), 300)
    return () => clearTimeout(t)
  }, [filters])

  // URL 同步
  useEffect(() => {
    setSearchParams(filtersToSearch(filters), { replace: true })
  }, [filters])

  const { data, isLoading, isFetching } = useSuppliers(debouncedFilters)
  const suppliers = data?.suppliers ?? []
  const total = data?.total ?? 0
  const totalPages = Math.ceil(total / PAGE_SIZE)

  const { user } = useAuth()
  const { data: favorites } = useFavorites(user?.id)
  const favoriteIds = new Set(favorites?.map((f) => f.supplier_id))
  const { add, remove } = useToggleFavorite(user?.id)

  const handleFavorite = useCallback(
    (supplierId: string) => {
      if (!user) return
      if (favoriteIds.has(supplierId)) {
        remove.mutate(supplierId)
      } else {
        add.mutate({ supplierId })
      }
    },
    [user, favoriteIds, add, remove]
  )

  const handleFilterChange = (f: FilterParams) => {
    setFilters(f)
  }

  // 游戏类型 Tab 过滤
  const activeGameType = filters.game_types?.[0] ?? ''
  const setGameType = (gt: string) => {
    setFilters((f) => ({
      ...f,
      game_types: gt ? [gt] : undefined,
      page: 1,
    }))
  }

  // 验证供应商数量
  const verifiedCount = suppliers.filter((s) => s.verified_badge).length

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)]">
      {/* 左侧筛选面板 */}
      <FilterPanel filters={filters} onChange={handleFilterChange} />

      {/* 右侧结果区 */}
      <div className="flex-1 overflow-auto">
        {/* 游戏类型 Tab */}
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b px-6 py-0">
          <div className="flex items-center gap-0 -mb-px">
            <button
              onClick={() => setGameType('')}
              className={cn(
                'px-4 py-3 text-sm font-medium border-b-2 transition-colors',
                !activeGameType
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              全部
            </button>
            {GAME_TYPES.map((gt) => (
              <button
                key={gt.value}
                onClick={() => setGameType(gt.value)}
                className={cn(
                  'px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-1.5',
                  activeGameType === gt.value
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                )}
              >
                {gt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="px-6 py-4">
          {/* 统计 + 排序 */}
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <p className="text-sm text-muted-foreground">
                共找到{' '}
                <span className="font-semibold text-foreground">{total.toLocaleString()}</span>{' '}
                家供应商
                {isFetching && !isLoading && (
                  <Loader2 className="inline w-3 h-3 ml-2 animate-spin text-muted-foreground" />
                )}
              </p>
              {verifiedCount > 0 && (
                <span className="flex items-center gap-1 text-xs text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3 h-3" />
                  {verifiedCount} 家平台认证
                </span>
              )}
            </div>
            <select
              value={filters.sort ?? 'newest'}
              onChange={(e) =>
                setFilters((f) => ({ ...f, sort: e.target.value as FilterParams['sort'], page: 1 }))
              }
              className="text-sm border rounded-lg px-3 py-1.5 bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              {SORT_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {/* 结果列表 */}
          {isLoading ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : suppliers.length === 0 ? (
            <div className="text-center py-24 text-muted-foreground">
              <p className="text-lg font-medium mb-2">暂无匹配结果</p>
              <p className="text-sm">请尝试调整筛选条件</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {suppliers.map((s) => (
                <SupplierCard
                  key={s.id}
                  supplier={s}
                  isFavorited={favoriteIds.has(s.id)}
                  onFavorite={user ? handleFavorite : undefined}
                />
              ))}
            </div>
          )}

          {/* 分页 */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <button
                disabled={!filters.page || filters.page <= 1}
                onClick={() => setFilters((f) => ({ ...f, page: (f.page ?? 1) - 1 }))}
                className="px-3 py-1.5 text-sm border rounded-lg disabled:opacity-40 hover:bg-accent transition-colors"
              >
                上一页
              </button>
              <span className="text-sm text-muted-foreground px-2">
                第 {filters.page ?? 1} / {totalPages} 页
              </span>
              <button
                disabled={(filters.page ?? 1) >= totalPages}
                onClick={() => setFilters((f) => ({ ...f, page: (f.page ?? 1) + 1 }))}
                className="px-3 py-1.5 text-sm border rounded-lg disabled:opacity-40 hover:bg-accent transition-colors"
              >
                下一页
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
