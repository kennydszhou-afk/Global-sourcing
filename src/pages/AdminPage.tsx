// AdminPage.tsx - 管理员面板（仪表盘 + 爬虫日志 + 手动触发 + 修正审核）
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from 'recharts'
import { Play, CheckCircle2, XCircle } from 'lucide-react'

const COLORS = ['#7c3aed', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899']

type AdminTab = 'dashboard' | 'logs' | 'trigger' | 'corrections'

export default function AdminPage() {
  const { isAdmin, loading } = useAuth()
  const [tab, setTab] = useState<AdminTab>('dashboard')

  // 不再拦截，直接显示内容（路由层已保护）
  if (loading) return (
    <div className="flex items-center justify-center h-[60vh] text-muted-foreground text-sm">
      正在验证权限...
    </div>
  )

  const tabs: { key: AdminTab; label: string }[] = [
    { key: 'dashboard', label: '统计仪表盘' },
    { key: 'logs', label: '爬虫日志' },
    { key: 'trigger', label: '手动触发' },
    { key: 'corrections', label: '信息修正审核' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-xl font-bold mb-6">管理后台</h1>

      {/* Tab 导航 */}
      <div className="flex border-b mb-6">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === t.key
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'dashboard' && <DashboardTab />}
      {tab === 'logs' && <LogsTab />}
      {tab === 'trigger' && <TriggerTab />}
      {tab === 'corrections' && <CorrectionsTab />}
    </div>
  )
}

// ── 仪表盘 ─────────────────────────────────────────────────────
function DashboardTab() {
  // 直接查 suppliers 表统计，不依赖视图
  const { data: allSuppliers } = useQuery({
    queryKey: ['admin_all_suppliers'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('suppliers')
        .select('region, data_tier, verified_badge, service_categories, source_engine, created_at')
        .eq('status', 'active')
      if (error) throw error
      return data ?? []
    },
  })

  // 本地计算统计数据
  const total = allSuppliers?.length ?? 0
  const tier1 = allSuppliers?.filter(s => s.data_tier === 'tier1').length ?? 0
  const tier2 = allSuppliers?.filter(s => s.data_tier === 'tier2').length ?? 0
  const verified = allSuppliers?.filter(s => s.verified_badge).length ?? 0
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  const newThisWeek = allSuppliers?.filter(s => s.created_at > oneWeekAgo).length ?? 0

  // 区域分布
  const regionMap: Record<string, number> = {}
  allSuppliers?.forEach(s => {
    if (s.region) regionMap[s.region] = (regionMap[s.region] ?? 0) + 1
  })
  const regionStats = Object.entries(regionMap)
    .map(([region, total]) => ({ region, total }))
    .sort((a, b) => b.total - a.total)

  // 品类分布
  const catMap: Record<string, number> = {}
  allSuppliers?.forEach(s => {
    s.service_categories?.forEach((cat: string) => {
      catMap[cat] = (catMap[cat] ?? 0) + 1
    })
  })
  const categoryStats = Object.entries(catMap)
    .map(([category, supplier_count]) => ({ category, supplier_count }))
    .sort((a, b) => b.supplier_count - a.supplier_count)

  // 来源分布
  const srcMap: Record<string, number> = {}
  allSuppliers?.forEach(s => {
    if (s.source_engine) srcMap[s.source_engine] = (srcMap[s.source_engine] ?? 0) + 1
  })
  const sourceStats = Object.entries(srcMap)
    .map(([source_engine, supplier_count]) => ({ source_engine, supplier_count }))
    .sort((a, b) => b.supplier_count - a.supplier_count)

  return (
    <div className="flex flex-col gap-6">
      {/* 概览卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: '总供应商数', value: total.toLocaleString() },
          { label: '本周新增', value: newThisWeek.toLocaleString() },
          { label: '集合站收录 (Tier1)', value: tier1.toLocaleString() },
          { label: '平台认证', value: verified.toLocaleString() },
        ].map((c) => (
          <div key={c.label} className="bg-card border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{c.label}</p>
            <p className="text-2xl font-bold mt-1">{c.value}</p>
          </div>
        ))}
      </div>

      {/* 区域分布 */}
      <div className="bg-card border rounded-xl p-5">
        <h3 className="text-sm font-semibold mb-4">各区域供应商数量</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={regionStats ?? []}>
            <XAxis dataKey="region" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="total" fill="hsl(262 83% 58%)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 营销品类饼图 */}
        <div className="bg-card border rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4">营销品类分布</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={categoryStats ?? []}
                dataKey="supplier_count"
                nameKey="category"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={({ category, percent }) =>
                  `${category} ${(percent * 100).toFixed(0)}%`
                }
                labelLine={false}
              >
                {(categoryStats ?? []).map((_: any, i: number) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* 来源引擎排行 */}
        <div className="bg-card border rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4">来源引擎数据量排行</h3>
          <div className="flex flex-col gap-2 overflow-y-auto max-h-52">
            {(sourceStats ?? []).map((s: any, i: number) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-xs w-24 truncate text-muted-foreground">{s.source_engine}</span>
                <div className="flex-1 bg-muted rounded-full h-2">
                  <div
                    className="h-2 rounded-full bg-primary"
                    style={{
                      width: `${Math.min(
                        100,
                        (s.supplier_count /
                          Math.max(...(sourceStats ?? []).map((x: any) => x.supplier_count), 1)) *
                          100
                      )}%`,
                    }}
                  />
                </div>
                <span className="text-xs font-mono w-12 text-right">{s.supplier_count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── 爬虫日志 ────────────────────────────────────────────────────
function LogsTab() {
  const { data: logs, isLoading } = useQuery({
    queryKey: ['admin_crawl_logs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('crawl_logs')
        .select('*')
        .order('start_time', { ascending: false })
        .limit(100)
      // 权限不足时返回空数组，不报错
      if (error) return []
      return data ?? []
    },
  })

  return (
    <div className="bg-card border rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr>
              {['时间', '类型', '引擎', '区域', '来源', '新增', '更新', '失败', '耗时'].map((h) => (
                <th key={h} className="text-left px-3 py-2 text-xs font-medium text-muted-foreground whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={9} className="text-center py-8 text-muted-foreground">加载中…</td></tr>
            ) : (logs ?? []).map((log: any) => {
              const duration = log.end_time && log.start_time
                ? Math.round((new Date(log.end_time).getTime() - new Date(log.start_time).getTime()) / 1000)
                : null
              return (
                <tr key={log.run_id} className="border-t hover:bg-muted/30">
                  <td className="px-3 py-2 text-xs text-muted-foreground whitespace-nowrap">
                    {log.start_time?.slice(0, 16).replace('T', ' ')}
                  </td>
                  <td className="px-3 py-2">
                    <span className={`text-xs px-1.5 py-0.5 rounded ${log.run_type === 'full' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                      {log.run_type}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-xs">{log.engine_type?.replace('tier', 'T')}</td>
                  <td className="px-3 py-2">
                    <span className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">
                      {log.region_code}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-xs text-muted-foreground max-w-[120px] truncate">{log.source_site}</td>
                  <td className="px-3 py-2 text-xs font-mono text-green-600">{log.total_new}</td>
                  <td className="px-3 py-2 text-xs font-mono text-blue-600">{log.total_updated}</td>
                  <td className="px-3 py-2 text-xs font-mono text-red-500">{log.total_failed}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">
                    {duration != null ? `${duration}s` : '—'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ── 手动触发 ────────────────────────────────────────────────────
function TriggerTab() {
  const [region, setRegion] = useState('NA')
  const [engine, setEngine] = useState('tier1')
  const [status, setStatus] = useState<string>('')

  const regions = ['GL', 'NA', 'WEU', 'MENA', 'LATAM', 'SEA', 'JP', 'CIS', 'SA', 'TR', 'KR', 'HMT', 'AFRICA', 'ANZ']

  const handleTrigger = async () => {
    setStatus('正在调用 GitHub Actions...')
    // 通过 GitHub REST API 触发 workflow_dispatch
    const res = await fetch(
      `https://api.github.com/repos/${import.meta.env.VITE_GITHUB_REPO}/actions/workflows/${
        engine === 'tier1' ? 'weekly_full_crawl.yml' : 'daily_incremental_crawl.yml'
      }/dispatches`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${import.meta.env.VITE_GITHUB_PAT}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ref: 'main',
          inputs: { region, engine },
        }),
      }
    )
    if (res.ok) {
      setStatus(`成功触发！区域: ${region}，引擎: ${engine}。请前往 GitHub Actions 查看进度。`)
    } else {
      const err = await res.text()
      setStatus(`触发失败: ${err}`)
    }
  }

  return (
    <div className="max-w-md bg-card border rounded-xl p-6 flex flex-col gap-5">
      <h3 className="font-semibold">手动触发采集任务</h3>

      <div>
        <label className="text-sm font-medium mb-1.5 block">目标区域</label>
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="w-full text-sm border rounded-lg px-3 py-2 bg-background"
        >
          {regions.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>

      <div>
        <label className="text-sm font-medium mb-1.5 block">引擎类型</label>
        <div className="flex gap-3">
          {[
            { value: 'tier1', label: '引擎A（集合站）' },
            { value: 'tier2', label: '引擎B（搜索引擎）' },
          ].map((e) => (
            <label key={e.value} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value={e.value}
                checked={engine === e.value}
                onChange={() => setEngine(e.value)}
                className="accent-primary"
              />
              <span className="text-sm">{e.label}</span>
            </label>
          ))}
        </div>
      </div>

      <button
        onClick={handleTrigger}
        className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
      >
        <Play className="w-4 h-4" />
        立即触发采集
      </button>

      {status && (
        <p className="text-sm text-muted-foreground bg-muted rounded-lg px-3 py-2">
          {status}
        </p>
      )}
    </div>
  )
}

// ── 信息修正审核 ─────────────────────────────────────────────────
function CorrectionsTab() {
  const qc = useQueryClient()
  const { data: corrections } = useQuery({
    queryKey: ['admin_corrections'],
    queryFn: async () => {
      const { data } = await supabase
        .from('correction_requests')
        .select('*, supplier:suppliers(company_name)')
        .order('created_at', { ascending: false })
        .limit(50)
      return data ?? []
    },
  })

  const review = useMutation({
    mutationFn: async ({ id, status, note }: { id: string; status: string; note?: string }) => {
      await supabase
        .from('correction_requests')
        .update({ status, admin_note: note, updated_at: new Date().toISOString() })
        .eq('id', id)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin_corrections'] }),
  })

  return (
    <div className="flex flex-col gap-3">
      {(corrections ?? []).length === 0 && (
        <p className="text-muted-foreground text-sm">暂无待审核修正申请</p>
      )}
      {(corrections ?? []).map((c: any) => (
        <div key={c.id} className="bg-card border rounded-xl p-4 flex items-start gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="font-medium text-sm">{c.supplier?.company_name}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                c.status === 'pending' ? 'bg-yellow-100 text-yellow-700'
                : c.status === 'approved' ? 'bg-green-100 text-green-700'
                : 'bg-red-100 text-red-700'
              }`}>{c.status}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              字段：<span className="font-mono text-foreground">{c.field_name}</span>
            </p>
            {c.wrong_value && (
              <p className="text-sm">原始值：<span className="line-through text-red-500">{c.wrong_value}</span></p>
            )}
            <p className="text-sm">建议改为：<span className="text-green-700 font-medium">{c.suggested_value}</span></p>
            <p className="text-xs text-muted-foreground mt-1">
              {c.created_at?.slice(0, 10)}
            </p>
          </div>
          {c.status === 'pending' && (
            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => review.mutate({ id: c.id, status: 'approved' })}
                className="p-2 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 transition-colors"
                title="批准"
              >
                <CheckCircle2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => review.mutate({ id: c.id, status: 'rejected' })}
                className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                title="拒绝"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
