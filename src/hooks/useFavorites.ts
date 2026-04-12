// useFavorites - 收藏功能 Hook
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase, FavoriteTag } from '@/lib/supabase'

export function useFavorites(userId: string | undefined) {
  return useQuery({
    queryKey: ['favorites', userId],
    queryFn: async () => {
      if (!userId) return []
      const { data, error } = await supabase
        .from('favorites')
        .select('*, supplier:suppliers(*)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
      if (error) throw error
      return (data as FavoriteTag[]) ?? []
    },
    enabled: !!userId,
  })
}

export function useToggleFavorite(userId: string | undefined) {
  const qc = useQueryClient()

  const add = useMutation({
    mutationFn: async ({
      supplierId,
      tag,
      note,
    }: {
      supplierId: string
      tag?: string
      note?: string
    }) => {
      const { error } = await supabase
        .from('favorites')
        .upsert({ user_id: userId, supplier_id: supplierId, tag, note })
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['favorites', userId] }),
  })

  const remove = useMutation({
    mutationFn: async (supplierId: string) => {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', userId!)
        .eq('supplier_id', supplierId)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['favorites', userId] }),
  })

  const updateTag = useMutation({
    mutationFn: async ({
      favoriteId,
      tag,
      note,
    }: {
      favoriteId: string
      tag?: string
      note?: string
    }) => {
      const { error } = await supabase
        .from('favorites')
        .update({ tag, note, updated_at: new Date().toISOString() })
        .eq('id', favoriteId)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['favorites', userId] }),
  })

  return { add, remove, updateTag }
}
