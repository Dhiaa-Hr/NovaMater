"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/lib/LanguageContext"
import { LogOut, User } from "lucide-react"

export function Header() {
  const pathname = usePathname()
  const router = useRouter()
  const { language, setLanguage, t } = useLanguage()
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("access_token")
      setIsAuthenticated(!!token)
    }
  }, [])

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("access_token")
      setIsAuthenticated(false)
      router.push("/")
    }
  }

  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-background-dark/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <Link href="/" className="flex items-center gap-2 group transition-transform hover:scale-105">
            <span className="material-symbols-rounded text-primary text-4xl">favorite</span>
            <span className="font-display font-bold text-2xl tracking-tight text-slate-800 dark:text-white">
              Nova<span className="text-primary">Mater</span>
            </span>
          </Link>

          <div className="hidden md:flex space-x-8">
            <Link
              href="/"
              className={cn(
                "font-bold transition-all text-sm uppercase tracking-wider",
                pathname === "/" 
                  ? "text-primary border-b-2 border-primary" 
                  : "text-slate-500 dark:text-slate-400 hover:text-primary dark:hover:text-primary"
              )}
            >
              {t('header.overview') || 'Platform'}
            </Link>
            <Link
              href="/predict"
              className={cn(
                "font-bold transition-all text-sm uppercase tracking-wider",
                pathname === "/predict" 
                  ? "text-primary border-b-2 border-primary" 
                  : "text-slate-500 dark:text-slate-400 hover:text-primary dark:hover:text-primary"
              )}
            >
              {t('header.diagnostics') || 'Assessment'}
            </Link>
            <Link
              href="/dashboard"
              className={cn(
                "font-bold transition-all text-sm uppercase tracking-wider",
                pathname === "/dashboard" 
                  ? "text-primary border-b-2 border-primary" 
                  : "text-slate-500 dark:text-slate-400 hover:text-primary dark:hover:text-primary"
              )}
            >
              {t('header.dashboard') || 'Dashboard'}
            </Link>
            <Link
              href="/docs"
              className={cn(
                "font-bold transition-all text-sm uppercase tracking-wider",
                pathname === "/docs" 
                  ? "text-primary border-b-2 border-primary" 
                  : "text-slate-500 dark:text-slate-400 hover:text-primary dark:hover:text-primary"
              )}
            >
              {t('header.docs') || 'Docs'}
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-3 pr-4 border-r border-slate-100 dark:border-slate-800">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="bg-transparent border-none text-xs font-black focus:outline-none cursor-pointer text-slate-500 dark:text-slate-400"
              >
                <option value="en">EN</option>
                <option value="fr">FR</option>
                <option value="ar">AR</option>
              </select>
            </div>

            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link
                  href="/dashboard"
                  className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 px-4 py-2 rounded-xl bg-slate-50 dark:bg-surface-dark border border-slate-100 dark:border-slate-800 transition-all hover:bg-white"
                >
                  <User className="w-3.5 h-3.5" />
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-xs font-bold text-red-500 px-4 py-2 rounded-xl bg-red-50/50 transition-all hover:bg-red-50"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Logout
                </button>
              </div>
            ) : (
              <Link
                href="/auth/login"
                className="px-6 py-2.5 rounded-full font-bold text-white bg-primary shadow-lg shadow-primary/20 transition-all transform hover:scale-105 active:scale-95 text-sm"
              >
                {t('header.sign_in') || 'Patient Login'}
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}