// SupplierDetailPage.tsx - 供应商详情页
import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  Globe,
  Star,
  CheckCircle2,
  Building2,
  Calendar,
  Flag,
  ExternalLink,
  AlertCircle,
  ArrowLeft,
  Languages,
  Award,
  Edit2,
  Trash2,
} from 'lucide-react'
import { useSupplier } from '@/hooks/useSuppliers'
import { useAuth } from '@/hooks/useAuth'
import { useFavorites, useToggleFavorite } from '@/hooks/useFavorites'
import { supabase } from '@/lib/supabase'
import EditSupplierModal from '@/components/EditSupplierModal'
import { cn } from '@/lib/utils'

import { CATEGORY_COLORS } from '@/lib/constants'

export default function SupplierDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: supplier, isLoading } = useSupplier(id!)
  const { user, isAdmin } = useAuth()
  const { data: favorites } = useFavorites(user?.id)
  const favoriteEntry = favorites?.find((f) => f.supplier_id === id)
  const { add, remove } = useToggleFavorite(user?.id)

  const [showLocalDesc, setShowLocalDesc] = useState(false)
  const [showCorrection, setShowCorrection] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const navigate = useNavigate()

  const handleDelete = async () => {
    if (!confirm(`确认删除「${supplier?.company_name}」？此操作不可撤销。`)) return
    await supabase.from('suppliers').delete().eq('id', supplier!.id)
    navigate('/')
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh] text-muted-foreground">
        加载中…
      </div>
    )
  }

  if (!supplier) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4 text-muted-foreground">
        <AlertCircle className="w-12 h-12" />
        <p>供应商不存在</p>
        <Link to="/" className="text-primary hover:underline">← 返回列表</Link>
      </div>
    )
  }

  const isTier1 = supplier.data_tier === 'tier1'
  const isFavorited = !!favoriteEntry

  const handleFavoriteToggle = () => {
    if (!user) return
    if (isFavorited) {
      remove.mutate(supplier.id)
    } else {
      add.mutate({ supplierId: supplier.id })
    }
  }

  const displayDesc = showLocalDesc
    ? supplier.description_local
    : supplier.description

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* 返回 */}
      <Link to="/" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        返回列表
      </Link>

      {/* 公司头部 */}
      <div className="bg-card border rounded-2xl p-6 mb-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              {isTier1 && (
                <span className="flex items-center gap-1 text-xs bg-amber-50 text-amber-700 border border-amber-200 rounded-full px-2 py-0.5 font-medium">
                  <CheckCircle2 className="w-3 h-3" />
                  集合站收录
                </span>
              )}
              {supplier.verified_badge && (
                <span className="flex items-center gap-1 text-xs bg-green-50 text-green-700 border border-green-200 rounded-full px-2 py-0.5 font-medium">
                  <CheckCircle2 className="w-3 h-3" />
                  平台认证
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold">{supplier.company_name}</h1>
            {supplier.company_name_local && supplier.company_name_local !== supplier.company_name && (
              <p className="text-muted-foreground mt-0.5">{supplier.company_name_local}</p>
            )}

            {/* 位置 */}
            <div className="flex items-center gap-2 mt-3 text-sm text-muted-foreground flex-wrap">
              <Globe className="w-4 h-4 shrink-0" />
              <span>
                {[supplier.city, supplier.country].filter(Boolean).join(', ') || '—'}
              </span>
              <div className="flex gap-1 flex-wrap">
                {(supplier as any).regions?.length > 1
                  ? (supplier as any).regions.map((r: string) => (
                      <span key={r} className={`text-xs font-mono px-1.5 py-0.5 rounded ${
                        r === supplier.region
                          ? 'bg-primary/10 text-primary font-semibold'
                          : 'bg-muted text-muted-foreground'
                      }`}>{r}</span>
                    ))
                  : supplier.region && (
                      <span className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">
                        {supplier.region}
                      </span>
                    )
                }
              </div>
            </div>

            {/* 规模 + 成立 */}
            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
              {supplier.company_size && (
                <span className="flex items-center gap-1">
                  <Building2 className="w-4 h-4" />
                  {supplier.company_size}人
                </span>
              )}
              {supplier.founded_year && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  成立于 {supplier.founded_year}
                </span>
              )}
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex flex-col gap-2 shrink-0">
            {supplier.website && (
              <a
                href={user ? supplier.website : '#'}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  if (!user) {
                    e.preventDefault()
                    alert('请先登录后查看官网链接')
                  }
                }}
                className="flex items-center gap-1.5 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                访问官网
              </a>
            )}
            <button
              onClick={handleFavoriteToggle}
              className={cn(
                'flex items-center gap-1.5 px-4 py-2 text-sm border rounded-lg transition-colors',
                isFavorited
                  ? 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                  : 'hover:bg-accent'
              )}
            >
              <Star className={cn('w-4 h-4', isFavorited && 'fill-amber-400 text-amber-400')} />
              {isFavorited ? '已收藏' : '收藏'}
            </button>
            {/* 管理员编辑按钮 */}
            {isAdmin && (
              <>
                <button
                  onClick={() => setShowEdit(true)}
                  className="flex items-center gap-1.5 px-4 py-2 text-sm border rounded-lg hover:bg-accent transition-colors text-blue-600 border-blue-200"
                >
                  <Edit2 className="w-4 h-4" />
                  编辑信息
                </button>
                <button
                  onClick={handleDelete}
                  className="flex items-center gap-1.5 px-4 py-2 text-sm border rounded-lg hover:bg-red-50 transition-colors text-red-500 border-red-200"
                >
                  <Trash2 className="w-4 h-4" />
                  删除
                </button>
              </>
            )}
            <button
              onClick={() => setShowCorrection((v) => !v)}
              className="flex items-center gap-1.5 px-4 py-2 text-sm border rounded-lg hover:bg-accent transition-colors text-muted-foreground"
            >
              <Flag className="w-4 h-4" />
              报告有误
            </button>
          </div>
        </div>

        {/* 修正表单 */}
        {showCorrection && (
          <CorrectionForm supplierId={supplier.id} userId={user?.id} onClose={() => setShowCorrection(false)} />
        )}
      </div>

      {/* 标签区 */}
      <div className="bg-card border rounded-2xl p-6 mb-6 flex flex-col gap-4">
        {/* 营销品类 */}
        {supplier.service_categories?.length ? (
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">营销品类</p>
            <div className="flex flex-wrap gap-2">
              {supplier.service_categories.map((cat) => (
                <span
                  key={cat}
                  className={cn(
                    'text-sm border rounded-full px-3 py-1 font-medium',
                    CATEGORY_COLORS[cat] ?? 'bg-gray-50 text-gray-700 border-gray-200'
                  )}
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {/* 游戏类型 */}
        {supplier.game_types?.length ? (
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">游戏类型</p>
            <div className="flex flex-wrap gap-2">
              {supplier.game_types.map((gt) => (
                <span key={gt} className="text-sm bg-muted rounded-full px-3 py-1">
                  {gt}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {/* 服务平台 */}
        {supplier.platforms?.length ? (
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">服务平台</p>
            <div className="flex flex-wrap gap-2">
              {supplier.platforms.map((p) => (
                <span key={p} className="text-xs border rounded px-2 py-1 bg-background">
                  {p}
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* 质量信息（仅 tier1）*/}
      {isTier1 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 mb-6">
          <p className="text-xs font-medium text-amber-800 mb-3 uppercase tracking-wide">质量信息</p>
          <div className="flex items-center gap-4 flex-wrap text-sm">
            <span className="font-medium text-amber-900">
              来源：{supplier.listed_platform}
            </span>
            {supplier.rating_score != null && (
              <span className="flex items-center gap-1 text-amber-800">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {supplier.rating_score.toFixed(1)}
                {supplier.review_count != null && (
                  <span className="text-amber-600">（{supplier.review_count} 评价）</span>
                )}
              </span>
            )}
            {supplier.verified_badge && (
              <span className="flex items-center gap-1 text-green-700">
                <CheckCircle2 className="w-4 h-4" />
                平台认证
              </span>
            )}
          </div>
          {supplier.awards?.length ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {supplier.awards.map((a) => (
                <span key={a} className="flex items-center gap-1 text-xs bg-amber-100 text-amber-800 border border-amber-200 rounded-full px-2 py-0.5">
                  <Award className="w-3 h-3" />
                  {a}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      )}

      {/* 公司介绍 */}
      {(supplier.description || supplier.description_local) && (
        <div className="bg-card border rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">公司介绍</p>
            {supplier.description_local && supplier.description_local !== supplier.description && (
              <button
                onClick={() => setShowLocalDesc((v) => !v)}
                className="flex items-center gap-1 text-xs text-primary hover:underline"
              >
                <Languages className="w-3.5 h-3.5" />
                {showLocalDesc ? '切换英文' : '切换本地语言'}
              </button>
            )}
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
            {displayDesc || '暂无介绍'}
          </p>
        </div>
      )}

      {/* 代表客户 / 游戏案例 */}
      {(supplier.notable_clients?.length || (supplier as any).client_games?.length || (supplier as any).client_publishers?.length) ? (
        <div className="bg-card border rounded-2xl p-6 mb-6 flex flex-col gap-4">
          {/* 服务游戏 */}
          {(supplier as any).client_games?.length ? (
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">服务游戏</p>
              <div className="flex flex-wrap gap-2">
                {(supplier as any).client_games.map((g: string) => (
                  <span key={g} className="text-xs bg-purple-50 text-purple-700 border border-purple-200 px-2.5 py-1 rounded-full font-medium">
                    🎮 {g}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
          {/* 服务厂商 */}
          {(supplier as any).client_publishers?.length ? (
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">服务厂商</p>
              <div className="flex flex-wrap gap-2">
                {(supplier as any).client_publishers.map((p: string) => (
                  <span key={p} className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-full font-medium">
                    🏢 {p}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
          {/* 代表客户（旧字段兼容）*/}
          {supplier.notable_clients?.length && !(supplier as any).client_publishers?.length ? (
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">代表客户</p>
              <div className="flex flex-wrap gap-2">
                {supplier.notable_clients.map((c) => (
                  <span key={c} className="text-sm bg-muted px-3 py-1 rounded-full">{c}</span>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* 联系方式 */}
      {((supplier as any).contact_email || (supplier as any).contact_phone || (supplier as any).contact_address) && (
        <div className="bg-card border rounded-2xl p-6 mb-6">
          <p className="text-xs font-medium text-muted-foreground mb-3 uppercase tracking-wide">联系方式</p>
          <div className="flex flex-col gap-2 text-sm">
            {(supplier as any).contact_email && (
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground w-12">邮箱</span>
                {user ? (
                  <a href={`mailto:${(supplier as any).contact_email}`} className="text-primary hover:underline">
                    {(supplier as any).contact_email}
                  </a>
                ) : (
                  <span className="text-muted-foreground">登录后查看</span>
                )}
              </div>
            )}
            {(supplier as any).contact_phone && (
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground w-12">电话</span>
                {user ? (
                  <span>{(supplier as any).contact_phone}</span>
                ) : (
                  <span className="text-muted-foreground">登录后查看</span>
                )}
              </div>
            )}
            {(supplier as any).contact_address && (
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground w-12">地址</span>
                <span>{(supplier as any).contact_address}</span>
              </div>
            )}
            {(supplier as any).social_links && Object.keys((supplier as any).social_links).length > 0 && (
              <div className="flex items-center gap-2 flex-wrap mt-1">
                <span className="text-muted-foreground w-12">社媒</span>
                {Object.entries((supplier as any).social_links).map(([platform, url]) => (
                  <a key={platform} href={url as string} target="_blank" rel="noopener noreferrer"
                     className="text-xs bg-muted hover:bg-accent px-2 py-1 rounded transition-colors capitalize">
                    {platform}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 数据溯源 */}
      <div className="text-xs text-muted-foreground border rounded-xl p-4 bg-muted/30">
        <p className="font-medium mb-1.5 flex items-center gap-2">
          数据溯源
          {(supplier as any).is_manually_edited && (
            <span className="bg-blue-50 text-blue-700 border border-blue-200 rounded-full px-2 py-0.5 text-xs">
              ✏️ 已手动编辑
            </span>
          )}
        </p>
        <p>来源：{supplier.source_engine || '—'}</p>
        {supplier.search_keyword && <p>搜索词：「{supplier.search_keyword}」</p>}
        {supplier.language_searched && <p>搜索语言：{supplier.language_searched}</p>}
        {supplier.source_url && (
          <p>
            原始 URL：
            <a href={supplier.source_url} target="_blank" rel="noopener noreferrer" className="hover:underline ml-1 break-all">
              {supplier.source_url.slice(0, 80)}{supplier.source_url.length > 80 ? '…' : ''}
            </a>
          </p>
        )}
        {supplier.crawled_at && (
          <p>采集时间：{new Date(supplier.crawled_at).toLocaleString('zh-CN', { timeZone: 'UTC' })} UTC</p>
        )}
        {(supplier as any).manual_edit_note && (
          <p className="mt-1 text-blue-600">编辑备注：{(supplier as any).manual_edit_note}</p>
        )}
      </div>

      {/* 编辑弹窗 */}
      {showEdit && (
        <EditSupplierModal
          supplier={supplier}
          onClose={() => setShowEdit(false)}
          onSaved={() => window.location.reload()}
        />
      )}
    </div>
  )
}

// 信息修正表单
function CorrectionForm({
  supplierId,
  userId,
  onClose,
}: {
  supplierId: string
  userId: string | undefined
  onClose: () => void
}) {
  const [field, setField] = useState('')
  const [wrong, setWrong] = useState('')
  const [suggested, setSuggested] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const { supabase } = require('@/lib/supabase')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId) return
    await supabase.from('correction_requests').insert({
      user_id: userId,
      supplier_id: supplierId,
      field_name: field,
      wrong_value: wrong,
      suggested_value: suggested,
    })
    setSubmitted(true)
    setTimeout(onClose, 2000)
  }

  if (submitted) {
    return (
      <div className="mt-4 p-3 bg-green-50 text-green-700 rounded-lg text-sm">
        感谢您的反馈，我们会尽快处理！
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 border-t pt-4 flex flex-col gap-3">
      <p className="text-sm font-medium">报告信息有误</p>
      <input
        type="text"
        placeholder="字段名（如 company_name、website）"
        value={field}
        onChange={(e) => setField(e.target.value)}
        required
        className="text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
      />
      <input
        type="text"
        placeholder="当前错误值"
        value={wrong}
        onChange={(e) => setWrong(e.target.value)}
        className="text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
      />
      <input
        type="text"
        placeholder="建议正确值"
        value={suggested}
        onChange={(e) => setSuggested(e.target.value)}
        required
        className="text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
      />
      <div className="flex gap-2">
        <button
          type="submit"
          className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
        >
          提交
        </button>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-sm border rounded-lg hover:bg-accent transition-colors"
        >
          取消
        </button>
      </div>
    </form>
  )
}
