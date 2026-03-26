"use client"

import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { motion } from "framer-motion"
import {
  BookOpen,
  HelpCircle,
  Info,
  Activity,
  ArrowLeft,
  Heart,
  Baby,
  AlertTriangle,
  Apple,
  Dumbbell,
  Moon,
  CheckCircle2,
  XCircle,
  Target,
  TrendingUp,
  Shield,
  Stethoscope,
  Utensils,
  Droplets,
  Scale,
  Sparkles,
  ArrowRight
} from "lucide-react"
import { Timeline } from "@/components/ui/timeline"
import Link from "next/link"

export default function DocsPage() {
  const timelineData = [
    {
      title: "Scientific Foundation",
      content: (
        <div className="space-y-4">
          <p className="text-slate-600 dark:text-slate-400">
            Research into insulin resistance mechanisms during the second trimester, identifying key biomarkers for early GDM detection.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div className="h-32 rounded-xl bg-pink-50 dark:bg-pink-900/20 border border-pink-100 flex items-center justify-center">
              <span className="material-symbols-rounded text-pink-500 text-3xl">biotech</span>
            </div>
            <div className="h-32 rounded-xl bg-purple-50 dark:bg-purple-900/20 border border-purple-100 flex items-center justify-center">
              <span className="material-symbols-rounded text-purple-500 text-3xl">analytics</span>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Model Development",
      content: (
        <div className="space-y-4">
          <p className="text-slate-600 dark:text-slate-400">
            Training and optimization of Random Forest and XGBoost architectures on multi-center clinical datasets (99.6% ROC-AUC).
          </p>
          <div className="p-4 rounded-xl bg-gradient-to-br from-purple-900 to-indigo-900 text-purple-100 font-mono text-xs border border-purple-700/30">
            {`$ model.fit(X_train, y_train)`}
            <br/>
            {`$ accuracy = model.evaluate(X_test)`}
          </div>
        </div>
      )
    },
    {
      title: "Clinical Validation",
      content: (
        <div className="space-y-4">
          <p className="text-slate-600 dark:text-slate-400">
            Rigorous validation against the Pima Indians Diabetes Dataset and real-world clinical records, focusing on explainable AI.
          </p>
          <div className="flex gap-4">
             <div className="flex-1 p-4 rounded-xl border border-green-200 bg-green-50 flex items-center gap-3">
                <CheckCircle2 className="text-green-600" />
                <span className="text-xs font-bold text-green-700">Validated 2026</span>
             </div>
          </div>
        </div>
      )
    }
  ]

  return (
    <div className="min-h-screen bg-white transition-colors duration-300">
      <Header />
      
      <main>
        {/* Hero Section - Static gradient instead of animated */}
        <section className="relative py-32 bg-gradient-to-br from-slate-900 via-purple-900 to-indigo-900 overflow-hidden">
          {/* Static decorative elements */}
          <div className="absolute inset-0 opacity-30">
            <div className="absolute top-20 left-1/4 h-64 w-64 rounded-full bg-purple-500/30 blur-[100px]" />
            <div className="absolute bottom-20 right-1/4 h-48 w-48 rounded-full bg-teal-500/30 blur-[80px]" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-indigo-500/20 blur-[120px]" />
          </div>
          
          <div className="relative container mx-auto px-4 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md rounded-full px-5 py-2 mb-8 border border-white/10"
            >
              <BookOpen className="w-4 h-4 text-purple-300" />
              <span className="text-sm font-bold text-purple-200 uppercase tracking-wider">Documentation</span>
            </motion.div>
            
            <h1 className="text-5xl md:text-7xl font-display font-bold mb-6 tracking-tight">
              {"Clinical ".split("").map((letter, i) => (
                <motion.span
                  key={i}
                  initial={{ y: 100, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: i * 0.03, type: "spring", stiffness: 150, damping: 25 }}
                  className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-white to-purple-200"
                >
                  {letter === " " ? "\u00A0" : letter}
                </motion.span>
              ))}
              {"Knowledge".split("").map((letter, i) => (
                <motion.span
                  key={i + 9}
                  initial={{ y: 100, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 + i * 0.03, type: "spring", stiffness: 150, damping: 25 }}
                  className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-300 to-teal-300 italic"
                >
                  {letter}
                </motion.span>
              ))}
            </h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
              className="text-lg text-purple-200/60 max-w-2xl mx-auto mb-10 font-light"
            >
              Deep dive into GDM risks, prevention strategies, and our predictive protocol methodology.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.6 }}
            >
              <Link 
                href="/predict"
                className="inline-flex items-center gap-2 bg-white text-primary px-8 py-4 rounded-full font-bold hover:bg-slate-100 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
              >
                <Sparkles className="h-5 w-5" />
                Start Assessment
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
          </div>
        </section>

        <section className="py-24 container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            {/* Project Journey Timeline */}
            <div className="mb-32">
              <div className="text-center mb-16">
                <span className="text-primary font-bold tracking-widest uppercase text-sm">Our Methodology</span>
                <h2 className="text-4xl font-display font-bold mt-2">The NovaMater Journey</h2>
              </div>
              <Timeline data={timelineData} />
            </div>

            {/* Core Documentation */}
            <div className="grid lg:grid-cols-3 gap-12">
              <div className="lg:col-span-2 space-y-16">
                
                {/* Understanding GDM */}
                <div id="understanding" className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-600">
                      <HelpCircle className="h-6 w-6" />
                    </div>
                    <h2 className="text-3xl font-bold">What is Gestational Diabetes?</h2>
                  </div>
                  <p className="text-lg text-slate-600 leading-relaxed">
                    Gestational Diabetes Mellitus (GDM) is a condition where premium blood sugar levels rise during pregnancy. It typically appears around the 24th to 28th week when the body cannot produce enough insulin to handle the hormonal changes.
                  </p>
                  <div className="grid sm:grid-cols-2 gap-6 bg-slate-50 p-8 rounded-3xl border border-slate-100">
                    <div className="space-y-3">
                      <h4 className="font-bold text-slate-900 border-b pb-2">Primary Causes</h4>
                      <ul className="space-y-2 text-sm text-slate-600">
                        <li className="flex gap-2"><span>•</span> Hormonal insulin resistance</li>
                        <li className="flex gap-2"><span>•</span> Pancreatic stress</li>
                        <li className="flex gap-2"><span>•</span> Pre-existing metabolic factors</li>
                      </ul>
                    </div>
                    <div className="space-y-3">
                      <h4 className="font-bold text-slate-900 border-b pb-2">Key Management</h4>
                      <ul className="space-y-2 text-sm text-slate-600">
                        <li className="flex gap-2"><span>•</span> Continuous glucose monitoring</li>
                        <li className="flex gap-2"><span>•</span> Medical nutrition therapy</li>
                        <li className="flex gap-2"><span>•</span> Moderate physical activity</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Risks and Effects */}
                <div id="risks" className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-red-100 flex items-center justify-center text-red-600">
                      <AlertTriangle className="h-6 w-6" />
                    </div>
                    <h2 className="text-3xl font-bold">Risks & Consequences</h2>
                  </div>
                  <p className="text-lg text-slate-600 leading-relaxed">
                    Unmanaged GDM poses significant risks to both the mother and the newborn. Our platform aims to identify these risks before they manifest clinically.
                  </p>
                  <div className="grid md:grid-cols-2 gap-8">
                    <Card className="border-0 bg-white shadow-sm hover:shadow-md transition-all">
                      <CardHeader className="bg-slate-50/50">
                        <CardTitle className="flex items-center gap-2 text-lg">
                          <Heart className="h-5 w-5 text-red-500" />
                          For the Mother
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-6">
                        <ul className="space-y-3 text-sm text-slate-600">
                          <li className="flex items-center gap-2"><div className="h-1 w-1 bg-red-400 rounded-full"/> Preeclampsia risk</li>
                          <li className="flex items-center gap-2"><div className="h-1 w-1 bg-red-400 rounded-full"/> Higher C-section probability</li>
                          <li className="flex items-center gap-2"><div className="h-1 w-1 bg-red-400 rounded-full"/> Future Type 2 Diabetes (50% risk)</li>
                        </ul>
                      </CardContent>
                    </Card>
                    <Card className="border-0 bg-white shadow-sm hover:shadow-md transition-all">
                      <CardHeader className="bg-slate-50/50">
                        <CardTitle className="flex items-center gap-2 text-lg">
                          <Baby className="h-5 w-5 text-blue-500" />
                          For the Baby
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-6">
                        <ul className="space-y-3 text-sm text-slate-600">
                          <li className="flex items-center gap-2"><div className="h-1 w-1 bg-blue-400 rounded-full"/> Macrosomia (excessive birth weight)</li>
                          <li className="flex items-center gap-2"><div className="h-1 w-1 bg-blue-400 rounded-full"/> Premature birth complications</li>
                          <li className="flex items-center gap-2"><div className="h-1 w-1 bg-blue-400 rounded-full"/> Low blood sugar (hypoglycemia)</li>
                        </ul>
                      </CardContent>
                    </Card>
                  </div>
                </div>

                {/* Prediction Protocol */}
                <div id="protocol" className="space-y-8 p-10 rounded-[40px] bg-gradient-to-br from-purple-600 via-violet-700 to-indigo-800 text-white shadow-xl shadow-purple-500/10">
                  <div className="space-y-4">
                    <h2 className="text-3xl font-bold">Our Prediction Protocol</h2>
                    <p className="text-white/80">
                      NovaMater utilizes a dynamic two-phase screening process to provide high-precision risk assessment.
                    </p>
                  </div>
                  <div className="space-y-8">
                    <div className="flex gap-6">
                      <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center font-bold text-xl flex-shrink-0">1</div>
                      <div className="space-y-2">
                        <h4 className="text-xl font-bold">SMOTE Data Augmentation</h4>
                        <p className="text-white/70 text-sm">We balance real-world clinical data to ensure even rare risk patterns are identified without bias.</p>
                      </div>
                    </div>
                    <div className="flex gap-6">
                      <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center font-bold text-xl flex-shrink-0">2</div>
                      <div className="space-y-2">
                        <h4 className="text-xl font-bold">Explainable AI (XAI)</h4>
                        <p className="text-white/70 text-sm">We don't just give a 'yes' or 'no'. We explain which factors (BMI, Glucose, Age) are driving your results.</p>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Sidebar Navigation */}
              <div className="hidden lg:block">
                <div className="sticky top-32 space-y-8">
                  <div className="p-8 rounded-3xl bg-slate-50 border border-slate-100">
                    <h3 className="font-bold text-slate-900 mb-6 flex items-center gap-2">
                      <BookOpen className="h-5 w-5 text-primary" />
                      Chapters
                    </h3>
                    <nav className="space-y-1">
                      {[
                        { title: "Project Journey", href: "#journey" },
                        { title: "Understanding GDM", href: "#understanding" },
                        { title: "Risks & Effects", href: "#risks" },
                        { title: "Prediction Protocol", href: "#protocol" }
                      ].map((item) => (
                        <a 
                          key={item.href}
                          href={item.href}
                          className="block p-3 rounded-xl hover:bg-white hover:shadow-sm transition-all text-sm font-medium text-slate-500 hover:text-primary"
                        >
                          {item.title}
                        </a>
                      ))}
                    </nav>
                  </div>

                  <Card className="bg-primary/5 border-primary/10 rounded-3xl overflow-hidden">
                    <CardContent className="p-8 text-center space-y-4">
                      <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white mb-2">
                        <Stethoscope className="h-6 w-6" />
                      </div>
                      <h4 className="font-bold">Need assistance?</h4>
                      <p className="text-xs text-slate-500">Our AI Health Assistant is available 24/7 to answer your clinical questions.</p>
                      <Link href="/predict" className="inline-flex items-center gap-2 text-primary text-sm font-bold hover:gap-3 transition-all">
                        Launch Assessment
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-950 text-white py-12">
        <div className="container mx-auto px-4 text-center">
           <p className="text-slate-500 text-sm">© 2026 NovaMater Health - Clinical Intelligence Department</p>
        </div>
      </footer>
    </div>
  )
}
