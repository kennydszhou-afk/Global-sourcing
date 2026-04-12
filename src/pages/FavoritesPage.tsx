// FavoritesPage.tsx - 用户收藏列表页
import { useState } from 'react'
import { Star, Download, Trash2, Edit2 } from 'lucide-react'
import { useFavorites, useToggleFavorite } from '@/hooks/useFavorites'
import { useAuth } from '@/hooks/useAuth'
import { FAVORITE_TAGS } from '@/lib/constants'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

function exportToCSV(data: any[]) {
  const headers = ['公司名', '英文名', '国家', '区域', '营销品类', '网站', '标签', '备注', '收藏时间']
  const rows = data.map((fav) => {
    const s = fav.supplier
    return [
      s?.company_name_local ?? '',
      s?.company_name ?? '',
      s?.country ?? '',
      s?.region ?? '',
      (s?.service_categories ?? []).join('|'),
      s?.website ?? '',
      fav.tag ?? '',
      (fav.note ?? '').replace(/,/g, '，'),
      fav.created_at?.slice(0, 10) ?? '',
    ]
  })
  const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(',')).join('\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `game_supplier_favorites_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
}

export default function FavoritesPage() {
  const { user } = useAuth()
  const { data: favorites, isLoading } = useFavorites(user?.id)
  const { remove, updateTag } = useToggleFavorite(user?.id)
  const [activeTag, setActiveTag] = useState<string>('全部')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editNote, setEditNote] = useState('')
  const [editTagVal, setEditTagVal] = useState('')

  if (isLoading) {
    return <div className="flex items-center justify-center h-[60vh] text-muted-foreground">加载中…</div>
  }

  const tags = ['全部', ...FAVORITE_TAGS.map((t) => t.value)]
  const filtered =
    activeTag === '全部'
      ? (favorites ?? [])
      : (favorites ?? []).filter((f) => f.tag === activeTag)

  const startEdit = (fav: any) => {
    setEditingId(fav.id)
    setEditNote(fav.note ?? '')
    setEditTagVal(fav.tag ?? '')
  }

  const saveEdit = (id: string) => {
    updateTag.mutate({ favoriteId: id, tag: editTagVal, note: editNote })
    setEditingId(null)
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
          我的收藏
          <span className="text-sm font-normal text-muted-foreground">
            共 {favorites?.length ?? 0} 家
          </span>
        </h1>
        <button
          onClick={() => exportToCSV(favorites ?? [])}
          className="flex items-center gap-1.5 text-sm border rounded-lg px-3 py-2 hover:bg-accent transition-colors"
        >
          <Download className="w-4 h-4" />
          导出 CSV
        </button>
      </div>

      {/* 标签 Tab */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {tags.map((tag) => {
          const tagInfo = FAVORITE_TAGS.find((t) => t.value === tag)
          return (
            <button
              key={tag}
              onClick={() => setActiveTag(tag)}
              className={cn(
                'px-3 py-1.5 text-sm rounded-full border transition-colors',
                activeTag === tag
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'hover:bg-accent border-border'
              )}
            >
              {tag}
              <span className="ml-1.5 text-xs opacity-70">
                {tag === '全部'
                  ? favorites?.length ?? 0
                  : favorites?.filter((f) => f.tag === tag).length ?? 0}
              </span>
            </button>
          )
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Star className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p>该标签下暂无收藏</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((fav) => {
            const s = fav.supplier
            if (!s) return null
            const tagInfo = FAVORITE_TAGS.find((t) => t.value === fav.tag)
            const isEditing = editingId === fav.id
            return (
              <div key={fav.id} className="bg-card border rounded-xl p-4 flex gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2 flex-wrap">
                    <Link
                      to={`/supplier/${s.id}`}
                      className="font-medium hover:text-primary transition-colors"
                    >
                      {s.company_name}
                    </Link>
                    {fav.tag && (
                      <span className={cn('text-xs rounded-full px-2 py-0.5', tagInfo?.color ?? 'bg-muted text-muted-foreground')}>
                        {fav.tag}
                      </span>
                    )}
                    {s.region && (
                      <span className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">
                        {s.region}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {[s.country, ...(s.service_categories?.slice(0, 3) ?? [])].filter(Boolean).join(' · ')}
                  </p>

                  {isEditing ? (
                    <div className="mt-2 flex flex-col gap-2">
                      <select
                        value={editTagVal}
                        onChange={(e) => setEditTagVal(e.target.value)}
                        className="text-sm border rounded-lg px-2 py-1.5 bg-background w-40"
                      >
                        <option value="">无标签</option>
                        {FAVORITE_TAGS.map((t) => (
                          <option key={t.value} value={t.value}>{t.value}</option>
                        ))}
                      </select>
                      <textarea
                        value={editNote}
                        onChange={(e) => setEditNote(e.target.value)}
                        placeholder="添加备注…"
                        rows={2}
                        className="text-sm border rounded-lg px-3 py-2 bg-background resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => saveEdit(fav.id)}
                          className="text-xs px-3 py-1.5 bg-primary text-primary-foreground rounded-lg"
                        >
                          保存
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="text-xs px-3 py-1.5 border rounded-lg hover:bg-accent"
                        >
                          取消
                        </button>
                      </div>
                    </div>
                  ) : (
                    fav.note && (
                      <p className="text-xs text-muted-foreground mt-1 bg-muted/50 rounded px-2 py-1">
                        {fav.note}
                      </p>
                    )
                  )}
                </div>

                {/* 操作 */}
                {!isEditing && (
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button
                      onClick={() => startEdit(fav)}
                      className="p-1.5 rounded hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
                      title="编辑标签/备注"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => remove.mutate(s.id)}
                      className="p-1.5 rounded hover:bg-red-50 hover:text-red-600 transition-colors text-muted-foreground"
                      title="取消收藏"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
