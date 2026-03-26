"use client"

import { useLanguage } from "@/lib/LanguageContext"
import { CheckCircle2, TrendingUp, ShieldCheck } from "lucide-react"

export function ModelPerformance() {
  const { t } = useLanguage()

  const metrics = [
    {
      phase: t('home.phase1_title'),
      model: "Logistic Regression (Optimized)",
      accuracy: "97.8%",
      f1: "0.97",
      validation: t('home.phase1_v'),
      color: "text-primary",
      bg: "bg-primary/10"
    },
    {
      phase: t('home.phase2_title'),
      model: "XGBoost",
      accuracy: "99.6%",
      f1: "0.99",
      validation: t('home.phase2_v'),
      color: "text-accent",
      bg: "bg-accent/10"
    }
  ]

  return (
    <section className="py-24 relative overflow-hidden bg-secondary/10">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_right,var(--primary)/0.03,transparent)]" />
      
      <div className="container relative mx-auto px-4">
        <div className="mx-auto max-w-3xl text-center mb-16 reveal-on-scroll">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 mb-6">
            <TrendingUp className="h-4 w-4 text-primary" />
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              {t('home.performance_title')}
            </span>
          </div>
          <h2 className="text-3xl font-bold text-foreground md:text-4xl mb-4">
            {t('home.performance_title')}
          </h2>
          <p className="text-muted-foreground text-lg italic">
            {t('home.performance_subtitle')}
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-2 max-w-6xl mx-auto">
          {metrics.map((m, idx) => (
            <div 
              key={m.phase}
              className="group relative rounded-3xl border border-border/50 bg-card p-8 transition-all duration-500 hover:shadow-2xl hover:shadow-primary/5 hover:-translate-y-1"
            >
              <div className={`absolute top-0 right-0 w-32 h-32 ${m.bg} rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity`} />
              
              <div className="relative">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-bold text-foreground">{m.phase}</h3>
                  <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${m.bg} ${m.color} text-xs font-bold`}>
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Validated
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 mb-8">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">{t('home.model')}</p>
                    <p className="text-lg font-bold text-foreground">{m.model}</p>
                  </div>
                  <div className="space-y-1 text-right">
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">{t('home.validation')}</p>
                    <p className="text-sm font-semibold text-foreground">{m.validation}</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-1 rounded-2xl bg-secondary/30 p-4 border border-border/40">
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold mb-1">{t('home.accuracy')}</p>
                    <div className="flex items-end gap-2 text-3xl font-black text-foreground">
                      {m.accuracy}
                      <CheckCircle2 className="h-5 w-5 text-success mb-1" />
                    </div>
                  </div>
                  <div className="flex-1 rounded-2xl bg-secondary/30 p-4 border border-border/40">
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold mb-1">{t('home.f1_score')}</p>
                    <div className="text-3xl font-black text-foreground">
                      {m.f1}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
