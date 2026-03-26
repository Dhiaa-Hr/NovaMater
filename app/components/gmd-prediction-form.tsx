"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Loader2, Activity, Heart, Beaker, Dumbbell, Users, ChevronRight } from "lucide-react"
import { useLanguage } from "@/lib/LanguageContext"

interface GMDPredictionFormProps {
  onPredictionComplete: (result: number, age: number, bmi: number, rawData?: any) => void
}

interface GMDFormData {
  Age: string
  No_of_Pregnancy: string
  Gestation_in_previous_Pregnancy: string
  BMI: string
  HDL: string
  Family_History: string
  Unexplained_Prenatal_Loss: string
  Large_Child_or_Birth_Defect: string
  PCOS: string
  Sys_BP: string
  Dia_BP: string
  Hemoglobin: string
  Sedentary_Lifestyle: string
}

function ToggleSwitch({ value, onChange, label, sublabel }: { value: string; onChange: (v: string) => void; label: string; sublabel?: string }) {
  const isActive = value === "1"
  return (
    <div
      className="flex items-center justify-between p-4 rounded-2xl bg-white/40 backdrop-blur-sm border border-slate-100/60 hover:border-primary/20 transition-all cursor-pointer group"
      onClick={() => onChange(isActive ? "0" : "1")}
    >
      <div className="flex-1 min-w-0 mr-4">
        <p className="text-sm font-semibold text-slate-700 group-hover:text-slate-900 transition-colors">{label}</p>
        {sublabel && <p className="text-xs text-slate-400 mt-0.5">{sublabel}</p>}
      </div>
      <div className={`toggle-switch flex-shrink-0 ${isActive ? 'active' : ''}`} />
    </div>
  )
}

function FloatingInput({ id, name, label, value, onChange, placeholder, step, min, max, unit }: {
  id: string; name: string; label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string; step?: string; min?: string; max?: string; unit?: string;
}) {
  return (
    <div className="group relative">
      <div className="flex items-center gap-2 mb-2">
        <label htmlFor={id} className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          {label}
        </label>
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
        className="premium-input w-full"
      />
    </div>
  )
}

export function GMDPredictionForm({ onPredictionComplete }: GMDPredictionFormProps) {
  const { t } = useLanguage()
  const [formData, setFormData] = useState<GMDFormData>({
    Age: "", No_of_Pregnancy: "", Gestation_in_previous_Pregnancy: "",
    BMI: "", HDL: "", Family_History: "0", Unexplained_Prenatal_Loss: "0",
    Large_Child_or_Birth_Defect: "0", PCOS: "0", Sys_BP: "", Dia_BP: "",
    Hemoglobin: "", Sedentary_Lifestyle: "0",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleToggle = (name: string) => (value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const data = {
        Age: parseFloat(formData.Age),
        No_of_Pregnancy: parseFloat(formData.No_of_Pregnancy),
        Gestation_in_previous_Pregnancy: parseFloat(formData.Gestation_in_previous_Pregnancy),
        BMI: parseFloat(formData.BMI),
        HDL: parseFloat(formData.HDL),
        Family_History: parseFloat(formData.Family_History),
        Unexplained_Prenatal_Loss: parseFloat(formData.Unexplained_Prenatal_Loss),
        Large_Child_or_Birth_Defect: parseFloat(formData.Large_Child_or_Birth_Defect),
        PCOS: parseFloat(formData.PCOS),
        Sys_BP: parseFloat(formData.Sys_BP),
        Dia_BP: parseFloat(formData.Dia_BP),
        Hemoglobin: parseFloat(formData.Hemoglobin),
        Sedentary_Lifestyle: parseFloat(formData.Sedentary_Lifestyle),
      }

      if (Object.values(data).some(isNaN)) {
        throw new Error("Please enter valid numbers for all fields")
      }

      const response = await fetch("http://localhost:8000/predict/gmd", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (!response.ok) throw new Error("Prediction failed")

      const result = await response.json()
      const binaryResult = result.probability > 0.5 ? 1 : 0
      onPredictionComplete(binaryResult, data.Age, data.BMI, data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Section 1: Vital Signs */}
      <div className="animate-slide-up-fade stagger-1">
        <div className="flex items-center gap-3 mb-5">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-lg shadow-rose-500/20">
            <Heart className="h-4 w-4 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">{t('gmd_form.vitals') || 'Vital Signs'}</h3>
            <p className="text-[11px] text-slate-400">Blood pressure & metabolic markers</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <FloatingInput id="age" name="Age" label={t('gmd_form.age')} value={formData.Age} onChange={handleInputChange} placeholder="10-65" step="0.1" min="10" max="65" unit="years" />
          <FloatingInput id="bmi" name="BMI" label={t('gmd_form.bmi')} value={formData.BMI} onChange={handleInputChange} placeholder="10-60" step="0.1" min="10" max="60" unit="kg/m²" />
          <FloatingInput id="sys_bp" name="Sys_BP" label={t('gmd_form.sys_bp')} value={formData.Sys_BP} onChange={handleInputChange} placeholder="70-200" step="1" min="70" max="200" unit="mmHg" />
          <FloatingInput id="dia_bp" name="Dia_BP" label={t('gmd_form.dia_bp')} value={formData.Dia_BP} onChange={handleInputChange} placeholder="40-130" step="1" min="40" max="130" unit="mmHg" />
        </div>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />

      {/* Section 2: Lab Results */}
      <div className="animate-slide-up-fade stagger-2">
        <div className="flex items-center gap-3 mb-5">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
            <Beaker className="h-4 w-4 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">{t('gmd_form.lab') || 'Lab Results'}</h3>
            <p className="text-[11px] text-slate-400">Blood chemistry analysis</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <FloatingInput id="hemoglobin" name="Hemoglobin" label={t('gmd_form.hemoglobin')} value={formData.Hemoglobin} onChange={handleInputChange} placeholder="5-20" step="0.1" min="5" max="20" unit="g/dL" />
          <FloatingInput id="hdl" name="HDL" label={t('gmd_form.hdl')} value={formData.HDL} onChange={handleInputChange} placeholder="10-120" step="0.1" min="10" max="120" unit="mg/dL" />
        </div>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />

      {/* Section 3: Pregnancy History */}
      <div className="animate-slide-up-fade stagger-3">
        <div className="flex items-center gap-3 mb-5">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
            <Users className="h-4 w-4 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">{t('gmd_form.history') || 'Pregnancy History'}</h3>
            <p className="text-[11px] text-slate-400">Previous pregnancy details</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 mb-4">
          <FloatingInput id="no_of_pregnancy" name="No_of_Pregnancy" label={t('gmd_form.pregnancy_no')} value={formData.No_of_Pregnancy} onChange={handleInputChange} placeholder="0-20" step="1" min="0" max="20" />
          <FloatingInput id="gestation" name="Gestation_in_previous_Pregnancy" label={t('gmd_form.gestation')} value={formData.Gestation_in_previous_Pregnancy} onChange={handleInputChange} placeholder="0-10" step="1" min="0" max="10" />
        </div>
        <div className="space-y-2">
          <ToggleSwitch value={formData.Family_History} onChange={handleToggle("Family_History")} label={t('gmd_form.family_history')} sublabel="Diabetes in first-degree relatives" />
          <ToggleSwitch value={formData.Unexplained_Prenatal_Loss} onChange={handleToggle("Unexplained_Prenatal_Loss")} label={t('gmd_form.prenatal_loss')} />
          <ToggleSwitch value={formData.Large_Child_or_Birth_Defect} onChange={handleToggle("Large_Child_or_Birth_Defect")} label={t('gmd_form.large_child')} sublabel="Birth weight > 4kg or congenital defects" />
        </div>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />

      {/* Section 4: Lifestyle & Conditions */}
      <div className="animate-slide-up-fade stagger-4">
        <div className="flex items-center gap-3 mb-5">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Dumbbell className="h-4 w-4 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">{t('gmd_form.lifestyle') || 'Lifestyle & Conditions'}</h3>
            <p className="text-[11px] text-slate-400">Habits & medical conditions</p>
          </div>
        </div>
        <div className="space-y-2">
          <ToggleSwitch value={formData.PCOS} onChange={handleToggle("PCOS")} label={t('gmd_form.pcos')} sublabel="Polycystic ovary syndrome" />
          <ToggleSwitch value={formData.Sedentary_Lifestyle} onChange={handleToggle("Sedentary_Lifestyle")} label={t('gmd_form.sedentary')} sublabel="Less than 30 min exercise per day" />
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
        className="w-full h-14 rounded-2xl bg-gradient-to-r from-primary to-secondary text-white font-bold text-base shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-300 border-0"
      >
        {isLoading ? (
          <span className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>{t('gmd_form.analyzing')}</span>
          </span>
        ) : (
          <span className="flex items-center gap-3">
            <Activity className="h-5 w-5" />
            <span>{t('gmd_form.run_analysis')}</span>
            <ChevronRight className="h-4 w-4 ml-auto opacity-60" />
          </span>
        )}
      </Button>
    </form>
  )
}