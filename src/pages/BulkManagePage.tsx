// BulkManagePage.tsx - 批量管理页面
// 支持：批量导出CSV、批量导入CSV、批量删除
import { useState, useRef } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { Download, Upload, Trash2, CheckSquare, Square, AlertCircle, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { SERVICE_CATEGORIES, REGIONS } from '@/lib/constants'

interface SupplierRow {
  id: string
  company_name: string
  company_name_local: string
  region: string
  country: string
  website: string
  description: string
  service_categories: string[]
  game_types: string[]
  company_size: string
  founded_year: number
  contact_email: string
  contact_phone: string
  status: string
  is_manually_edited: boolean
}

export default function BulkManagePage() {
  const { isAdmin } = useAuth()
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [filterRegion, setFilterRegion] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [importing, setImporting] = useState(false)
  const [importResult, setImportResult] = useState<{ success: number; failed: number; errors: string[] } | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [message, setMessage] = useState('')

  // 获取所有供应商（分批加载）
  const { data: suppliers = [], isLoading, refetch } = useQuery({
    queryKey: ['bulk-suppliers', filterRegion, filterStatus],
    queryFn: async () => {
      let q = supabase
        .from('suppliers')
        .select('id, company_name, company_name_local, region, country, website, description, service_categories, game_types, company_size, founded_year, contact_email, contact_phone, status, is_manually_edited')
        .order('company_name')
        .limit(500)  // 最多500条，避免超时
      if (filterRegion) q = q.eq('region', filterRegion)
      if (filterStatus) q = q.eq('status', filterStatus)
      const { data, error } = await q
      if (error) throw error
      return (data || []) as SupplierRow[]
    },
    staleTime: 30 * 1000,
  })

  // ── 全选/取消 ────────────────────────────────────────────────
  const toggleAll = () => {
    if (selected.size === suppliers.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(suppliers.map(s => s.id)))
    }
  }

  const toggleOne = (id: string) => {
    const next = new Set(selected)
    next.has(id) ? next.delete(id) : next.add(id)
    setSelected(next)
  }

  // ── 导出 CSV ─────────────────────────────────────────────────
  const exportCSV = async () => {
    setMessage('正在导出，请稍候…')

    // 导出时全量拉取（选中的或全部）
    let rows: SupplierRow[] = []
    if (selected.size > 0) {
      rows = suppliers.filter(s => selected.has(s.id))
    } else {
      // 全量导出：直接从数据库拉，不受页面500条限制
      let q = supabase.from('suppliers').select('*').order('company_name')
      if (filterRegion) q = q.eq('region', filterRegion)
      if (filterStatus) q = q.eq('status', filterStatus)
      const { data } = await q
      rows = (data || []) as SupplierRow[]
    }

    const headers = [
      'id', 'company_name', 'company_name_local', 'region', 'country',
      'website', 'description', 'service_categories', 'game_types',
      'company_size', 'founded_year', 'contact_email', 'contact_phone',
      'status', 'is_manually_edited'
    ]

    const csvRows = [
      headers.join(','),
      ...rows.map(r => headers.map(h => {
        const val = (r as any)[h]
        if (Array.isArray(val)) return `"${val.join(';')}"`
        if (typeof val === 'string' && (val.includes(',') || val.includes('"') || val.includes('\n'))) {
          return `"${val.replace(/"/g, '""')}"`
        }
        return val ?? ''
      }).join(','))
    ]

    const blob = new Blob(['\ufeff' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `gamesource_suppliers_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    setMessage(`已导出 ${rows.length} 条供应商数据`)
  }

  // ── 导入 CSV ─────────────────────────────────────────────────
  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setImporting(true)
    setImportResult(null)

    try {
      const text = await file.text()
      const lines = text.split('\n').filter(l => l.trim())
      const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''))

      let success = 0
      let failed = 0
      const errors: string[] = []

      for (let i = 1; i < lines.length; i++) {
        try {
          // 解析CSV行（处理带引号的字段）
          const values = parseCSVLine(lines[i])
          const row: any = {}
          headers.forEach((h, idx) => {
            const val = values[idx]?.trim().replace(/^"|"$/g, '') ?? ''
            if (h === 'service_categories' || h === 'game_types') {
              row[h] = val ? val.split(';').map(v => v.trim()).filter(Boolean) : []
            } else if (h === 'founded_year') {
              row[h] = val ? parseInt(val) : null
            } else if (h === 'is_manually_edited') {
              row[h] = val === 'true' || val === '1'
            } else {
              row[h] = val || null
            }
          })

          if (!row.id || !row.company_name) {
            errors.push(`第${i + 1}行：缺少 id 或 company_name`)
            failed++
            continue
          }

          // 同步 procurement_categories
          if (row.service_categories) {
            row.procurement_categories = row.service_categories
          }
          row.is_manually_edited = true  // 导入的数据标记为手动编辑
          row.status = row.status || 'active'

          const { error } = await supabase
            .from('suppliers')
            .upsert(row, { onConflict: 'id' })

          if (error) {
            errors.push(`第${i + 1}行 (${row.company_name}): ${error.message}`)
            failed++
          } else {
            success++
          }
        } catch (err: any) {
          errors.push(`第${i + 1}行解析失败: ${err.message}`)
          failed++
        }
      }

      setImportResult({ success, failed, errors })
      queryClient.invalidateQueries({ queryKey: ['bulk-suppliers'] })
      queryClient.invalidateQueries({ queryKey: ['suppliers'] })
      refetch()
    } catch (err: any) {
      setMessage(`导入失败: ${err.message}`)
    } finally {
      setImporting(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  // ── 批量删除 ─────────────────────────────────────────────────
  const handleDelete = async () => {
    if (selected.size === 0) return
    if (!confirm(`确认删除选中的 ${selected.size} 条供应商？此操作不可撤销。`)) return

    setDeleting(true)
    setMessage(`正在删除 ${selected.size} 条，请稍候…`)
    const ids = Array.from(selected)

    // 分批删除，每批20条，避免超时
    const batchSize = 20
    let deleted = 0
    for (let i = 0; i < ids.length; i += batchSize) {
      const batch = ids.slice(i, i + batchSize)
      const { error } = await supabase.from('suppliers').delete().in('id', batch)
      if (error) {
        setMessage(`删除失败: ${error.message}`)
        setDeleting(false)
        return
      }
      deleted += batch.length
      setMessage(`正在删除… ${deleted}/${ids.length}`)
    }

    setMessage(`已成功删除 ${deleted} 条供应商`)
    setSelected(new Set())
    queryClient.invalidateQueries({ queryKey: ['bulk-suppliers'] })
    queryClient.invalidateQueries({ queryKey: ['suppliers'] })
    refetch()
    setDeleting(false)
  }

  // ── 批量改状态 ────────────────────────────────────────────────
  const handleStatusChange = async (status: 'active' | 'inactive') => {
    if (selected.size === 0) return
    const ids = Array.from(selected)
    await supabase.from('suppliers').update({ status }).in('id', ids)
    setMessage(`已将 ${ids.length} 条供应商状态改为 ${status}`)
    queryClient.invalidateQueries({ queryKey: ['bulk-suppliers'] })
    refetch()
  }

  if (!isAdmin) return (
    <div className="flex items-center justify-center h-[60vh] gap-2 text-muted-foreground">
      <AlertCircle className="w-5 h-5" />
      需要管理员权限
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-xl font-bold mb-6">批量管理供应商</h1>

      {/* 操作栏 */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        {/* 筛选 */}
        <select
          value={filterRegion}
          onChange={e => setFilterRegion(e.target.value)}
          className="text-sm border rounded-lg px-3 py-2 bg-background"
        >
          <option value="">全部区域</option>
          {REGIONS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="text-sm border rounded-lg px-3 py-2 bg-background"
        >
          <option value="">全部状态</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <span className="text-sm text-muted-foreground ml-1">
          共 {suppliers.length} 条 {selected.size > 0 && `/ 已选 ${selected.size} 条`}
        </span>

        <div className="flex-1" />

        {/* 导出 */}
        <button
          onClick={exportCSV}
          className="flex items-center gap-1.5 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
        >
          <Download className="w-4 h-4" />
          导出{selected.size > 0 ? `选中(${selected.size})` : '全部'} CSV
        </button>

        {/* 导入 */}
        <label className="flex items-center gap-1.5 px-4 py-2 text-sm border rounded-lg hover:bg-accent cursor-pointer">
          <Upload className="w-4 h-4" />
          {importing ? '导入中…' : '导入 CSV'}
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleImport}
            disabled={importing}
          />
        </label>

        {/* 批量删除 */}
        {selected.size > 0 && (
          <>
            <button
              onClick={() => handleStatusChange('inactive')}
              className="flex items-center gap-1.5 px-4 py-2 text-sm border rounded-lg hover:bg-accent"
            >
              下架选中
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="flex items-center gap-1.5 px-4 py-2 text-sm bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90"
            >
              <Trash2 className="w-4 h-4" />
              {deleting ? '删除中…' : `删除选中(${selected.size})`}
            </button>
          </>
        )}
      </div>

      {/* 消息提示 */}
      {message && (
        <div className="flex items-center gap-2 text-sm bg-green-50 text-green-700 border border-green-200 rounded-lg px-4 py-2 mb-4">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {message}
          <button onClick={() => setMessage('')} className="ml-auto text-green-500">✕</button>
        </div>
      )}

      {/* 导入结果 */}
      {importResult && (
        <div className="border rounded-lg p-4 mb-4 bg-muted/30">
          <p className="font-medium text-sm mb-2">
            导入完成：成功 {importResult.success} 条，失败 {importResult.failed} 条
          </p>
          {importResult.errors.length > 0 && (
            <div className="text-xs text-destructive space-y-1 max-h-32 overflow-y-auto">
              {importResult.errors.map((e, i) => <p key={i}>{e}</p>)}
            </div>
          )}
        </div>
      )}

      {/* 表格 */}
      <div className="border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="p-3 text-left w-10">
                  <button onClick={toggleAll}>
                    {selected.size === suppliers.length && suppliers.length > 0
                      ? <CheckSquare className="w-4 h-4 text-primary" />
                      : <Square className="w-4 h-4 text-muted-foreground" />
                    }
                  </button>
                </th>
                <th className="p-3 text-left font-medium">公司名</th>
                <th className="p-3 text-left font-medium">区域</th>
                <th className="p-3 text-left font-medium">品类</th>
                <th className="p-3 text-left font-medium">状态</th>
                <th className="p-3 text-left font-medium">官网</th>
                <th className="p-3 text-left font-medium">手动编辑</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">加载中…</td></tr>
              ) : suppliers.length === 0 ? (
                <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">暂无数据</td></tr>
              ) : suppliers.map(s => (
                <tr
                  key={s.id}
                  className={cn('hover:bg-muted/30 transition-colors', selected.has(s.id) && 'bg-primary/5')}
                >
                  <td className="p-3">
                    <button onClick={() => toggleOne(s.id)}>
                      {selected.has(s.id)
                        ? <CheckSquare className="w-4 h-4 text-primary" />
                        : <Square className="w-4 h-4 text-muted-foreground" />
                      }
                    </button>
                  </td>
                  <td className="p-3">
                    <p className="font-medium">{s.company_name}</p>
                    {s.company_name_local && (
                      <p className="text-xs text-muted-foreground">{s.company_name_local}</p>
                    )}
                  </td>
                  <td className="p-3 text-muted-foreground">{s.region}</td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {s.service_categories?.slice(0, 2).map(c => (
                        <span key={c} className="text-xs bg-muted px-2 py-0.5 rounded-full">{c}</span>
                      ))}
                      {(s.service_categories?.length ?? 0) > 2 && (
                        <span className="text-xs text-muted-foreground">+{s.service_categories.length - 2}</span>
                      )}
                    </div>
                  </td>
                  <td className="p-3">
                    <span className={cn(
                      'text-xs px-2 py-0.5 rounded-full',
                      s.status === 'active' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'
                    )}>
                      {s.status}
                    </span>
                  </td>
                  <td className="p-3">
                    {s.website ? (
                      <a href={s.website} target="_blank" rel="noopener noreferrer"
                         className="text-primary hover:underline text-xs truncate max-w-[150px] block">
                        {s.website.replace('https://', '').replace('http://', '')}
                      </a>
                    ) : <span className="text-muted-foreground text-xs">—</span>}
                  </td>
                  <td className="p-3 text-center">
                    {s.is_manually_edited && (
                      <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">✏️</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 使用说明 */}
      <div className="mt-6 p-4 bg-muted/30 rounded-xl text-xs text-muted-foreground space-y-1">
        <p className="font-medium text-foreground mb-2">使用说明</p>
        <p>1. <strong>导出 CSV</strong>：点击导出按钮，用 Excel/Numbers 打开修改</p>
        <p>2. <strong>修改字段</strong>：可修改 company_name、service_categories（用分号分隔多个）、region、status 等</p>
        <p>3. <strong>导入 CSV</strong>：修改完保存为 CSV，点导入上传，系统按 id 匹配更新</p>
        <p>4. <strong>批量删除</strong>：勾选后点删除按钮，⚠️ 不可撤销</p>
        <p>5. 导入的数据会自动标记为「手动编辑」，爬虫不会覆盖</p>
      </div>
    </div>
  )
}

// 解析带引号的 CSV 行
function parseCSVLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current)
      current = ''
    } else {
      current += char
    }
  }
  result.push(current)
  return result
}
