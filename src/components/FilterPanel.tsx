// FilterPanel.tsx - 左侧筛选面板（sticky）
import { useState } from 'react'
import { Search, X, ChevronDown, ChevronUp } from 'lucide-react'
import {
  SERVICE_CATEGORIES,
  REGIONS,
  PLATFORMS,
  COMPANY_SIZES,
  DATA_SOURCES,
} from '@/lib/constants'
import type { FilterParams } from '@/lib/supabase'
import { cn } from '@/lib/utils'

interface Props {
  filters: FilterParams
  onChange: (f: FilterParams) => void
}

function Section({
  title,
  defaultOpen = true,
  children,
}: {
  title: string
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b last:border-b-0">
      <button
        className="w-full flex items-center justify-between py-3 text-sm font-medium hover:text-primary transition-colors"
        onClick={() => setOpen((v) => !v)}
      >
        {title}
        {open ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
      </button>
      {open && <div className="pb-3">{children}</div>}
    </div>
  )
}

function MultiCheckbox({
  options,
  selected,
  onChange,
}: {
  options: { value: string; label: string; labelCN?: string }[]
  selected: string[]
  onChange: (v: string[]) => void
}) {
  const toggle = (val: string) => {
    if (selected.includes(val)) {
      onChange(selected.filter((s) => s !== val))
    } else {
      onChange([...selected, val])
    }
  }
  return (
    <div className="flex flex-col gap-1.5">
      {options.map((opt) => (
        <label
          key={opt.value}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <input
            type="checkbox"
            checked={selected.includes(opt.value)}
            onChange={() => toggle(opt.value)}
            className="w-3.5 h-3.5 accent-primary rounded"
          />
          <span className="text-sm group-hover:text-primary transition-colors">
            {opt.label}
            {opt.labelCN && (
              <span className="text-muted-foreground ml-1 text-xs">{opt.labelCN}</span>
            )}
          </span>
        </label>
      ))}
    </div>
  )
}

export default function FilterPanel({ filters, onChange }: Props) {
  const update = (patch: Partial<FilterParams>) => {
    onChange({ ...filters, ...patch, page: 1 })
  }

  const clearAll = () => {
    onChange({ page: 1, sort: filters.sort })
  }

  const hasFilters =
    !!filters.keyword ||
    !!filters.service_categories?.length ||
    !!filters.regions?.length ||
    !!filters.platforms?.length ||
    !!filters.company_size ||
    !!filters.data_quality ||
    !!filters.sources?.length

  return (
    <aside className="w-72 shrink-0 sticky top-[calc(3.5rem+1px)] self-start h-[calc(100vh-3.5rem-1px)] overflow-y-auto bg-card border-r">
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-sm">筛选条件</h2>
          {hasFilters && (
            <button
              onClick={clearAll}
              className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1 transition-colors"
            >
              <X className="w-3 h-3" />
              清空全部
            </button>
          )}
        </div>

        {/* 关键词搜索 */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={filters.keyword ?? ''}
            onChange={(e) => update({ keyword: e.target.value })}
            placeholder="公司名 / 描述..."
            className="w-full pl-9 pr-3 py-2 text-sm border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          {filters.keyword && (
            <button
              className="absolute right-2 top-1/2 -translate-y-1/2"
              onClick={() => update({ keyword: '' })}
            >
              <X className="w-3.5 h-3.5 text-muted-foreground hover:text-foreground" />
            </button>
          )}
        </div>

        {/* 营销品类 */}
        <Section title="采购品类">
          <MultiCheckbox
            options={SERVICE_CATEGORIES.map(c => ({
              value: c.value,
              label: c.label,
              labelCN: c.labelCN,
            }))}
            selected={filters.service_categories ?? []}
            onChange={(v) => update({ service_categories: v })}
          />
        </Section>

        {/* 区域 */}
        <Section title="区域">
          {(filters.regions?.length ?? 0) > 1 && (
            <p className="text-xs text-primary bg-primary/8 rounded-lg px-2 py-1 mb-2">
              显示同时覆盖所有选中区域的供应商
            </p>
          )}
          <div className="grid grid-cols-3 gap-1.5">
            {REGIONS.map((r) => {
              const selected = (filters.regions ?? []).includes(r.value)
              return (
                <button
                  key={r.value}
                  onClick={() => {
                    const cur = filters.regions ?? []
                    update({
                      regions: selected
                        ? cur.filter((v) => v !== r.value)
                        : [...cur, r.value],
                    })
                  }}
                  title={r.fullLabel}
                  className={cn(
                    'text-xs py-1.5 rounded border font-mono transition-colors',
                    selected
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background hover:bg-accent border-border'
                  )}
                  translate="no"
                >
                  {r.label}
                </button>
              )
            })}
          </div>
        </Section>

        {/* 服务平台 */}
        <Section title="服务平台" defaultOpen={false}>
          <div className="grid grid-cols-2 gap-1.5">
            {PLATFORMS.map((p) => {
              const selected = (filters.platforms ?? []).includes(p)
              return (
                <label key={p} className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => {
                      const cur = filters.platforms ?? []
                      update({
                        platforms: selected
                          ? cur.filter((v) => v !== p)
                          : [...cur, p],
                      })
                    }}
                    className="w-3.5 h-3.5 accent-primary"
                  />
                  <span className="text-xs">{p}</span>
                </label>
              )
            })}
          </div>
        </Section>

        {/* 公司规模 */}
        <Section title="公司规模" defaultOpen={false}>
          <div className="flex flex-col gap-1.5">
            {COMPANY_SIZES.map((s) => (
              <label key={s.value} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="company_size"
                  value={s.value}
                  checked={filters.company_size === s.value}
                  onChange={() =>
                    update({
                      company_size:
                        filters.company_size === s.value ? undefined : s.value,
                    })
                  }
                  className="accent-primary"
                />
                <span className="text-sm">{s.label}</span>
              </label>
            ))}
          </div>
        </Section>

        {/* 数据质量 */}
        <Section title="数据质量" defaultOpen={false}>
          <div className="flex flex-col gap-1.5">
            {[
              { value: 'all', label: '全部' },
              { value: 'tier1', label: '高质量（集合站收录）' },
              { value: 'verified', label: '平台认证供应商' },
            ].map((q) => (
              <label key={q.value} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="data_quality"
                  checked={(filters.data_quality ?? 'all') === q.value}
                  onChange={() =>
                    update({ data_quality: q.value as FilterParams['data_quality'] })
                  }
                  className="accent-primary"
                />
                <span className="text-sm">{q.label}</span>
              </label>
            ))}
          </div>
        </Section>

        {/* 成立年份 */}
        <Section title="成立时间" defaultOpen={false}>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={1990}
              max={2024}
              placeholder="起始"
              value={filters.founded_year_min ?? ''}
              onChange={(e) =>
                update({ founded_year_min: e.target.value ? Number(e.target.value) : undefined })
              }
              className="w-full px-2 py-1.5 text-sm border rounded bg-background focus:outline-none focus:ring-1 focus:ring-primary/30"
            />
            <span className="text-muted-foreground text-sm">—</span>
            <input
              type="number"
              min={1990}
              max={2025}
              placeholder="截止"
              value={filters.founded_year_max ?? ''}
              onChange={(e) =>
                update({ founded_year_max: e.target.value ? Number(e.target.value) : undefined })
              }
              className="w-full px-2 py-1.5 text-sm border rounded bg-background focus:outline-none focus:ring-1 focus:ring-primary/30"
            />
          </div>
        </Section>

        {/* 数据来源 */}
        <Section title="数据来源" defaultOpen={false}>
          <div className="grid grid-cols-2 gap-1.5">
            {DATA_SOURCES.map((src) => {
              const selected = (filters.sources ?? []).includes(src)
              return (
                <label key={src} className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => {
                      const cur = filters.sources ?? []
                      update({
                        sources: selected
                          ? cur.filter((v) => v !== src)
                          : [...cur, src],
                      })
                    }}
                    className="w-3.5 h-3.5 accent-primary"
                  />
                  <span className="text-xs">{src}</span>
                </label>
              )
            })}
          </div>
        </Section>
      </div>
    </aside>
  )
}
