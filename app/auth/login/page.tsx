"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Eye, EyeOff, Lock, Mail, Loader2, Sparkles, ShieldCheck } from "lucide-react"
import { BackgroundPaths } from "@/components/ui/background-paths"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      // OAuth2 expects form data with 'username' field (we use email as username)
      const formData = new URLSearchParams()
      formData.append("username", email)
      formData.append("password", password)

      const response = await fetch("http://localhost:8000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData.toString(),
      })

      const data = await response.json()

      if (response.ok) {
        localStorage.setItem("access_token", data.access_token)
        router.push("/dashboard")
      } else {
        // Handle both string and array error formats from FastAPI
        let errorMsg = "Invalid email or password"
        if (data.detail) {
          if (typeof data.detail === "string") {
            errorMsg = data.detail
          } else if (Array.isArray(data.detail) && data.detail.length > 0) {
            errorMsg = data.detail[0].msg || data.detail[0].message || errorMsg
          }
        }
        setError(errorMsg)
      }
    } catch (err) {
      setError("An error occurred. Please try again later.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      <main className="relative z-10 h-full">
        <BackgroundPaths backgroundOnly={true} variant="dark-purple">
          <div className="container mx-auto px-4 py-24 flex items-center justify-center min-h-[80vh]">
            <Card className="w-full max-w-md bg-white/90 backdrop-blur-2xl border border-slate-100 shadow-2xl rounded-[40px] overflow-hidden">
              <div className="bg-primary p-12 text-center text-white relative">
                 <div className="absolute top-0 right-0 p-8 opacity-20">
                    <ShieldCheck className="h-24 w-24" />
                 </div>
                 <Sparkles className="h-8 w-8 mx-auto mb-4 opacity-70" />
                 <h1 className="text-3xl font-display font-bold">Portal <span className="italic opacity-80 text-2xl">Access</span></h1>
                 <p className="text-white/60 text-sm mt-2 font-medium tracking-wide">Enter your clinical credentials</p>
              </div>

              <CardContent className="p-10">
                <form onSubmit={handleLogin} className="space-y-6">
                  {error && (
                    <div className="p-4 rounded-2xl bg-red-50 border border-red-100 text-red-600 text-xs font-bold animate-shake">
                      {error}
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-xs font-black uppercase text-slate-400 ml-1">Email Protocol</Label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="doctor@novamater.med"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="pl-12 h-12 rounded-2xl bg-slate-50 border-slate-100 focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center ml-1">
                      <Label htmlFor="password" className="text-xs font-black uppercase text-slate-400">Security Key</Label>
                      <Link href="#" className="text-[10px] font-bold text-primary hover:underline">Reset?</Link>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="pl-12 pr-12 h-12 rounded-2xl bg-slate-50 border-slate-100 focus:bg-white transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-14 bg-primary text-white font-black uppercase tracking-widest rounded-2xl shadow-xl hover:shadow-primary/20 hover:-translate-y-0.5 transition-all"
                    disabled={isLoading}
                  >
                    {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Authorize Access"}
                  </Button>
                </form>
              </CardContent>

              <CardFooter className="pb-10 pt-0 px-10 text-center flex flex-col gap-4">
                <div className="text-xs text-slate-400 font-bold">
                  New researcher?{" "}
                  <Link href="/auth/register" className="text-primary hover:underline">
                    Initialize Account
                  </Link>
                </div>
              </CardFooter>
            </Card>
          </div>
        </BackgroundPaths>
      </main>
    </div>
  )
}
