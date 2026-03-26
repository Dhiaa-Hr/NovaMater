"use client"

import React, { useState, useEffect, useMemo, useCallback } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import Image from "next/image"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { ChatBot } from "@/components/chatbot"
import { usePrediction, PredictionHistoryItem } from "@/lib/PredictionContext"
import {
  Activity,
  History,
  Heart,
  TrendingUp,
  TrendingDown,
  Target,
  Baby,
  Apple,
  Dumbbell,
  Moon,
  Sun,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Calendar,
  Zap,
  Shield,
  BarChart3,
  Brain,
  Trash2,
  LogIn,
  Loader2,
  Cloud,
  CloudOff
} from "lucide-react"
import { BackgroundPaths } from "@/components/ui/background-paths"

// Animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 }
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 }
  }
}

const scaleIn = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1 }
}

const slideInLeft = {
  hidden: { opacity: 0, x: -40 },
  visible: { opacity: 1, x: 0 }
}

const slideInRight = {
  hidden: { opacity: 0, x: 40 },
  visible: { opacity: 1, x: 0 }
}

// MongoDB history item type
interface DBHistoryItem {
  id: string
  date: string
  age: number
  bmi: number
  gmdResult: number
  riskResult: string
}

// Simple BMI Chart Component
function BMIChart({ data }: { data: { date: string; bmi: number }[] }) {
  if (data.length === 0) return null
  
  const maxBmi = Math.max(...data.map(d => d.bmi), 30)
  const minBmi = Math.min(...data.map(d => d.bmi), 18)
  const range = maxBmi - minBmi || 10
  
  return (
    <div className="h-32 flex items-end gap-1 px-2">
      {data.slice(-10).map((item, i) => {
        const height = ((item.bmi - minBmi) / range) * 100
        const isHealthy = item.bmi >= 18.5 && item.bmi < 25
        const isOverweight = item.bmi >= 25 && item.bmi < 30
        
        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <div 
              className={`w-full rounded-t-lg transition-all ${
                isHealthy ? 'bg-emerald-400' : isOverweight ? 'bg-amber-400' : 'bg-red-400'
              }`}
              style={{ height: `${Math.max(height, 10)}%` }}
              title={`BMI: ${item.bmi.toFixed(1)} - ${new Date(item.date).toLocaleDateString()}`}
            />
            <span className="text-[8px] text-slate-400 truncate w-full text-center">
              {new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function HealthScoreRing({ score }: { score: number }) {
  const [offset, setOffset] = useState(251.2)
  const radius = 52
  const circumference = 2 * Math.PI * radius

  useEffect(() => {
    const timer = setTimeout(() => {
      setOffset(circumference - (score / 100) * circumference)
    }, 500)
    return () => clearTimeout(timer)
  }, [score, circumference])

  const getColor = () => {
    if (score >= 75) return '#10b981'
    if (score >= 50) return '#f59e0b'
    return '#ef4444'
  }

  return (
    <div className="relative" style={{ width: 140, height: 140 }}>
      <svg className="confidence-ring" width={140} height={140} viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={8} />
        <circle
          cx="60" cy="60" r={radius}
          fill="none"
          stroke={getColor()}
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-black text-white">{score}%</span>
        <span className="text-[10px] font-bold text-white/50 uppercase tracking-widest">Score</span>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { history: localHistory, clearHistory: clearLocalHistory, gmdResult, riskResult } = usePrediction()
  const [currentTime, setCurrentTime] = useState(new Date())
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [dbHistory, setDbHistory] = useState<DBHistoryItem[]>([])
  const router = useRouter()

  // Check login status and fetch data from MongoDB
  useEffect(() => {
    const checkAuthAndFetch = async () => {
      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null
      
      if (token) {
        setIsLoggedIn(true)
        try {
          const response = await fetch("http://localhost:8000/dashboard/history", {
            headers: { "Authorization": `Bearer ${token}` }
          })
          if (response.ok) {
            const data = await response.json()
            setDbHistory(data.history || [])
          } else if (response.status === 401) {
            // Token expired or invalid
            localStorage.removeItem("access_token")
            setIsLoggedIn(false)
          }
        } catch (err) {
          console.error("Failed to fetch history:", err)
        }
      } else {
        setIsLoggedIn(false)
      }
      setIsLoading(false)
    }

    checkAuthAndFetch()
  }, [])

  // Refresh data after predictions
  const refreshHistory = useCallback(async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null
    if (token) {
      try {
        const response = await fetch("http://localhost:8000/dashboard/history", {
          headers: { "Authorization": `Bearer ${token}` }
        })
        if (response.ok) {
          const data = await response.json()
          setDbHistory(data.history || [])
        }
      } catch (err) {
        console.error("Failed to refresh history:", err)
      }
    }
  }, [])

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // Convert DB history to match local history format
  const history: PredictionHistoryItem[] = useMemo(() => {
    if (isLoggedIn && dbHistory.length > 0) {
      return dbHistory.map(item => ({
        id: item.id,
        date: item.date,
        age: item.age,
        bmi: item.bmi,
        gmdResult: item.gmdResult,
        riskResult: item.riskResult
      }))
    }
    return localHistory
  }, [isLoggedIn, dbHistory, localHistory])

  // Clear history handler
  const handleClearHistory = async () => {
    if (!confirm('Clear all history? This cannot be undone.')) return

    if (isLoggedIn) {
      const token = localStorage.getItem("access_token")
      try {
        await fetch("http://localhost:8000/dashboard/history", {
          method: "DELETE",
          headers: { "Authorization": `Bearer ${token}` }
        })
        setDbHistory([])
      } catch (err) {
        console.error("Failed to clear history:", err)
      }
    } else {
      clearLocalHistory()
    }
  }

  // Compute statistics from local history
  const stats = useMemo(() => {
    if (history.length === 0) {
      return {
        totalAssessments: 0,
        healthyCount: 0,
        highRiskCount: 0,
        averageBmi: 0,
        averageAge: 0,
        bmiTrend: 'stable' as 'up' | 'down' | 'stable',
        healthScore: 0,
        recentItems: [] as PredictionHistoryItem[]
      }
    }

    const totalAssessments = history.length
    const healthyCount = history.filter(h => h.gmdResult === 0).length
    const highRiskCount = history.filter(h => h.riskResult?.toLowerCase().includes('high')).length
    const averageBmi = history.reduce((sum, h) => sum + h.bmi, 0) / totalAssessments
    const averageAge = history.reduce((sum, h) => sum + h.age, 0) / totalAssessments
    
    // BMI trend (compare last 3 to previous 3)
    let bmiTrend: 'up' | 'down' | 'stable' = 'stable'
    if (history.length >= 2) {
      const recent = history.slice(0, Math.min(3, history.length))
      const earlier = history.slice(Math.min(3, history.length), Math.min(6, history.length))
      if (earlier.length > 0) {
        const recentAvg = recent.reduce((s, h) => s + h.bmi, 0) / recent.length
        const earlierAvg = earlier.reduce((s, h) => s + h.bmi, 0) / earlier.length
        if (recentAvg > earlierAvg + 0.5) bmiTrend = 'up'
        else if (recentAvg < earlierAvg - 0.5) bmiTrend = 'down'
      }
    }

    // Health score based on GDM negative rate and low/medium risk rate
    const lowRiskCount = history.filter(h => h.riskResult?.toLowerCase().includes('low')).length
    const healthScore = Math.round(((healthyCount + lowRiskCount) / (totalAssessments * 2)) * 100)

    return {
      totalAssessments,
      healthyCount,
      highRiskCount,
      averageBmi,
      averageAge,
      bmiTrend,
      healthScore: Math.min(healthScore, 100),
      recentItems: history.slice(0, 6)
    }
  }, [history])

  // Personalized insights based on data
  const insights = useMemo(() => {
    const tips: { icon: typeof Apple; text: string; desc: string; color: string; shadow: string }[] = []
    
    if (stats.averageBmi > 25) {
      tips.push({
        icon: Apple,
        text: "Focus on balanced nutrition",
        desc: "Your BMI suggests watching calorie intake",
        color: "from-orange-500 to-red-600",
        shadow: "shadow-orange-500/20"
      })
    } else {
      tips.push({
        icon: Apple,
        text: "Great nutrition habits!",
        desc: "Keep up the healthy eating",
        color: "from-emerald-500 to-teal-600",
        shadow: "shadow-emerald-500/20"
      })
    }

    if (stats.highRiskCount > 0) {
      tips.push({
        icon: Heart,
        text: "Regular monitoring important",
        desc: "Keep up with prenatal checkups",
        color: "from-rose-500 to-pink-600",
        shadow: "shadow-rose-500/20"
      })
    }

    tips.push({
      icon: Dumbbell,
      text: "30min prenatal activity",
      desc: "Light walking or swimming",
      color: "from-blue-500 to-indigo-600",
      shadow: "shadow-blue-500/20"
    })

    tips.push({
      icon: Moon,
      text: "Quality sleep matters",
      desc: "Aim for 7-9 hours nightly",
      color: "from-purple-500 to-violet-600",
      shadow: "shadow-purple-500/20"
    })

    return tips
  }, [stats])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const getGreeting = () => {
    const hour = currentTime.getHours()
    if (hour < 12) return "Good morning"
    if (hour < 17) return "Good afternoon"
    return "Good evening"
  }

  const getGreetingIcon = () => {
    const hour = currentTime.getHours()
    if (hour < 17) return Sun
    return Moon
  }

  const GreetingIcon = getGreetingIcon()

  const bmiChartData = useMemo(() => {
    return history.slice().reverse().map(h => ({
      date: h.date,
      bmi: h.bmi
    }))
  }, [history])

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen relative bg-white">
        <Header />
        <main className="relative z-10 h-full">
          <BackgroundPaths backgroundOnly={true} variant="dark-purple">
            <div className="container mx-auto px-4 py-20 flex flex-col items-center justify-center min-h-[60vh]">
              <Loader2 className="h-12 w-12 text-purple-300 animate-spin mb-4" />
              <p className="text-purple-200/60 font-medium">Loading your dashboard...</p>
            </div>
          </BackgroundPaths>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen relative bg-white">
      <Header />

      <main className="relative z-10 h-full">
        <BackgroundPaths backgroundOnly={true} variant="dark-purple">
          <div className="container mx-auto px-4 py-20">
            
            {/* Header / Greeting */}
            <motion.div 
              className="mb-14 text-center"
              initial="hidden"
              animate="visible"
              variants={staggerContainer}
            >
              <motion.div 
                variants={fadeInUp}
                className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md rounded-full px-6 py-2.5 mb-6 border border-white/10"
              >
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <GreetingIcon className="w-4 h-4 text-amber-300" />
                </motion.div>
                <span className="text-sm font-bold text-purple-200 uppercase tracking-widest">{getGreeting()}</span>
              </motion.div>
              
              <h1 className="text-5xl md:text-7xl font-display font-bold mb-4 tracking-tight overflow-hidden">
                <span className="inline-flex">
                  {["Y", "o", "u", "r", " ", "H", "e", "a", "l", "t", "h", " "].map((letter, i) => (
                    <motion.span
                      key={i}
                      initial={{ y: 100, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{
                        delay: i * 0.04,
                        type: "spring",
                        stiffness: 150,
                        damping: 25
                      }}
                      className="text-white inline-block"
                    >
                      {letter === " " ? "\u00A0" : letter}
                    </motion.span>
                  ))}
                </span>
                <span className="inline-flex bg-gradient-to-r from-purple-300 via-pink-300 to-teal-300 bg-clip-text text-transparent italic">
                  {["D", "a", "s", "h", "b", "o", "a", "r", "d"].map((letter, i) => (
                    <motion.span
                      key={i}
                      initial={{ y: 100, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{
                        delay: 0.48 + i * 0.04,
                        type: "spring",
                        stiffness: 150,
                        damping: 25
                      }}
                      className="inline-block"
                    >
                      {letter}
                    </motion.span>
                  ))}
                </span>
              </h1>
              
              <motion.p 
                variants={fadeInUp}
                className="text-lg text-purple-200/50 max-w-2xl mx-auto font-light"
              >
                Track your maternal health journey with AI-powered insights from your assessment history.
              </motion.p>
              
              {/* Sync Status Banner */}
              {!isLoading && (
                <motion.div 
                  className="mt-6"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.8 }}
                >
                  {isLoggedIn ? (
                    <div className="inline-flex items-center gap-2 bg-emerald-500/20 backdrop-blur-md rounded-full px-5 py-2 border border-emerald-500/30">
                      <Cloud className="w-4 h-4 text-emerald-400" />
                      <span className="text-sm font-semibold text-emerald-300">Synced to your account</span>
                      <span className="text-xs text-emerald-400/60">• {dbHistory.length} records saved</span>
                    </div>
                  ) : (
                    <div className="inline-flex flex-col sm:flex-row items-center gap-3 bg-amber-500/10 backdrop-blur-md rounded-2xl px-6 py-4 border border-amber-500/20">
                      <div className="flex items-center gap-2">
                        <CloudOff className="w-4 h-4 text-amber-400" />
                        <span className="text-sm font-semibold text-amber-300">Local mode - data not saved to cloud</span>
                      </div>
                      <Button 
                        size="sm" 
                        className="bg-white/20 hover:bg-white/30 text-white rounded-full px-4 h-8 font-semibold text-xs border border-white/10"
                        onClick={() => router.push('/auth/login')}
                      >
                        <LogIn className="w-3 h-3 mr-1.5" />
                        Sign in to save
                      </Button>
                    </div>
                  )}
                </motion.div>
              )}
            </motion.div>

            {/* Main Content Grid */}
            <div className="max-w-7xl mx-auto grid lg:grid-cols-3 gap-8">
              
              {/* Left Side */}
              <motion.div 
                className="lg:col-span-2 space-y-8"
                initial="hidden"
                animate="visible"
                variants={staggerContainer}
              >
                
                {/* Health Score Card */}
                <motion.div 
                  className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-primary via-purple-700 to-indigo-800 shadow-2xl shadow-primary/20"
                  variants={fadeInUp}
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.3 }}
                >
                  <motion.div 
                    className="absolute top-0 right-0 h-48 w-48 bg-white/5 rounded-full blur-3xl"
                    animate={{ x: [0, 20, 0], y: [0, -10, 0] }}
                    transition={{ duration: 8, repeat: Infinity }}
                  />
                  <motion.div 
                    className="absolute bottom-0 left-0 h-40 w-40 bg-secondary/10 rounded-full blur-3xl"
                    animate={{ x: [0, -15, 0], y: [0, 10, 0] }}
                    transition={{ duration: 6, repeat: Infinity }}
                  />
                  <div className="relative p-10 flex items-center gap-10">
                    <HealthScoreRing score={stats.healthScore} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Shield className="h-4 w-4 text-white/40" />
                        <p className="text-[10px] font-black uppercase tracking-[0.15em] text-white/40">Health Reliability</p>
                      </div>
                      <h2 className="text-2xl font-bold text-white mb-2">Overall Health Score</h2>
                      <p className="text-white/40 text-sm leading-relaxed">
                        {stats.totalAssessments === 0 
                          ? "Complete your first assessment to see your health score."
                          : `Based on ${stats.totalAssessments} assessment${stats.totalAssessments > 1 ? 's' : ''}. ${stats.healthyCount} showed no GDM indicators.`
                        }
                      </p>
                    </div>
                  </div>
                </motion.div>

                {/* Stats Row */}
                <motion.div 
                  className="grid sm:grid-cols-4 gap-4"
                  variants={staggerContainer}
                >
                  {[
                    { icon: BarChart3, value: stats.totalAssessments, label: "Assessments", gradient: "from-rose-500 to-pink-600", shadow: "shadow-rose-500/20" },
                    { icon: CheckCircle2, value: stats.healthyCount, label: "GDM Negative", gradient: "from-emerald-500 to-teal-600", shadow: "shadow-emerald-500/20" },
                    { icon: AlertTriangle, value: stats.highRiskCount, label: "High Risk", gradient: "from-amber-500 to-orange-600", shadow: "shadow-amber-500/20" },
                    { icon: Target, value: stats.averageBmi > 0 ? stats.averageBmi.toFixed(1) : "—", label: "Avg. BMI", gradient: "from-sky-500 to-blue-600", shadow: "shadow-sky-500/20" },
                  ].map((stat, i) => (
                    <motion.div 
                      key={i} 
                      className="glass-card rounded-[24px] p-6 shadow-xl group cursor-default"
                      variants={scaleIn}
                      whileHover={{ y: -8, boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)" }}
                      transition={{ duration: 0.2 }}
                    >
                      <motion.div 
                        className={`h-11 w-11 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center mb-4 shadow-lg ${stat.shadow}`}
                        whileHover={{ scale: 1.2, rotate: [0, -5, 5, 0] }}
                        transition={{ duration: 0.3 }}
                      >
                        <stat.icon className="h-5 w-5 text-white" />
                      </motion.div>
                      <motion.div 
                        className="text-3xl font-black text-slate-800"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 + i * 0.1 }}
                      >
                        {stat.value}
                      </motion.div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{stat.label}</div>
                    </motion.div>
                  ))}
                </motion.div>

                {/* BMI Trend Chart */}
                <AnimatePresence>
                  {history.length > 1 && (
                    <motion.div 
                      className="glass-card rounded-[28px] p-6 shadow-xl"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <motion.div 
                            className="h-9 w-9 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-teal-500/20"
                            whileHover={{ rotate: 360 }}
                            transition={{ duration: 0.5 }}
                          >
                            {stats.bmiTrend === 'up' ? <TrendingUp className="h-4 w-4 text-white" /> : 
                             stats.bmiTrend === 'down' ? <TrendingDown className="h-4 w-4 text-white" /> :
                             <Activity className="h-4 w-4 text-white" />}
                          </motion.div>
                          <div>
                            <h3 className="text-lg font-bold text-slate-800">BMI Trend</h3>
                          <p className="text-xs text-slate-400">
                            {stats.bmiTrend === 'up' ? 'Trending upward' : 
                             stats.bmiTrend === 'down' ? 'Trending downward' : 'Stable'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-black text-slate-800">{stats.averageBmi.toFixed(1)}</div>
                        <div className="text-[10px] text-slate-400 uppercase tracking-wide">Average</div>
                      </div>
                    </div>
                    <BMIChart data={bmiChartData} />
                    <div className="flex justify-center gap-4 mt-3 text-[10px]">
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400"></span> Normal (18.5-25)</span>
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400"></span> Overweight (25-30)</span>
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400"></span> Obese (30+)</span>
                    </div>
                  </motion.div>
                )}
                </AnimatePresence>

                {/* History List */}
                <motion.div 
                  className="space-y-5"
                  variants={fadeInUp}
                >
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-3">
                      <motion.div 
                        className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20"
                        whileHover={{ rotate: 360 }}
                        transition={{ duration: 0.5 }}
                      >
                        <History className="h-4 w-4 text-white" />
                      </motion.div>
                      <h3 className="text-xl font-bold text-slate-800">Assessment History</h3>
                    </div>
                    {history.length > 0 && (
                      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-slate-400 hover:text-red-500"
                          onClick={handleClearHistory}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Clear
                        </Button>
                      </motion.div>
                    )}
                  </div>
                  
                  <AnimatePresence mode="wait">
                    {history.length === 0 ? (
                      <motion.div 
                        key="empty"
                        className="glass-card rounded-[32px] p-16 text-center"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        <motion.div 
                          className="h-20 w-20 mx-auto rounded-full bg-slate-50 flex items-center justify-center mb-6 overflow-hidden"
                          animate={{ rotate: [0, 5, -5, 0] }}
                          transition={{ duration: 3, repeat: Infinity }}
                        >
                          <Image 
                            src="/images/medical-chart.svg" 
                            alt="No data" 
                            width={50} 
                            height={50}
                            className="opacity-50"
                          />
                        </motion.div>
                        <p className="text-slate-400 font-bold mb-2">No assessments yet</p>
                        <p className="text-sm text-slate-300 mb-6">Complete your first assessment to start tracking your health journey.</p>
                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                          <Button className="rounded-full px-8 bg-gradient-to-r from-primary to-secondary text-white font-bold shadow-lg shadow-primary/20" asChild>
                            <a href="/predict" className="flex items-center gap-2">
                              Start Prediction
                              <ArrowRight className="h-4 w-4" />
                            </a>
                          </Button>
                        </motion.div>
                      </motion.div>
                    ) : (
                      <motion.div 
                        key="history"
                        className="grid sm:grid-cols-2 gap-4"
                        initial="hidden"
                        animate="visible"
                        variants={staggerContainer}
                      >
                        {stats.recentItems.map((item, index) => (
                          <motion.div 
                            key={item.id} 
                            className="glass-card rounded-[24px] p-6 shadow-lg group cursor-default"
                            variants={scaleIn}
                            whileHover={{ y: -5, boxShadow: "0 20px 40px -12px rgba(0, 0, 0, 0.15)" }}
                          >
                            <div className="flex justify-between items-center mb-5">
                              <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                <Calendar className="h-3.5 w-3.5" />
                                {formatDate(item.date)}
                              </div>
                              <motion.div 
                                className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wide ${
                                  item.riskResult?.toLowerCase().includes('high') ? 'bg-red-50 text-red-600 border border-red-100' : 
                                  item.riskResult?.toLowerCase().includes('medium') || item.riskResult?.toLowerCase().includes('moderate') ? 'bg-amber-50 text-amber-600 border border-amber-100' : 
                                  'bg-emerald-50 text-emerald-600 border border-emerald-100'
                                }`}
                                whileHover={{ scale: 1.1 }}
                              >
                                {item.riskResult || 'Unknown'}
                              </motion.div>
                            </div>
                            <div className="space-y-3">
                              <div className="flex justify-between items-center py-2 border-b border-slate-50">
                                <span className="text-xs text-slate-400 font-semibold">GDM Status</span>
                                <span className={`text-xs font-black px-2 py-1 rounded-lg ${item.gmdResult === 1 ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                                  {item.gmdResult === 1 ? 'Positive' : 'Negative'}
                                </span>
                              </div>
                              <div className="flex justify-between items-center py-2 border-b border-slate-50">
                                <span className="text-xs text-slate-400 font-semibold">BMI</span>
                                <span className="text-sm font-black text-slate-700">{item.bmi.toFixed(1)}</span>
                              </div>
                              <div className="flex justify-between items-center py-2">
                                <span className="text-xs text-slate-400 font-semibold">Age</span>
                                <span className="text-sm font-black text-slate-700">{item.age} years</span>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </motion.div>

              {/* Sidebar */}
              <motion.div 
                className="space-y-6"
                initial="hidden"
                animate="visible"
                variants={slideInRight}
                transition={{ delay: 0.3 }}
              >
                
                {/* Current Status (if has recent prediction) */}
                <AnimatePresence>
                  {(gmdResult !== null || riskResult) && (
                    <motion.div 
                      className="glass-card rounded-[28px] shadow-xl overflow-hidden"
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 50 }}
                    >
                      <div className="p-6 border-b border-slate-100/60 bg-gradient-to-r from-primary/5 to-secondary/5">
                        <div className="flex items-center gap-3">
                          <motion.div 
                            className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg"
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                          >
                            <Brain className="h-4 w-4 text-white" />
                          </motion.div>
                          <h4 className="text-base font-bold text-slate-800">Current Prediction</h4>
                        </div>
                      </div>
                      <div className="p-5 space-y-3">
                        {gmdResult !== null && (
                        <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50">
                          <span className="text-sm text-slate-600">GDM Screening</span>
                          <span className={`text-sm font-bold ${gmdResult === 1 ? 'text-red-600' : 'text-emerald-600'}`}>
                            {gmdResult === 1 ? 'Positive' : 'Negative'}
                          </span>
                        </div>
                        )}
                        {riskResult && (
                          <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50">
                            <span className="text-sm text-slate-600">Risk Level</span>
                            <span className={`text-sm font-bold ${
                              riskResult.toLowerCase().includes('high') ? 'text-red-600' :
                              riskResult.toLowerCase().includes('medium') ? 'text-amber-600' : 'text-emerald-600'
                            }`}>
                              {riskResult}
                            </span>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Health Guidance */}
                <motion.div 
                  className="glass-card rounded-[28px] shadow-xl overflow-hidden"
                  variants={fadeInUp}
                  whileHover={{ y: -3 }}
                >
                  <div className="p-7 border-b border-slate-100/60">
                    <div className="flex items-center gap-3">
                      <motion.div 
                        className="h-9 w-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20"
                        animate={{ rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 3, repeat: Infinity }}
                      >
                        <Sparkles className="h-4 w-4 text-white" />
                      </motion.div>
                      <h4 className="text-base font-bold text-slate-800">Personalized Tips</h4>
                    </div>
                  </div>
                  <div className="p-5 space-y-3">
                    {insights.map((tip, i) => (
                      <motion.div 
                        key={i} 
                        className="flex items-center gap-4 p-4 rounded-2xl bg-white/50 border border-slate-100/60 hover:border-primary/20 transition-all group cursor-default"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + i * 0.1 }}
                        whileHover={{ x: 5, backgroundColor: "rgba(168, 139, 250, 0.05)" }}
                      >
                        <motion.div 
                          className={`h-10 w-10 rounded-xl bg-gradient-to-br ${tip.color} flex items-center justify-center shadow-md ${tip.shadow} flex-shrink-0`}
                          whileHover={{ scale: 1.2, rotate: 5 }}
                        >
                          <tip.icon className="h-4 w-4 text-white" />
                        </motion.div>
                        <div className="min-w-0">
                          <span className="text-sm font-bold text-slate-700 block">{tip.text}</span>
                          <span className="text-[11px] text-slate-400">{tip.desc}</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>

                {/* Quick Action Card */}
                <motion.div 
                  className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-primary via-purple-700 to-indigo-800 shadow-2xl shadow-primary/20"
                  variants={fadeInUp}
                  whileHover={{ scale: 1.02 }}
                >
                  <motion.div 
                    className="absolute top-0 right-0 h-32 w-32 bg-white/5 rounded-full blur-3xl"
                    animate={{ x: [0, 15, 0], y: [0, -10, 0] }}
                    transition={{ duration: 5, repeat: Infinity }}
                  />
                  <motion.div 
                    className="absolute bottom-0 left-0 h-24 w-24 bg-secondary/10 rounded-full blur-3xl"
                    animate={{ x: [0, -10, 0], y: [0, 8, 0] }}
                    transition={{ duration: 4, repeat: Infinity }}
                  />
                  <div className="relative p-8 text-center space-y-5">
                    <motion.div 
                      className="h-14 w-14 mx-auto rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/10 overflow-hidden"
                      whileHover={{ rotate: [0, -10, 10, 0] }}
                      transition={{ duration: 0.5 }}
                    >
                      <Image 
                        src="/images/baby-icon.svg" 
                        alt="Baby" 
                        width={40} 
                        height={40}
                        className="opacity-80"
                      />
                    </motion.div>
                    <div>
                      <h4 className="text-xl font-bold text-white mb-1">Ready for Assessment?</h4>
                      <p className="text-white/40 text-sm">Get AI-powered predictions for GDM and pregnancy risk.</p>
                    </div>
                    <motion.div whileHover={{ scale: 1.05, y: -3 }} whileTap={{ scale: 0.95 }}>
                      <Button className="w-full bg-white text-primary rounded-2xl font-bold hover:bg-slate-50 transition-all shadow-lg h-12" asChild>
                        <a href="/predict" className="flex items-center justify-center gap-2">
                          <Zap className="h-4 w-4" />
                          New Assessment
                        </a>
                      </Button>
                    </motion.div>
                  </div>
                </motion.div>

                {/* Live clock */}
                <motion.div 
                  className="glass-card rounded-[24px] p-6 text-center"
                  variants={fadeInUp}
                >
                  <p className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-400 mb-2">Current Time</p>
                  <motion.p 
                    className="text-2xl font-black text-slate-800 font-mono"
                    key={currentTime.toISOString()}
                    initial={{ opacity: 0.5 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </motion.p>
                  <p className="text-xs text-slate-400 mt-1">{currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </motion.div>
              </motion.div>

            </div>
          </div>
        </BackgroundPaths>
      </main>
      
      {/* Chatbot */}
      <ChatBot />
    </div>
  )
}
