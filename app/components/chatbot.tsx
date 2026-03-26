"use client"

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { MessageSquare, Send, X, Bot, AlertTriangle, Sparkles } from "lucide-react"
import { usePrediction } from "@/lib/PredictionContext"

interface Message {
  id: string
  text: string
  sender: "user" | "bot"
  timestamp: Date
  mode?: "assistant" | "emergency"
  intent?: string
}

// Generate a unique session ID for conversation memory
function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

// Simple markdown-like text formatter
function formatBotText(text: string): React.ReactNode {
  // Split by lines
  const lines = text.split('\n')
  
  return lines.map((line, index) => {
    // Handle headers (** at start and end)
    if (line.match(/^\*\*[^*]+\*\*$/)) {
      const content = line.replace(/^\*\*|\*\*$/g, '')
      return (
        <div key={index} className="font-semibold text-teal-700 mt-2 mb-1">
          {content}
        </div>
      )
    }
    
    // Handle bullet points
    if (line.match(/^[•✅❌⚠️🌟✨💚🩺📊🥗🏃‍♀️😴🌙📋📝🏥🚨📞]/)) {
      return (
        <div key={index} className="ml-2 my-0.5">
          {processInlineFormatting(line)}
        </div>
      )
    }
    
    // Handle numbered lists or emoji bullets
    if (line.match(/^\d+\.|^-\s|^\*\s/)) {
      return (
        <div key={index} className="ml-2 my-0.5">
          {processInlineFormatting(line)}
        </div>
      )
    }
    
    // Regular line
    if (line.trim() === '') {
      return <div key={index} className="h-2" />
    }
    
    return (
      <div key={index} className="my-0.5">
        {processInlineFormatting(line)}
      </div>
    )
  })
}

// Process inline bold text
function processInlineFormatting(text: string): React.ReactNode {
  // Handle **bold** inline
  const parts = text.split(/(\*\*[^*]+\*\*)/)
  
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>
    }
    return <span key={i}>{part}</span>
  })
}

export function ChatBot() {
  const { gmdResult, riskResult, age, bmi, gmdProbability, riskProbability } = usePrediction()
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [hasShownWelcome, setHasShownWelcome] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)
  
  // Session ID for conversation memory (persists across messages)
  const sessionId = useMemo(() => generateSessionId(), [])

  const getRiskLevel = useCallback((): "low" | "medium" | "high" | null => {
    if (!riskResult) return null
    const text = riskResult.toLowerCase()
    if (text.includes("high")) return "high"
    if (text.includes("medium") || text.includes("moderate")) return "medium"
    if (text.includes("low")) return "low"
    return null
  }, [riskResult])

  // Build personalized welcome message based on results
  const buildWelcomeMessage = useCallback(() => {
    const level = getRiskLevel()
    const gmdPositive = gmdResult === 1
    
    let greeting = "Hi! I'm Nova, your health assistant. 💚\n\n"
    
    if (gmdResult !== null || level) {
      greeting += "**I can see your assessment results:**\n"
      
      if (gmdResult !== null) {
        greeting += gmdPositive 
          ? "• GDM Screening: Indicators suggest monitoring needed\n"
          : "• GDM Screening: No concerning indicators\n"
      }
      
      if (level) {
        greeting += `• Risk Level: ${level.charAt(0).toUpperCase() + level.slice(1)}\n`
      }
      
      if (bmi) {
        greeting += `• BMI: ${bmi.toFixed(1)}\n`
      }
      
      greeting += "\nI can help you understand these results, give lifestyle tips, or just chat about your concerns. What would you like to know?"
    } else {
      greeting += "I can help with pregnancy health questions, GDM info, and lifestyle advice. How can I help you today?"
    }
    
    return greeting
  }, [gmdResult, getRiskLevel, bmi])

  // Auto-open chatbot for high-risk assessments with personalized message
  useEffect(() => {
    const level = getRiskLevel()
    if (gmdResult !== null && level === "high" && !isOpen && !hasShownWelcome) {
      setIsOpen(true)
      setHasShownWelcome(true)
      const intro: Message = {
        id: "auto-advice",
        text: buildWelcomeMessage(),
        sender: "bot",
        timestamp: new Date(),
        mode: "assistant",
        intent: "general",
      }
      setMessages([intro])
    }
  }, [gmdResult, getRiskLevel, isOpen, hasShownWelcome, buildWelcomeMessage])

  // Show welcome when opening chatbot manually if results exist
  useEffect(() => {
    if (isOpen && messages.length === 0 && !hasShownWelcome) {
      setHasShownWelcome(true)
      const welcome: Message = {
        id: "welcome",
        text: buildWelcomeMessage(),
        sender: "bot",
        timestamp: new Date(),
        mode: "assistant",
        intent: "greeting",
      }
      setMessages([welcome])
    }
  }, [isOpen, messages.length, hasShownWelcome, buildWelcomeMessage])

  // Auto-scroll to latest message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" })
    }
  }, [messages])

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: "user",
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue("")
    setIsLoading(true)

    try {
      const riskLevel = getRiskLevel()

      const response = await fetch("http://localhost:8000/chatbot", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: inputValue,
          session_id: sessionId,
          risk_level: riskLevel,
          gdm_prediction: gmdResult,
          age: age,
          bmi: bmi,
          gdm_probability: gmdProbability,
          risk_probability: riskProbability,
        }),
      })

      if (!response.ok) {
        throw new Error("Chatbot request failed")
      }

      const data: { mode: "assistant" | "emergency"; intent: string; response: string } = await response.json()

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: data.response,
        sender: "bot",
        timestamp: new Date(),
        mode: data.mode,
        intent: data.intent,
      }
      setMessages(prev => [...prev, botMessage])
    } catch (error) {
      const fallback: Message = {
        id: (Date.now() + 2).toString(),
        text:
          "I was not able to reach the clinical assistant service. " +
          "Please check that the backend server is running and try again.\n\n" +
          "This system provides guidance only and is not a medical diagnosis.",
        sender: "bot",
        timestamp: new Date(),
        mode: "assistant",
        intent: "general",
      }
      setMessages(prev => [...prev, fallback])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      {/* Chat Button */}
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-4 right-4 rounded-full w-14 h-14 bg-teal-600 hover:bg-teal-700 shadow-lg z-50"
        >
          <MessageSquare className="w-6 h-6" />
        </Button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <Card className="fixed bottom-4 right-4 w-80 h-96 shadow-xl z-50 bg-sky-50 border border-sky-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-600" />
              <span className="text-teal-800">Nova</span>
              <span className="text-xs text-slate-500 font-normal">AI Assistant</span>
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
              className="h-6 w-6 p-0"
            >
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>

          <CardContent className="flex flex-col h-80">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto space-y-2 mb-4 pr-1">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-2 rounded-lg text-sm ${
                      message.sender === 'user'
                        ? 'bg-teal-600 text-white'
                        : message.mode === 'emergency'
                          ? 'bg-red-50 border border-red-300 text-red-800'
                          : 'bg-white border border-sky-200 text-slate-800'
                    }`}
                  >
                    {message.mode === 'emergency' && (
                      <div className="flex items-center gap-1 mb-1 text-xs font-semibold">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Potential emergency</span>
                      </div>
                    )}
                    <div className="whitespace-pre-line text-sm leading-relaxed">
                      {message.sender === 'bot' ? formatBotText(message.text) : message.text}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 p-2 rounded-lg">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="flex gap-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask about pregnancy health..."
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                className="flex-1"
              />
              <Button
                onClick={handleSendMessage}
                disabled={isLoading || !inputValue.trim()}
                size="sm"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  )
}
