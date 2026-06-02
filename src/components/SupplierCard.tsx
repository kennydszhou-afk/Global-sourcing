// SupplierCard.tsx - 供应商卡片（列表页使用）
import { Link } from 'react-router-dom'
import { Star, Globe, CheckCircle2, Building2, Calendar } from 'lucide-react'
import type { Supplier } from '@/lib/supabase'
import { CATEGORY_COLORS } from '@/lib/constants'
import { cn } from '@/lib/utils'

interface Props {
  supplier: Supplier
  isFavorited?: boolean
  onFavorite?: (id: string) => void
}

const GAME_TYPE_COLORS: Record<string, string> = {
  'Mobile Game': 'bg-sky-50 text-sky-700',
  'PC Game': 'bg-slate-50 text-slate-700',
  'Console Game': 'bg-violet-50 text-violet-700',
}

export default function SupplierCard({ supplier, isFavorited, onFavorite }: Props) {
  const isTier1 = supplier.data_tier === 'tier1'

  return (
    <div className="relative bg-card border rounded-xl p-5 hover:shadow-md transition-shadow flex flex-col gap-3 group">
      {/* Tier1 徽章 */}
      {isTier1 && (
        <span className="absolute top-3 right-3 flex items-center gap-1 text-xs bg-amber-50 text-amber-700 border border-amber-200 rounded-full px-2 py-0.5 font-medium">
          <CheckCircle2 className="w-3 h-3" />
          集合站
        </span>
      )}

      {/* 公司名 + 收藏 */}
      <div className="flex items-start justify-between gap-2 pr-16">
        <div>
          <h3 className="font-semibold text-base leading-snug">
            <Link to={`/supplier/${supplier.id}`} className="hover:text-primary transition-colors">
              {supplier.company_name}
            </Link>
          </h3>
          {supplier.company_name_local && supplier.company_name_local !== supplier.company_name && (
            <p className="text-xs text-muted-foreground mt-0.5">{supplier.company_name_local}</p>
          )}
        </div>
        {onFavorite && (
          <button
            onClick={() => onFavorite(supplier.id)}
            className="shrink-0 p-1.5 rounded-full hover:bg-accent transition-colors"
            title={isFavorited ? '取消收藏' : '收藏'}
          >
            <Star
              className={cn('w-4 h-4', isFavorited ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground')}
            />
          </button>
        )}
      </div>

      {/* 位置 + 区域 */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
        <Globe className="w-3.5 h-3.5 shrink-0" />
        <span>{[supplier.city, supplier.country].filter(Boolean).join(', ') || '—'}</span>
        <div className="ml-auto flex gap-1 flex-wrap justify-end">
          {/* 有 regions 数组且多于一个时展示所有，否则只展示 region */}
          {(supplier as any).regions?.length > 1
            ? (supplier as any).regions.map((r: string) => (
                <span key={r} className={cn(
                  'text-xs font-mono px-1.5 py-0.5 rounded',
                  r === supplier.region
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'bg-muted text-muted-foreground'
                )} translate="no">{r}</span>
              ))
            : supplier.region && (
                <span className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded" translate="no">
                  {supplier.region}
                </span>
              )
          }
        </div>
      </div>

      {/* 营销品类 */}
      {supplier.service_categories?.length ? (
        <div className="flex flex-wrap gap-1.5">
          {supplier.service_categories.slice(0, 4).map((cat) => (
            <span
              key={cat}
              className={cn(
                'text-xs border rounded-full px-2 py-0.5 font-medium',
                CATEGORY_COLORS[cat] ?? 'bg-gray-50 text-gray-700 border-gray-200'
              )}
            >
              {cat}
            </span>
          ))}
          {supplier.service_categories.length > 4 && (
            <span className="text-xs text-muted-foreground">
              +{supplier.service_categories.length - 4}
            </span>
          )}
        </div>
      ) : null}

      {/* 游戏类型 */}
      {supplier.game_types?.length ? (
        <div className="flex gap-1.5">
          {supplier.game_types.map((gt) => (
            <span
              key={gt}
              className={cn(
                'text-xs rounded px-2 py-0.5',
                GAME_TYPE_COLORS[gt] ?? 'bg-muted text-muted-foreground'
              )}
            >
              {gt}
            </span>
          ))}
        </div>
      ) : null}

      {/* 评分 / 规模 / 成立 */}
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        {supplier.rating_score != null && (
          <span className="flex items-center gap-1">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {supplier.rating_score.toFixed(1)}
            {supplier.review_count != null && (
              <span className="text-muted-foreground/60">({supplier.review_count})</span>
            )}
          </span>
        )}
        {supplier.company_size && (
          <span className="flex items-center gap-1">
            <Building2 className="w-3 h-3" />
            {supplier.company_size}
          </span>
        )}
        {supplier.founded_year && (
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {supplier.founded_year}
          </span>
        )}
      </div>

      {/* 简介 */}
      {supplier.description && (
        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
          {supplier.description}
        </p>
      )}

      {/* 查看详情 */}
      <Link
        to={`/supplier/${supplier.id}`}
        className="mt-auto inline-flex items-center text-sm text-primary font-medium hover:underline"
      >
        查看详情 →
      </Link>
    </div>
  )
}
