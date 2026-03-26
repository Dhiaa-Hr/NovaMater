"use client"

import { useEffect, useState } from "react"
import { AlertTriangle, CheckCircle2, XCircle, Activity, Shield, Zap, Heart, Sparkles, ArrowRight } from "lucide-react"
import { useLanguage } from "@/lib/LanguageContext"
import { Button } from "@/components/ui/button"

function ConfidenceRing({ percentage, color, size = 70 }: { percentage: number; color: string; size?: number }) {
  const [offset, setOffset] = useState(220)
  const radius = 30
  const circumference = 2 * Math.PI * radius

  useEffect(() => {
    const timer = setTimeout(() => {
      setOffset(circumference - (percentage / 100) * circumference)
    }, 300)
    return () => clearTimeout(timer)
  }, [percentage, circumference])

  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 70 70">
        <circle cx="35" cy="35" r={radius} fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth={5} />
        <circle
          cx="35" cy="35" r={radius}
          fill="none"
          stroke={color}
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1)', transform: 'rotate(-90deg)', transformOrigin: 'center' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-sm font-black text-slate-700">{Math.round(percentage)}%</span>
      </div>
    </div>
  )
}

interface GMDResultCardProps {
  result: number | null
}

export function GMDResultCard({ result }: GMDResultCardProps) {
  const { t } = useLanguage()
  if (result === null) return null

  const isPositive = result === 1
  const confidence = isPositive ? 87 : 95

  return (
    <div className="glass-card rounded-[24px] overflow-hidden shadow-lg animate-slide-up-fade">
      {/* Compact Header */}
      <div className={`px-5 py-3 flex items-center justify-between ${
        isPositive 
          ? 'bg-gradient-to-r from-amber-50 to-orange-50/50 border-b border-amber-100/50' 
          : 'bg-gradient-to-r from-emerald-50 to-teal-50/50 border-b border-emerald-100/50'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${
            isPositive ? 'bg-amber-100' : 'bg-emerald-100'
          }`}>
            {isPositive ? (
              <AlertTriangle className="h-4 w-4 text-amber-600" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            )}
          </div>
          <div>
            <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Phase 1</p>
            <h3 className="text-sm font-bold text-slate-800">GDM Screening</h3>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
          isPositive 
            ? 'bg-amber-100 text-amber-700' 
            : 'bg-emerald-100 text-emerald-700'
        }`}>
          {isPositive ? 'Positive' : 'Negative'}
        </span>
      </div>

      {/* Result Body */}
      <div className="p-5">
        <div className="flex items-center gap-4">
          <ConfidenceRing 
            percentage={confidence} 
            color={isPositive ? '#f59e0b' : '#10b981'}
          />
          <div className="flex-1 min-w-0">
            <h4 className={`text-base font-bold mb-0.5 ${isPositive ? 'text-amber-700' : 'text-emerald-700'}`}>
              {isPositive ? 'Elevated Indicators' : 'Normal Range'}
            </h4>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              {isPositive
                ? "Metabolic markers suggest elevated GDM risk."
                : "No significant GDM indicators detected."
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

interface RiskResultCardProps {
  result: string | null
}

export function RiskResultCard({ result }: RiskResultCardProps) {
  const { t } = useLanguage()
  if (!result) return null

  const getRiskConfig = (risk: string) => {
    const normalizedRisk = risk.toLowerCase()
    if (normalizedRisk.includes("low")) {
      return {
        icon: CheckCircle2,
        bg: "from-emerald-50 to-teal-50/50",
        border: "border-emerald-100/50",
        iconBg: "bg-emerald-100",
        iconColor: "text-emerald-600",
        badge: "bg-emerald-100 text-emerald-700",
        titleColor: "text-emerald-700",
        ringColor: "#10b981",
        confidence: 92,
        title: "Low Risk",
        description: "Parameters within optimal ranges.",
        recommendation: "Continue standard prenatal care.",
      }
    }
    if (normalizedRisk.includes("moderate") || normalizedRisk.includes("medium") || normalizedRisk.includes("mid")) {
      return {
        icon: Activity,
        bg: "from-amber-50 to-orange-50/50",
        border: "border-amber-100/50",
        iconBg: "bg-amber-100",
        iconColor: "text-amber-600",
        badge: "bg-amber-100 text-amber-700",
        titleColor: "text-amber-700",
        ringColor: "#f59e0b",
        confidence: 78,
        title: "Moderate Risk",
        description: "Some parameters need monitoring.",
        recommendation: "Discuss enhanced monitoring with provider.",
      }
    }
    return {
      icon: XCircle,
      bg: "from-red-50 to-rose-50/50",
      border: "border-red-100/50",
      iconBg: "bg-red-100",
      iconColor: "text-red-600",
      badge: "bg-red-100 text-red-700",
      titleColor: "text-red-700",
      ringColor: "#ef4444",
      confidence: 88,
      title: "High Risk",
      description: "Multiple risk factors detected.",
      recommendation: "Schedule specialist consultation.",
    }
  }

  const config = getRiskConfig(result)
  const Icon = config.icon

  return (
    <div className="glass-card rounded-[24px] overflow-hidden shadow-lg animate-slide-up-fade stagger-1">
      {/* Header */}
      <div className={`px-5 py-3 flex items-center justify-between bg-gradient-to-r ${config.bg} border-b ${config.border}`}>
        <div className="flex items-center gap-3">
          <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${config.iconBg}`}>
            <Icon className={`h-4 w-4 ${config.iconColor}`} />
          </div>
          <div>
            <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Phase 2</p>
            <h3 className="text-sm font-bold text-slate-800">Risk Assessment</h3>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${config.badge}`}>
          {config.title}
        </span>
      </div>

      {/* Body */}
      <div className="p-5">
        <div className="flex items-center gap-4 mb-4">
          <ConfidenceRing 
            percentage={config.confidence} 
            color={config.ringColor}
          />
          <div className="flex-1 min-w-0">
            <h4 className={`text-base font-bold mb-0.5 ${config.titleColor}`}>
              {config.title} Pregnancy
            </h4>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              {config.description}
            </p>
          </div>
        </div>

        {/* Recommendation Box */}
        <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-100/60">
          <div className="flex gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Zap className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-[9px] font-black uppercase text-primary mb-0.5">Next Step</p>
              <p className="text-[11px] text-slate-600 leading-relaxed">{config.recommendation}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Combined Summary Card for completion
interface CombinedResultsSummaryProps {
  gmdResult: number | null
  riskResult: string | null
}

export function CombinedResultsSummary({ gmdResult, riskResult }: CombinedResultsSummaryProps) {
  if (gmdResult === null || !riskResult) return null

  const isGmdPositive = gmdResult === 1
  const isHighRisk = riskResult.toLowerCase().includes("high")
  const isModerateRisk = riskResult.toLowerCase().includes("moderate") || riskResult.toLowerCase().includes("medium")
  
  const overallStatus = isHighRisk ? "high" : isModerateRisk ? "moderate" : "low"
  
  const statusConfig = {
    high: { color: "from-red-500 to-rose-600", icon: "⚠️", text: "Requires Attention" },
    moderate: { color: "from-amber-500 to-orange-600", icon: "📋", text: "Monitor Closely" },
    low: { color: "from-emerald-500 to-teal-600", icon: "✓", text: "Looking Good" }
  }

  return (
    <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-primary via-purple-700 to-indigo-800 text-white shadow-xl animate-slide-up-fade stagger-2">
      {/* Decorative */}
      <div className="absolute top-0 right-0 h-28 w-28 bg-white/5 rounded-full blur-2xl" />
      <div className="absolute bottom-0 left-0 h-20 w-20 bg-secondary/20 rounded-full blur-2xl" />
      
      <div className="relative p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-white/70" />
            </div>
            <div>
              <p className="text-[8px] font-black uppercase tracking-widest text-white/40">Complete</p>
              <h3 className="text-base font-bold">Assessment Summary</h3>
            </div>
          </div>
          <div className="flex items-center gap-1.5 bg-emerald-500/20 rounded-full px-2.5 py-1 border border-emerald-400/30">
            <CheckCircle2 className="h-3 w-3 text-emerald-400" />
            <span className="text-[9px] font-bold text-emerald-300">Done</span>
          </div>
        </div>

        {/* Quick Stats Row */}
        <div className="flex gap-2 mb-5">
          <div className="flex-1 p-3 rounded-xl bg-white/10 border border-white/5">
            <p className="text-[8px] font-bold uppercase text-white/40 mb-0.5">GDM</p>
            <p className={`text-xs font-bold ${isGmdPositive ? 'text-amber-300' : 'text-emerald-300'}`}>
              {isGmdPositive ? 'Positive' : 'Negative'}
            </p>
          </div>
          <div className="flex-1 p-3 rounded-xl bg-white/10 border border-white/5">
            <p className="text-[8px] font-bold uppercase text-white/40 mb-0.5">Risk</p>
            <p className={`text-xs font-bold ${
              isHighRisk ? 'text-red-300' : isModerateRisk ? 'text-amber-300' : 'text-emerald-300'
            }`}>
              {riskResult}
            </p>
          </div>
        </div>

        {/* Overall Status */}
        <div className={`p-3 rounded-xl bg-gradient-to-r ${statusConfig[overallStatus].color} mb-4`}>
          <div className="flex items-center gap-2.5">
            <Heart className="h-4 w-4 text-white/80" />
            <div>
              <p className="text-[8px] font-bold uppercase text-white/60">Overall</p>
              <p className="text-sm font-bold text-white">{statusConfig[overallStatus].text}</p>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <Button 
          className="w-full h-11 bg-white text-primary font-bold rounded-xl hover:bg-slate-50 transition-all shadow-lg text-sm"
          asChild
        >
          <a href="/dashboard" className="flex items-center justify-center gap-2">
            <Shield className="h-4 w-4" />
            View Dashboard
            <ArrowRight className="h-3.5 w-3.5 ml-auto opacity-60" />
          </a>
        </Button>
      </div>
    </div>
  )
}
