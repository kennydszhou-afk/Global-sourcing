// useAuth - 用户认证 Hook（全局缓存版，避免重复请求）
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import type { User, Session } from '@supabase/supabase-js'

interface AuthState {
  user: User | null
  session: Session | null
  isAdmin: boolean
  loading: boolean
}

// ── 全局单例状态 ──────────────────────────────────────────────
let cachedState: AuthState = {
  user: null,
  session: null,
  isAdmin: false,
  loading: true,
}
const subscribers: Array<(s: AuthState) => void> = []

function notify(newState: AuthState) {
  cachedState = newState
  subscribers.forEach((cb) => cb(newState))
}

// 全局仅初始化一次
let initialized = false

async function initialize() {
  if (initialized) return
  initialized = true

  // 获取当前会话
  const { data: { session } } = await supabase.auth.getSession()
  if (session?.user) {
    const isAdmin = await checkAdminRole(session.user.id)
    notify({ user: session.user, session, isAdmin, loading: false })
  } else {
    notify({ user: null, session: null, isAdmin: false, loading: false })
  }

  // 监听认证变化（仅一次）
  supabase.auth.onAuthStateChange(async (_event, session) => {
    if (session?.user) {
      // 只在用户ID变化时才查admin（避免token刷新触发无效查询）
      const needRecheck = cachedState.user?.id !== session.user.id
      const isAdmin = needRecheck
        ? await checkAdminRole(session.user.id)
        : cachedState.isAdmin
      notify({ user: session.user, session, isAdmin, loading: false })
    } else {
      notify({ user: null, session: null, isAdmin: false, loading: false })
    }
  })
}

async function checkAdminRole(userId: string): Promise<boolean> {
  try {
    const { data } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('user_id', userId)
      .single()
    return data?.role === 'admin'
  } catch {
    return false
  }
}

// ── Hook ──────────────────────────────────────────────────────
export function useAuth() {
  const [state, setState] = useState<AuthState>(cachedState)

  useEffect(() => {
    // 首次使用时初始化全局监听
    initialize()

    // 订阅全局状态变化
    subscribers.push(setState)
    return () => {
      const idx = subscribers.indexOf(setState)
      if (idx >= 0) subscribers.splice(idx, 1)
    }
  }, [])

  return state
}

export async function signIn(email: string, password: string) {
  return supabase.auth.signInWithPassword({ email, password })
}

export async function signUp(email: string, password: string) {
  return supabase.auth.signUp({ email, password })
}

export async function signOut() {
  return supabase.auth.signOut()
}
