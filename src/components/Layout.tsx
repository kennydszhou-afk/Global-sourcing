// Layout.tsx - 全局布局（顶部导航 + 内容区）
import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useAuth, signOut } from '@/hooks/useAuth'
import {
  Globe,
  Star,
  LayoutDashboard,
  LogOut,
  LogIn,
  Menu,
  X,
} from 'lucide-react'
import { useState } from 'react'

export default function Layout() {
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-background">
      {/* ── 顶部导航 ─────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-[1400px] mx-auto px-4 h-14 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-bold text-lg">
            <Globe className="w-5 h-5 text-primary" />
            <span className="hidden sm:inline">GameSource</span>
            <span className="text-xs text-muted-foreground font-normal hidden sm:inline">
              全球游戏营销供应商平台
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {user && (
              <Link
                to="/favorites"
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-md hover:bg-accent transition-colors"
              >
                <Star className="w-4 h-4" />
                我的收藏
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/admin"
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-md hover:bg-accent transition-colors"
              >
                <LayoutDashboard className="w-4 h-4" />
                管理台
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/bulk"
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-md hover:bg-accent transition-colors"
              >
                批量管理
              </Link>
            )}
            {user ? (
              <button
                onClick={handleSignOut}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-md hover:bg-accent transition-colors"
              >
                <LogOut className="w-4 h-4" />
                退出
              </button>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                <LogIn className="w-4 h-4" />
                登录
              </Link>
            )}
          </nav>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t px-4 py-3 flex flex-col gap-2 bg-background">
            {user && (
              <Link to="/favorites" onClick={() => setMobileOpen(false)} className="py-2 text-sm">
                我的收藏
              </Link>
            )}
            {isAdmin && (
              <Link to="/admin" onClick={() => setMobileOpen(false)} className="py-2 text-sm">
                管理台
              </Link>
            )}
            {user ? (
              <button onClick={handleSignOut} className="text-left py-2 text-sm">
                退出登录
              </button>
            ) : (
              <Link to="/login" onClick={() => setMobileOpen(false)} className="py-2 text-sm">
                登录 / 注册
              </Link>
            )}
          </div>
        )}
      </header>

      {/* ── 内容区 ───────────────────────────────────────────── */}
      <main>
        <Outlet />
      </main>
    </div>
  )
}
