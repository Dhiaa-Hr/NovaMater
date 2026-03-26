"use client"

import React, { createContext, useContext, useState, useEffect } from 'react'

export interface PredictionHistoryItem {
  id: string
  date: string
  age: number
  bmi: number
  gmdResult: number
  riskResult: string | null
}

interface PredictionContextType {
  // Current prediction state
  gmdResult: number | null
  riskResult: string | null
  age: number | null
  bmi: number | null
  gmdProbability: number | null
  riskProbability: number | null

  // Setters
  setGmdResult: (result: number | null) => void
  setRiskResult: (result: string | null) => void
  setAge: (age: number | null) => void
  setBmi: (bmi: number | null) => void
  setGmdProbability: (prob: number | null) => void
  setRiskProbability: (prob: number | null) => void

  // History management
  history: PredictionHistoryItem[]
  saveToHistory: () => void
  clearHistory: () => void

  // Reset
  resetPredictions: () => void
}

const PredictionContext = createContext<PredictionContextType | undefined>(undefined)

export function PredictionProvider({ children }: { children: React.ReactNode }) {
  const [gmdResult, setGmdResult] = useState<number | null>(null)
  const [riskResult, setRiskResult] = useState<string | null>(null)
  const [age, setAge] = useState<number | null>(null)
  const [bmi, setBmi] = useState<number | null>(null)
  const [gmdProbability, setGmdProbability] = useState<number | null>(null)
  const [riskProbability, setRiskProbability] = useState<number | null>(null)
  const [history, setHistory] = useState<PredictionHistoryItem[]>([])

  // Load history from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('predictionHistory')
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory))
      } catch (error) {
        console.error('Failed to parse prediction history:', error)
      }
    }
  }, [])

  // Save history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('predictionHistory', JSON.stringify(history))
  }, [history])

  const saveToHistory = () => {
    if (gmdResult !== null && riskResult && age && bmi) {
      const newItem: PredictionHistoryItem = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        age,
        bmi,
        gmdResult,
        riskResult
      }
      setHistory(prev => [newItem, ...prev])
    }
  }

  const clearHistory = () => {
    setHistory([])
  }

  const resetPredictions = () => {
    setGmdResult(null)
    setRiskResult(null)
    setAge(null)
    setBmi(null)
    setGmdProbability(null)
    setRiskProbability(null)
  }

  return (
    <PredictionContext.Provider value={{
      gmdResult,
      riskResult,
      age,
      bmi,
      gmdProbability,
      riskProbability,
      setGmdResult,
      setRiskResult,
      setAge,
      setBmi,
      setGmdProbability,
      setRiskProbability,
      history,
      saveToHistory,
      clearHistory,
      resetPredictions
    }}>
      {children}
    </PredictionContext.Provider>
  )
}

export function usePrediction() {
  const context = useContext(PredictionContext)
  if (context === undefined) {
    throw new Error('usePrediction must be used within a PredictionProvider')
  }
  return context
}
