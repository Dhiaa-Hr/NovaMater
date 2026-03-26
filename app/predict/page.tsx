"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Header } from "@/components/header"
import { GMDPredictionForm } from "@/components/gmd-prediction-form"
import { RiskPredictionForm } from "@/components/risk-prediction-form"
import { GMDResultCard, RiskResultCard, CombinedResultsSummary } from "@/components/prediction-results"
import { Button } from "@/components/ui/button"
import { RotateCcw, CheckCircle2, Sparkles, Activity, ArrowRight, Shield, Beaker, Heart, Zap } from "lucide-react"
import Image from "next/image"
import { usePrediction } from "@/lib/PredictionContext"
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
    transition: { staggerChildren: 0.1, delayChildren: 0.2 }
  }
}

const scaleIn = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1 }
}

const slideInLeft = {
  hidden: { opacity: 0, x: -50 },
  visible: { opacity: 1, x: 0 }
}

const slideInRight = {
  hidden: { opacity: 0, x: 50 },
  visible: { opacity: 1, x: 0 }
}

export default function PredictPage() {
  const {
    gmdResult, setGmdResult,
    riskResult, setRiskResult,
    age, setAge,
    bmi, setBmi,
    saveToHistory,
    resetPredictions
  } = usePrediction()
  const [hasToken, setHasToken] = useState(false)
  
  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("access_token")
      setHasToken(!!token)
    }
  }, [])

  const handleGMDPrediction = (result: number, age: number, bmi: number) => {
    setGmdResult(result)
    setAge(age)
    setBmi(bmi)
    setRiskResult(null)
  }

  const handleRiskPrediction = async (result: string, rawData?: any) => {
    setRiskResult(result)
    setTimeout(() => {
      saveToHistory()
    }, 100)

    try {
      if (age !== null && bmi !== null && gmdResult !== null) {
        const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null
        const headers: Record<string, string> = { "Content-Type": "application/json" }
        if (token) {
          headers["Authorization"] = `Bearer ${token}`
        }
        await fetch("http://localhost:8000/dashboard/record", {
          method: "POST",
          headers,
          body: JSON.stringify({
            age,
            bmi,
            gmd_result: gmdResult,
            risk_result: result,
            date: new Date().toISOString(),
          }),
        })
      }
    } catch {
      // Silently ignore
    }
  }

  const handleReset = () => {
    resetPredictions()
  }

  const currentStep = gmdResult === null ? 1 : riskResult === null ? 2 : 3

  return (
    <div className="min-h-screen relative bg-white">
      <Header />

      <main className="relative z-10">
        <BackgroundPaths backgroundOnly={true} variant="dark-purple">
          <div className="container mx-auto px-4 py-20">
            
            {/* Page Header */}
            <motion.div 
              className="mb-12 text-center"
              initial="hidden"
              animate="visible"
              variants={staggerContainer}
            >
              <motion.div 
                variants={fadeInUp}
                className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md rounded-full px-6 py-2.5 mb-8 border border-white/10"
              >
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Activity className="w-4 h-4 text-purple-300" />
                </motion.div>
                <span className="text-sm font-bold text-purple-200 uppercase tracking-wider">
                  Dual-Phase Clinical Protocol
                </span>
              </motion.div>

              <h1 className="text-5xl md:text-7xl font-bold mb-6 font-display tracking-tight overflow-hidden">
                <span className="inline-flex">
                  {["H", "e", "a", "l", "t", "h", " "].map((letter, i) => (
                    <motion.span
                      key={i}
                      initial={{ y: 100, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{
                        delay: i * 0.05,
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
                <span className="inline-flex bg-gradient-to-r from-purple-300 via-pink-300 to-purple-300 bg-clip-text text-transparent italic">
                  {["S", "c", "r", "e", "e", "n", "i", "n", "g"].map((letter, i) => (
                    <motion.span
                      key={i}
                      initial={{ y: 100, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{
                        delay: 0.35 + i * 0.05,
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
                className="text-lg text-purple-200/60 max-w-2xl mx-auto leading-relaxed font-light"
              >
                Our AI-powered predictive engine analyzes clinical biomarkers through two distinct diagnostic phases for comprehensive maternal risk assessment.
              </motion.p>
            </motion.div>

            {/* Step Indicator */}
            <motion.div 
              className="max-w-xl mx-auto mb-14"
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              transition={{ delay: 0.6 }}
            >
              <div className="flex items-center justify-center gap-2">
                {[
                  { num: 1, label: "GDM Screening", icon: Beaker },
                  { num: 2, label: "Risk Assessment", icon: Heart },
                  { num: 3, label: "Report Ready", icon: Sparkles },
                ].map((step, i) => (
                  <motion.div 
                    key={step.num} 
                    className="flex items-center gap-2"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.7 + i * 0.15 }}
                  >
                    <motion.div 
                      className={`flex items-center gap-2.5 px-5 py-2.5 rounded-full transition-all duration-500 ${
                        currentStep >= step.num
                          ? 'bg-white/15 backdrop-blur-md border border-white/20 shadow-lg shadow-white/5'
                          : 'bg-white/5 border border-white/5'
                      }`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <motion.div 
                        className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-black transition-all duration-500 ${
                          currentStep > step.num
                            ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                            : currentStep === step.num
                              ? 'bg-gradient-to-br from-primary to-secondary text-white shadow-lg shadow-primary/30'
                              : 'bg-white/10 text-white/30'
                        }`}
                        animate={currentStep === step.num ? { scale: [1, 1.1, 1] } : {}}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        {currentStep > step.num ? <CheckCircle2 className="h-4 w-4" /> : step.num}
                      </motion.div>
                      <span className={`text-xs font-bold hidden sm:inline transition-colors duration-500 ${
                        currentStep >= step.num ? 'text-white' : 'text-white/25'
                      }`}>
                        {step.label}
                      </span>
                    </motion.div>
                    {i < 2 && (
                      <motion.div 
                        className={`w-8 h-0.5 rounded-full transition-all duration-700 ${
                          currentStep > step.num ? 'bg-emerald-500/50' : 'bg-white/10'
                        }`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ delay: 0.9 + i * 0.2 }}
                      />
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Reset Button */}
            <AnimatePresence>
              {(gmdResult !== null || riskResult !== null) && (
                <motion.div 
                  className="text-center mb-10"
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button
                      variant="outline"
                      onClick={handleReset}
                      className="h-12 px-8 rounded-full border-white/20 text-white hover:bg-white/10 backdrop-blur-md transition-all font-bold bg-white/5"
                    >
                      <RotateCcw className="mr-2 h-4 w-4" />
                      Restart Protocol
                    </Button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Assessment Grid */}
            <div className="max-w-7xl mx-auto">
              <div className="grid lg:grid-cols-2 gap-10 items-start">
                
                {/* Left Column - Diagnostic Input */}
                <motion.div 
                  className="space-y-8"
                  initial="hidden"
                  animate="visible"
                  variants={staggerContainer}
                >
                  {/* Phase 1 Card */}
                  <motion.div 
                    className="glass-card rounded-[32px] p-8 shadow-2xl shadow-black/5"
                    variants={slideInLeft}
                    transition={{ duration: 0.6 }}
                    whileHover={{ y: -5, boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)" }}
                  >
                    <div className="flex items-center gap-4 mb-8">
                      <motion.div 
                        className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-black text-lg shadow-lg shadow-primary/30"
                        whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
                        transition={{ duration: 0.5 }}
                      >
                        1
                      </motion.div>
                      <div>
                        <h2 className="text-xl font-bold text-slate-800">Metabolic Screening</h2>
                        <p className="text-xs text-slate-400 mt-0.5">13 clinical biomarkers analyzed</p>
                      </div>
                      <AnimatePresence>
                        {gmdResult !== null && (
                          <motion.div 
                            className="ml-auto"
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            exit={{ scale: 0 }}
                            transition={{ type: "spring", stiffness: 200 }}
                          >
                            <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center">
                              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    <GMDPredictionForm onPredictionComplete={handleGMDPrediction} />
                  </motion.div>

                  {/* Phase 2 Card */}
                  <motion.div 
                    className={`transition-all duration-700 ${gmdResult === null ? 'opacity-30 grayscale pointer-events-none scale-[0.98]' : 'opacity-100 scale-100'}`}
                    variants={slideInLeft}
                    transition={{ duration: 0.6, delay: 0.2 }}
                  >
                    <motion.div 
                      className="glass-card rounded-[32px] p-8 shadow-2xl shadow-black/5"
                      whileHover={gmdResult !== null ? { y: -5, boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)" } : {}}
                    >
                      <div className="flex items-center gap-4 mb-8">
                        <motion.div 
                          className={`h-12 w-12 rounded-2xl flex items-center justify-center font-black text-lg transition-all duration-500 ${
                            gmdResult !== null 
                              ? 'bg-gradient-to-br from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30' 
                              : 'bg-slate-100 text-slate-300'
                          }`}
                          whileHover={gmdResult !== null ? { rotate: [0, -10, 10, 0], scale: 1.1 } : {}}
                          transition={{ duration: 0.5 }}
                        >
                          2
                        </motion.div>
                        <div>
                          <h2 className="text-xl font-bold text-slate-800">Risk Stratification</h2>
                          <p className="text-xs text-slate-400 mt-0.5">Comprehensive pregnancy risk analysis</p>
                        </div>
                        <AnimatePresence>
                          {riskResult !== null && (
                            <motion.div 
                              className="ml-auto"
                              initial={{ scale: 0, rotate: -180 }}
                              animate={{ scale: 1, rotate: 0 }}
                              exit={{ scale: 0 }}
                              transition={{ type: "spring", stiffness: 200 }}
                            >
                              <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center">
                                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                      <RiskPredictionForm
                        gmdResult={gmdResult}
                        age={age}
                        bmi={bmi}
                        onPredictionComplete={handleRiskPrediction}
                      />
                    </motion.div>
                  </motion.div>
                </motion.div>

                {/* Right Column - Results Display */}
                <motion.div 
                  className="space-y-6 lg:sticky lg:top-28"
                  initial="hidden"
                  animate="visible"
                  variants={slideInRight}
                  transition={{ duration: 0.6, delay: 0.3 }}
                >
                  <AnimatePresence mode="wait">
                    {gmdResult === null && riskResult === null ? (
                      <motion.div 
                        key="awaiting"
                        className="h-[600px] flex flex-col items-center justify-center p-12 text-center rounded-[32px] border-2 border-dashed border-white/10 bg-white/5 backdrop-blur-md"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                      >
                        <motion.div 
                          className="relative mb-8"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                        >
                          <div className="h-24 w-24 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center overflow-hidden">
                            <Image 
                              src="/images/heartbeat.svg" 
                              alt="Awaiting" 
                              width={60} 
                              height={60}
                              className="opacity-50"
                            />
                          </div>
                          <div className="absolute -inset-3 rounded-full border-2 border-white/5 animate-morph" />
                        </motion.div>
                        <motion.h3 
                          className="text-2xl font-bold text-white/40 mb-2"
                          animate={{ opacity: [0.4, 0.7, 0.4] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          Awaiting Input
                        </motion.h3>
                        <p className="text-white/20 max-w-sm">Begin Phase 1 screening by entering clinical biomarkers to start the diagnostic analysis.</p>
                        
                        <div className="flex gap-2 mt-8">
                          {[0,1,2,3,4].map(i => (
                            <motion.div
                              key={i}
                              className="h-1 w-6 rounded-full bg-white/20"
                              animate={{ 
                                backgroundColor: ["rgba(255,255,255,0.1)", "rgba(168,85,247,0.5)", "rgba(255,255,255,0.1)"] 
                              }}
                              transition={{ duration: 1.5, delay: i * 0.2, repeat: Infinity }}
                            />
                          ))}
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div 
                        key="results"
                        className="space-y-4"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -30 }}
                      >
                        <motion.div
                          initial={{ opacity: 0, x: 50 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 }}
                        >
                          <GMDResultCard result={gmdResult} />
                        </motion.div>
                        <motion.div
                          initial={{ opacity: 0, x: 50 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.2 }}
                        >
                          <RiskResultCard result={riskResult} />
                        </motion.div>
                        <motion.div
                          initial={{ opacity: 0, x: 50 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.3 }}
                        >
                          <CombinedResultsSummary gmdResult={gmdResult} riskResult={riskResult} />
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

              </div>
            </div>
          </div>
        </BackgroundPaths>
      </main>
    </div>
  )
}
