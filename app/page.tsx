"use client"

import { useState, useEffect } from "react"
import { QuizProvider } from "@/components/quiz-provider"
import SetupScreen from "@/components/setup-screen"
import QuizScreen from "@/components/quiz-screen"
import ResultScreen from "@/components/result-screen"

export default function Home() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null
  }

  return (
    <QuizProvider>
      <main className="min-h-screen bg-background">
        <QuizContent />
      </main>
    </QuizProvider>
  )
}

function QuizContent() {
  const [screen, setScreen] = useState<"setup" | "quiz" | "result">("setup")

  return (
    <>
      {screen === "setup" && <SetupScreen onStart={() => setScreen("quiz")} />}
      {screen === "quiz" && <QuizScreen onComplete={() => setScreen("result")} />}
      {screen === "result" && <ResultScreen onRestart={() => setScreen("setup")} />}
    </>
  )
}
