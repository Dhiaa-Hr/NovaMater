"use client"

import { Header } from "@/components/header"
import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import { useLanguage } from "@/lib/LanguageContext"
import { BackgroundPaths } from "@/components/ui/background-paths"
import { ModelPerformance } from "@/components/model-performance"
import { Button } from "@/components/ui/button"
import { Shield, Activity, Database, Heart, ArrowRight, Sparkles, Brain, Lock, Zap } from "lucide-react"
import { useRouter } from "next/navigation"

// Animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0 }
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.2 }
  }
}

const scaleIn = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: { opacity: 1, scale: 1 }
}

export default function HomePage() {
  const { t } = useLanguage()
  const router = useRouter()

  return (
    <div className="bg-white text-slate-700 font-body antialiased min-h-screen">
      <Header />
      
      <main>
        {/* Hero Section with Animation */}
        <section className="relative">
          <BackgroundPaths 
            title="Maternal Intelligence" 
            subtitle="Clinical-grade gestational diabetes risk assessment powered by validated machine learning protocols."
            ctaText="Start Clinical Assessment"
            onCtaClick={() => router.push('/predict')}
          />
        </section>

        {/* Clinical Protocol Section */}
        <section className="py-28 bg-white relative overflow-hidden">
          {/* Decorative */}
          <motion.div 
            className="absolute -top-40 -right-40 h-80 w-80 bg-primary/5 rounded-full blur-3xl"
            animate={{ scale: [1, 1.2, 1], x: [0, 20, 0] }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <motion.div 
            className="absolute -bottom-40 -left-40 h-80 w-80 bg-secondary/5 rounded-full blur-3xl"
            animate={{ scale: [1, 1.3, 1], y: [0, -20, 0] }}
            transition={{ duration: 10, repeat: Infinity }}
          />

          <div className="container mx-auto px-4 relative z-10">
            <div className="flex flex-col lg:flex-row items-center gap-20">
              <motion.div 
                className="flex-1 space-y-8"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                variants={staggerContainer}
              >
                <motion.div 
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-primary/10 to-secondary/10 px-5 py-2 border border-primary/10"
                  variants={fadeInUp}
                >
                  <Shield className="h-4 w-4 text-primary" />
                  <span className="text-xs font-black text-primary uppercase tracking-[0.15em]">Validated Protocol</span>
                </motion.div>
                <motion.h2 
                  className="text-4xl md:text-6xl font-display font-bold text-slate-900 leading-[1.1] tracking-tight"
                  variants={fadeInUp}
                >
                  Precision Medicine for{" "}
                  <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent italic">Pregnancy Care</span>
                </motion.h2>
                <motion.p 
                  className="text-lg text-slate-400 leading-relaxed font-light max-w-lg"
                  variants={fadeInUp}
                >
                  NovaMater bridges the gap between traditional obstetric care and predictive analytics. Our dual-phase system screens for metabolic biomarkers often missed in standard glucose tolerance tests.
                </motion.p>

                <motion.div 
                  className="grid sm:grid-cols-2 gap-6 pt-4"
                  variants={staggerContainer}
                >
                  {[
                    { icon: Activity, title: "Phase 1: Screening", desc: "Early detection of insulin sensitivity shifts using non-invasive biomarker analysis.", gradient: "from-secondary to-pink-600", shadow: "shadow-secondary/20" },
                    { icon: Brain, title: "Phase 2: Stratification", desc: "Risk categorization using our extensively trained XGBoost ensemble architecture.", gradient: "from-primary to-purple-800", shadow: "shadow-primary/20" },
                  ].map((phase, i) => (
                    <motion.div 
                      key={i} 
                      className="group p-6 rounded-[24px] bg-white border border-slate-100 shadow-lg transition-all cursor-default"
                      variants={scaleIn}
                      whileHover={{ y: -8, boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)" }}
                    >
                      <motion.div 
                        className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${phase.gradient} flex items-center justify-center mb-5 shadow-lg ${phase.shadow}`}
                        whileHover={{ scale: 1.15, rotate: 5 }}
                      >
                        <phase.icon className="h-5 w-5 text-white" />
                      </motion.div>
                      <h3 className="text-lg font-bold font-display mb-2 text-slate-800">{phase.title}</h3>
                      <p className="text-slate-400 text-sm leading-relaxed">{phase.desc}</p>
                    </motion.div>
                  ))}
                </motion.div>
              </motion.div>

              <motion.div 
                className="flex-1 relative"
                initial={{ opacity: 0, x: 50, rotate: 5 }}
                whileInView={{ opacity: 1, x: 0, rotate: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.3 }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full blur-[100px] opacity-40" />
                <motion.div 
                  className="relative"
                  whileHover={{ rotate: 0 }}
                  initial={{ rotate: -2 }}
                >
                  <div className="absolute -inset-4 bg-gradient-to-br from-primary to-secondary rounded-[2.5rem] opacity-20 blur-xl" />
                  <img 
                    alt="Clinical analysis" 
                    className="relative rounded-[2rem] shadow-2xl z-10 border-4 border-white h-[600px] w-full object-cover grayscale-[20%] hover:grayscale-0 transition-all duration-700"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuChgZIn_u88QQtWTepWLOSNtVN7ANNwmJjtr_Eu3EE80Qe6ZnxIiLz3nITXGH8ZEnMpRUD0EBL5-bT9Pw3ueMLVRwWL4JlixNuiIPoqQTMkx33MUcpjYY5tLRNRO0W5JHhxMQhU7t8vz_Gp_4pOxJITXm7MisINmYsMYbOoQ2r56zJBArxMwWqBrkWSwss2adkgMjH90K4QLcffWe4Xi4-UMAdBhtBzEmDqI0_aiHnav50tMZh_npUzblneq597_fKQQq2AhNfYsmlS" 
                  />
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Model Performance Section */}
        <div className="bg-slate-50/80">
          <ModelPerformance />
        </div>

        {/* Features */}
        <section className="py-28 bg-white relative overflow-hidden">
          <motion.div 
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] bg-primary/3 rounded-full blur-3xl"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 10, repeat: Infinity }}
          />
          <div className="container mx-auto px-4 relative z-10">
            <motion.div 
              className="text-center max-w-3xl mx-auto mb-20"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={staggerContainer}
            >
                <motion.div 
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-primary/10 to-secondary/10 px-5 py-2 border border-primary/10 mb-6"
                  variants={fadeInUp}
                >
                  <motion.div
                    animate={{ rotate: [0, 360] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  >
                    <Sparkles className="h-4 w-4 text-primary" />
                  </motion.div>
                  <span className="text-xs font-black text-primary uppercase tracking-[0.15em]">Why NovaMater</span>
                </motion.div>
                <motion.h2 
                  className="text-4xl md:text-5xl font-display font-bold mb-6 tracking-tight text-slate-900"
                  variants={fadeInUp}
                >
                  Engineered for{" "}
                  <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Clinical Excellence</span>
                </motion.h2>
                <motion.p 
                  className="text-slate-400 text-lg font-light"
                  variants={fadeInUp}
                >
                  Designed in collaboration with maternal health specialists to ensure reliability where it matters most.
                </motion.p>
            </motion.div>

            <motion.div 
              className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={staggerContainer}
            >
                 {[
                    { icon: Heart, title: "Patient-Centric", desc: "Focuses on minimizing anxiety through clear, explainable results with confidence metrics.", gradient: "from-rose-500 to-pink-600", shadow: "shadow-rose-500/20", image: "/images/heartbeat.svg" },
                    { icon: Lock, title: "Data Secure", desc: "Enterprise-grade encryption for all sensitive medical data with zero-knowledge architecture.", gradient: "from-emerald-500 to-teal-600", shadow: "shadow-emerald-500/20", image: "/images/stethoscope.svg" },
                    { icon: Zap, title: "Real-Time Analysis", desc: "Instant processing of metabolic data for immediate risk stratification in under 2 seconds.", gradient: "from-sky-500 to-blue-600", shadow: "shadow-sky-500/20", image: "/images/dna-helix.svg" }
                 ].map((feature, i) => (
                    <motion.div 
                      key={i} 
                      className="p-8 rounded-[28px] bg-white border border-slate-100 shadow-lg group cursor-default"
                      variants={scaleIn}
                      whileHover={{ y: -10, boxShadow: "0 30px 60px -15px rgba(0, 0, 0, 0.2)" }}
                    >
                        <motion.div 
                          className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${feature.gradient} shadow-lg ${feature.shadow} flex items-center justify-center mb-6 overflow-hidden`}
                          whileHover={{ scale: 1.2, rotate: [0, -5, 5, 0] }}
                          transition={{ duration: 0.4 }}
                        >
                            <Image 
                              src={feature.image} 
                              alt={feature.title} 
                              width={30} 
                              height={30}
                              className="opacity-90"
                            />
                        </motion.div>
                        <h3 className="text-xl font-bold font-display mb-3 text-slate-800">{feature.title}</h3>
                        <p className="text-slate-400 leading-relaxed text-sm">{feature.desc}</p>
                    </motion.div>
                 ))}
            </motion.div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-36 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900" />
          <motion.div 
            className="absolute top-0 left-1/4 h-96 w-96 bg-primary/10 rounded-full blur-3xl"
            animate={{ y: [0, 30, 0], x: [0, 20, 0] }}
            transition={{ duration: 10, repeat: Infinity }}
          />
          <motion.div 
            className="absolute bottom-0 right-1/4 h-96 w-96 bg-secondary/10 rounded-full blur-3xl"
            animate={{ y: [0, -25, 0], x: [0, -15, 0] }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          
          <motion.div 
            className="container mx-auto px-4 relative z-10 text-center space-y-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            <motion.div 
              className="inline-flex items-center gap-2 bg-white/5 backdrop-blur-md rounded-full px-6 py-2.5 border border-white/10"
              variants={fadeInUp}
            >
              <motion.div
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Heart className="h-4 w-4 text-pink-400" />
              </motion.div>
              <span className="text-xs font-black text-purple-300 uppercase tracking-[0.15em]">Join NovaMater</span>
            </motion.div>
            <motion.h2 
              className="text-5xl md:text-7xl font-display font-bold leading-tight max-w-4xl mx-auto tracking-tight text-white"
              variants={fadeInUp}
            >
              Ready to take{" "}
              <span className="bg-gradient-to-r from-purple-300 via-pink-300 to-purple-300 bg-clip-text text-transparent italic">control</span>?
            </motion.h2>
            <motion.p 
              className="text-xl text-purple-200/50 max-w-2xl mx-auto font-light"
              variants={fadeInUp}
            >
              Join thousands of expectant mothers using NovaMater for a safer, more informed pregnancy journey.
            </motion.p>
            <motion.div 
              className="pt-8"
              variants={fadeInUp}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button 
                  onClick={() => router.push('/predict')}
                  className="h-16 px-14 rounded-full bg-white text-slate-900 font-bold text-lg hover:bg-slate-50 transition-all shadow-2xl shadow-white/10"
                >
                  Begin Assessment Protocol
                  <ArrowRight className="ml-3 h-5 w-5" />
                </Button>
              </motion.div>
            </motion.div>
          </motion.div>
        </section>
      </main>

      <footer className="bg-white pb-12 pt-16 border-t border-slate-100">
        <motion.div 
          className="container mx-auto px-4 text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <motion.div 
            className="flex items-center justify-center gap-2 mb-6"
            whileHover={{ scale: 1.05 }}
          >
            <motion.span 
              className="material-symbols-rounded text-primary text-4xl"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              favorite
            </motion.span>
            <span className="font-display font-bold text-2xl tracking-tight text-slate-800">
              Nova<span className="text-primary">Mater</span>
            </span>
          </motion.div>
          <p className="text-slate-400 max-w-md mx-auto mb-8 text-sm">
            Empowering mothers with AI-driven insights for a healthier, safer pregnancy journey.
          </p>
          <div className="border-t border-slate-100 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-slate-400">
            <p>© 2026 NovaMater Health Inc. All rights reserved.</p>
            <div className="flex gap-8 mt-4 md:mt-0">
              <motion.div whileHover={{ x: 3 }}>
                <Link href="#" className="hover:text-primary transition-colors">Privacy Policy</Link>
              </motion.div>
              <motion.div whileHover={{ x: 3 }}>
                <Link href="#" className="hover:text-primary transition-colors">Terms of Service</Link>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </footer>
    </div>
  )
}
