// EditSupplierModal.tsx - 供应商手动编辑弹窗
// 手动编辑后标记 is_manually_edited=true，后续爬虫不覆盖手动内容
import { useState } from 'react'
import { X, Save, Info } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { SERVICE_CATEGORIES, REGIONS, GAME_TYPES } from '@/lib/constants'
import type { Supplier } from '@/lib/supabase'
import { cn } from '@/lib/utils'

interface Props {
  supplier: Supplier
  onClose: () => void
  onSaved: () => void
}

export default function EditSupplierModal({ supplier, onClose, onSaved }: Props) {
  const [form, setForm] = useState({
    company_name: supplier.company_name || '',
    company_name_local: supplier.company_name_local || '',
    country: supplier.country || '',
    city: supplier.city || '',
    region: supplier.region || '',
    website: supplier.website || '',
    description: supplier.description || '',
    service_categories: supplier.service_categories || [],
    procurement_categories: (supplier as any).procurement_categories || [],
    game_types: supplier.game_types || [],
    company_size: supplier.company_size || '',
    founded_year: supplier.founded_year || '',
    contact_email: (supplier as any).contact_email || '',
    contact_phone: (supplier as any).contact_phone || '',
    manual_edit_note: (supplier as any).manual_edit_note || '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const toggleArray = (arr: string[], val: string): string[] =>
    arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val]

  const handleSave = async () => {
    setSaving(true)
    setError('')
    try {
      const { error } = await supabase
        .from('suppliers')
        .update({
          company_name: form.company_name,
          company_name_local: form.company_name_local,
          country: form.country,
          city: form.city,
          region: form.region,
          website: form.website,
          description: form.description,
          service_categories: form.service_categories,
          procurement_categories: form.procurement_categories,
          game_types: form.game_types,
          company_size: form.company_size || null,
          founded_year: form.founded_year ? Number(form.founded_year) : null,
          contact_email: form.contact_email || null,
          contact_phone: form.contact_phone || null,
          manual_edit_note: form.manual_edit_note || null,
          is_manually_edited: true,  // 标记为手动编辑，爬虫不覆盖
          updated_at: new Date().toISOString(),
        })
        .eq('id', supplier.id)

      if (error) throw error
      onSaved()
      onClose()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-background rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
        {/* 头部 */}
        <div className="flex items-center justify-between p-5 border-b sticky top-0 bg-background">
          <div>
            <h2 className="font-semibold text-lg">编辑供应商信息</h2>
            <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
              <Info className="w-3 h-3" />
              手动编辑后，爬虫将不再覆盖此供应商的信息
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-accent rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-5">
          {/* 基本信息 */}
          <section>
            <h3 className="text-sm font-medium mb-3 text-muted-foreground uppercase tracking-wide">基本信息</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs mb-1 block">英文名称 *</label>
                <input
                  value={form.company_name}
                  onChange={e => setForm(f => ({ ...f, company_name: e.target.value }))}
                  className="w-full text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <div>
                <label className="text-xs mb-1 block">本地语言名称</label>
                <input
                  value={form.company_name_local}
                  onChange={e => setForm(f => ({ ...f, company_name_local: e.target.value }))}
                  className="w-full text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <div>
                <label className="text-xs mb-1 block">国家</label>
                <input
                  value={form.country}
                  onChange={e => setForm(f => ({ ...f, country: e.target.value }))}
                  className="w-full text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <div>
                <label className="text-xs mb-1 block">城市</label>
                <input
                  value={form.city}
                  onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
                  className="w-full text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <div>
                <label className="text-xs mb-1 block">区域</label>
                <select
                  value={form.region}
                  onChange={e => setForm(f => ({ ...f, region: e.target.value }))}
                  className="w-full text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  <option value="">请选择</option>
                  {REGIONS.map(r => (
                    <option key={r.value} value={r.value}>{r.label} - {r.fullLabel}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs mb-1 block">官网</label>
                <input
                  value={form.website}
                  onChange={e => setForm(f => ({ ...f, website: e.target.value }))}
                  className="w-full text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder="https://"
                />
              </div>
              <div>
                <label className="text-xs mb-1 block">成立年份</label>
                <input
                  type="number"
                  value={form.founded_year}
                  onChange={e => setForm(f => ({ ...f, founded_year: e.target.value }))}
                  className="w-full text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder="如 2015"
                />
              </div>
              <div>
                <label className="text-xs mb-1 block">公司规模</label>
                <select
                  value={form.company_size}
                  onChange={e => setForm(f => ({ ...f, company_size: e.target.value }))}
                  className="w-full text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  <option value="">未知</option>
                  <option value="1-20">1-20人</option>
                  <option value="21-100">21-100人</option>
                  <option value="101-500">101-500人</option>
                  <option value="500+">500+人</option>
                </select>
              </div>
            </div>
          </section>

          {/* 描述 */}
          <section>
            <label className="text-xs font-medium mb-1 block text-muted-foreground uppercase tracking-wide">公司描述</label>
            <textarea
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              rows={3}
              className="w-full text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
            />
          </section>

          {/* 采购品类 */}
          <section>
            <h3 className="text-sm font-medium mb-3 text-muted-foreground uppercase tracking-wide">采购品类（可多选）</h3>
            <div className="flex flex-wrap gap-2">
              {SERVICE_CATEGORIES.map(cat => {
                const selected = form.procurement_categories.includes(cat.value)
                  || form.service_categories.includes(cat.value)
                return (
                  <button
                    key={cat.value}
                    onClick={() => setForm(f => ({
                      ...f,
                      procurement_categories: toggleArray(f.procurement_categories, cat.value),
                      service_categories: toggleArray(f.service_categories, cat.value),
                    }))}
                    className={cn(
                      'text-xs px-3 py-1.5 rounded-full border transition-colors',
                      selected
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background hover:bg-accent border-border'
                    )}
                  >
                    {cat.labelCN} / {cat.label}
                  </button>
                )
              })}
            </div>
          </section>

          {/* 游戏类型 */}
          <section>
            <h3 className="text-sm font-medium mb-3 text-muted-foreground uppercase tracking-wide">游戏类型</h3>
            <div className="flex gap-2">
              {GAME_TYPES.map(gt => {
                const selected = form.game_types.includes(gt.value)
                return (
                  <button
                    key={gt.value}
                    onClick={() => setForm(f => ({
                      ...f,
                      game_types: toggleArray(f.game_types, gt.value),
                    }))}
                    className={cn(
                      'text-xs px-3 py-1.5 rounded-full border transition-colors',
                      selected
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background hover:bg-accent border-border'
                    )}
                  >
                    {gt.label}
                  </button>
                )
              })}
            </div>
          </section>

          {/* 联系方式 */}
          <section>
            <h3 className="text-sm font-medium mb-3 text-muted-foreground uppercase tracking-wide">联系方式</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs mb-1 block">邮箱</label>
                <input
                  value={form.contact_email}
                  onChange={e => setForm(f => ({ ...f, contact_email: e.target.value }))}
                  className="w-full text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder="contact@company.com"
                />
              </div>
              <div>
                <label className="text-xs mb-1 block">电话</label>
                <input
                  value={form.contact_phone}
                  onChange={e => setForm(f => ({ ...f, contact_phone: e.target.value }))}
                  className="w-full text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder="+1 234 567 8900"
                />
              </div>
            </div>
          </section>

          {/* 编辑备注 */}
          <section>
            <label className="text-xs font-medium mb-1 block text-muted-foreground uppercase tracking-wide">编辑备注（内部）</label>
            <input
              value={form.manual_edit_note}
              onChange={e => setForm(f => ({ ...f, manual_edit_note: e.target.value }))}
              className="w-full text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
              placeholder="记录修改原因，如：官网更新、标签修正等"
            />
          </section>

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">{error}</p>
          )}
        </div>

        {/* 底部操作 */}
        <div className="flex items-center justify-between p-5 border-t sticky bottom-0 bg-background">
          <p className="text-xs text-muted-foreground">
            保存后此供应商将标记为「手动编辑」，爬虫不再自动覆盖
          </p>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-4 py-2 text-sm border rounded-lg hover:bg-accent">
              取消
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !form.company_name}
              className="flex items-center gap-1.5 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {saving ? '保存中…' : '保存'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
