"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Loader2, Heart, Activity, Brain, Thermometer, ChevronRight, Lock, CheckCircle2 } from "lucide-react"

interface RiskPredictionFormProps {
  gmdResult: number | null
  age: number | null
  bmi: number | null
  onPredictionComplete: (result: string) => void
}

interface RiskFormData {
  Age: string
  "Systolic BP": string
  Diastolic: string
  BS: string
  "Body Temp": string
  BMI: string
  "Previous Complications": string
  "Preexisting Diabetes": string
  "Gestational Diabetes": string
  "Mental Health": string
  "Heart Rate": string
}

function ToggleSwitch({ value, onChange, label, sublabel, disabled, autoFilled }: { value: string; onChange: (v: string) => void; label: string; sublabel?: string; disabled?: boolean; autoFilled?: boolean }) {
  const isActive = value === "1"
  return (
    <div
      className={`flex items-center justify-between p-4 rounded-2xl backdrop-blur-sm border transition-all ${
        autoFilled 
          ? 'bg-emerald-50/50 border-emerald-200' 
          : 'bg-white/40 border-slate-100/60'
      } ${disabled ? 'opacity-40 cursor-not-allowed' : 'hover:border-primary/20 cursor-pointer group'}`}
      onClick={() => !disabled && onChange(isActive ? "0" : "1")}
    >
      <div className="flex-1 min-w-0 mr-4">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-slate-700 group-hover:text-slate-900 transition-colors">{label}</p>
          {autoFilled && (
            <span className="flex items-center gap-1 text-[10px] text-emerald-600 font-semibold bg-emerald-100 px-2 py-0.5 rounded-full">
              <CheckCircle2 className="h-3 w-3" />
              From GDM
            </span>
          )}
        </div>
        {sublabel && <p className="text-xs text-slate-400 mt-0.5">{sublabel}</p>}
      </div>
      <div className={`toggle-switch flex-shrink-0 ${isActive ? 'active' : ''}`} />
    </div>
  )
}

function FloatingInput({ id, name, label, value, onChange, placeholder, step, min, max, unit, disabled, autoFilled }: {
  id: string; name: string; label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string; step?: string; min?: string; max?: string; unit?: string; disabled?: boolean; autoFilled?: boolean;
}) {
  return (
    <div className="group relative">
      <div className="flex items-center gap-2 mb-2">
        <label htmlFor={id} className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          {label}
        </label>
        {autoFilled && (
          <span className="flex items-center gap-1 text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full">
            <CheckCircle2 className="h-3 w-3" />
            Auto-filled
          </span>
        )}
        {unit && <span className="text-[10px] text-primary/40 font-semibold ml-auto">{unit}</span>}
      </div>
      <input
        id={id}
        name={name}
        type="number"
        step={step || "0.1"}
        min={min}
        max={max}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required
        disabled={disabled}
        className={`premium-input w-full disabled:opacity-40 disabled:cursor-not-allowed ${autoFilled ? 'ring-2 ring-emerald-200 bg-emerald-50/30' : ''}`}
      />
    </div>
  )
}

export function RiskPredictionForm({ gmdResult, age, bmi, onPredictionComplete }: RiskPredictionFormProps) {
  const [formData, setFormData] = useState<RiskFormData>({
    Age: "",
    "Systolic BP": "",
    Diastolic: "",
    BS: "",
    "Body Temp": "",
    BMI: "",
    "Previous Complications": "0",
    "Preexisting Diabetes": "0",
    "Gestational Diabetes": "0",
    "Mental Health": "0",
    "Heart Rate": "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [autoFilledFields, setAutoFilledFields] = useState<Set<string>>(new Set())
  const [hasAutoFilled, setHasAutoFilled] = useState(false)

  // Auto-fill age, bmi, and gestational diabetes from GDM phase
  useEffect(() => {
    if (hasAutoFilled) return // Only auto-fill once
    
    const newAutoFilled: string[] = []
    const updates: Partial<RiskFormData> = {}

    if (age !== null) {
      updates.Age = age.toString()
      newAutoFilled.push("Age")
    }
    if (bmi !== null) {
      updates.BMI = bmi.toString()
      newAutoFilled.push("BMI")
    }
    if (gmdResult === 1) {
      updates["Gestational Diabetes"] = "1"
      newAutoFilled.push("Gestational Diabetes")
    }

    if (Object.keys(updates).length > 0) {
      setFormData(prev => ({ ...prev, ...updates }))
      setAutoFilledFields(new Set(newAutoFilled))
      setHasAutoFilled(true)
    }
  }, [age, bmi, gmdResult, hasAutoFilled])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    // Remove auto-filled indicator when user manually changes
    if (autoFilledFields.has(name)) {
      setAutoFilledFields(prev => {
        const newSet = new Set(prev)
        newSet.delete(name)
        return newSet
      })
    }
  }

  const handleToggle = (name: string) => (value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }))
    // Remove auto-filled indicator when user manually changes
    if (autoFilledFields.has(name)) {
      setAutoFilledFields(prev => {
        const newSet = new Set(prev)
        newSet.delete(name)
        return newSet
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const data = {
        Age: parseFloat(formData.Age),
        "Systolic BP": parseFloat(formData["Systolic BP"]),
        Diastolic: parseFloat(formData.Diastolic),
        BS: parseFloat(formData.BS),
        "Body Temp": parseFloat(formData["Body Temp"]),
        BMI: parseFloat(formData.BMI),
        "Previous Complications": parseFloat(formData["Previous Complications"]),
        "Preexisting Diabetes": parseFloat(formData["Preexisting Diabetes"]),
        "Gestational Diabetes": parseFloat(formData["Gestational Diabetes"]),
        "Mental Health": parseFloat(formData["Mental Health"]),
        "Heart Rate": parseFloat(formData["Heart Rate"]),
      }

      if (Object.values(data).some(isNaN)) {
        throw new Error("Please enter valid numbers for all fields")
      }

      const response = await fetch("http://localhost:8000/predict/risk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (!response.ok) throw new Error("Prediction failed")

      const result = await response.json()
      const riskLevels = ["Low Risk", "Moderate Risk", "High Risk"]
      onPredictionComplete(riskLevels[result.prediction] || "Unknown Risk")
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const isDisabled = gmdResult === null

  if (isDisabled) {
    return (
      <div className="text-center py-12 space-y-4">
        <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto">
          <Lock className="h-7 w-7 text-slate-300" />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-400">Phase 2 Locked</p>
          <p className="text-xs text-slate-300 mt-1">Complete Phase 1 screening to unlock risk assessment</p>
        </div>
        <div className="flex justify-center gap-1">
          {[0,1,2].map(i => (
            <div key={i} className="h-1.5 w-8 rounded-full bg-slate-100 animate-pulse" style={{ animationDelay: `${i * 0.2}s` }} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Section 1: Vitals */}
      <div className="animate-slide-up-fade stagger-1">
        <div className="flex items-center gap-3 mb-5">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-lg shadow-rose-500/20">
            <Heart className="h-4 w-4 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">Vital Signs</h3>
            <p className="text-[11px] text-slate-400">Core clinical measurements</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <FloatingInput id="r_age" name="Age" label="Age" value={formData.Age} onChange={handleInputChange} placeholder="15-70" unit="years" autoFilled={autoFilledFields.has("Age")} />
          <FloatingInput id="r_bmi" name="BMI" label="BMI" value={formData.BMI} onChange={handleInputChange} placeholder="13-50" unit="kg/m²" autoFilled={autoFilledFields.has("BMI")} />
          <FloatingInput id="r_systolicBP" name="Systolic BP" label="Systolic BP" value={formData["Systolic BP"]} onChange={handleInputChange} placeholder="70-200" unit="mmHg" />
          <FloatingInput id="r_diastolic" name="Diastolic" label="Diastolic BP" value={formData.Diastolic} onChange={handleInputChange} placeholder="40-130" unit="mmHg" />
        </div>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />

      {/* Section 2: Metabolic */}
      <div className="animate-slide-up-fade stagger-2">
        <div className="flex items-center gap-3 mb-5">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-lg shadow-sky-500/20">
            <Activity className="h-4 w-4 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">Metabolic & Temperature</h3>
            <p className="text-[11px] text-slate-400">Blood sugar, temp & heart rate</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <FloatingInput id="r_bs" name="BS" label="Blood Sugar" value={formData.BS} onChange={handleInputChange} placeholder="6-20" unit="mmol/L" />
          <FloatingInput id="r_bodyTemp" name="Body Temp" label="Body Temp" value={formData["Body Temp"]} onChange={handleInputChange} placeholder="97-104" unit="°F" />
          <FloatingInput id="r_heartRate" name="Heart Rate" label="Heart Rate" value={formData["Heart Rate"]} onChange={handleInputChange} placeholder="60-100" step="1" unit="bpm" />
        </div>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />

      {/* Section 3: Medical History */}
      <div className="animate-slide-up-fade stagger-3">
        <div className="flex items-center gap-3 mb-5">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <Brain className="h-4 w-4 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">Medical History</h3>
            <p className="text-[11px] text-slate-400">Previous conditions & mental health</p>
          </div>
        </div>
        <div className="space-y-2">
          <ToggleSwitch value={formData["Previous Complications"]} onChange={handleToggle("Previous Complications")} label="Previous Complications" sublabel="Any complications in prior pregnancies" />
          <ToggleSwitch value={formData["Preexisting Diabetes"]} onChange={handleToggle("Preexisting Diabetes")} label="Preexisting Diabetes" sublabel="Type 1 or Type 2 diabetes before pregnancy" />
          <ToggleSwitch value={formData["Gestational Diabetes"]} onChange={handleToggle("Gestational Diabetes")} label="Gestational Diabetes" sublabel="GDM detected in Phase 1 or previous pregnancy" autoFilled={autoFilledFields.has("Gestational Diabetes")} />
          <ToggleSwitch value={formData["Mental Health"]} onChange={handleToggle("Mental Health")} label="Mental Health Concerns" sublabel="Depression, anxiety, or related conditions" />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 p-4 rounded-2xl bg-red-50 border border-red-100 text-red-600 text-sm font-medium animate-slide-up-fade">
          <span className="text-lg">!</span> {error}
        </div>
      )}

      {/* Submit */}
      <Button
        type="submit"
        disabled={isLoading}
        className="w-full h-14 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-base shadow-lg shadow-purple-600/25 hover:shadow-xl hover:shadow-purple-600/30 hover:-translate-y-0.5 transition-all duration-300 border-0"
      >
        {isLoading ? (
          <span className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Stratifying Risk...</span>
          </span>
        ) : (
          <span className="flex items-center gap-3">
            <Heart className="h-5 w-5" />
            <span>Run Risk Assessment</span>
            <ChevronRight className="h-4 w-4 ml-auto opacity-60" />
          </span>
        )}
      </Button>
    </form>
  )
}