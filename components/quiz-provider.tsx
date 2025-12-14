"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect, useCallback } from "react"

interface Option {
  key: string
  text: string
}

interface Question {
  no: number
  topic: string
  lang: string
  text: string
  options: Option[]
  answerKey: string
  answerText: string
  explanation_lines: string[]
  needs_review: boolean
}

interface QuizData {
  header: {
    lines: string[]
    meta: {
      time: string
      marks: string
    }
    instruction: string
  }
  subject: string
  questions: Question[]
}

interface UserAnswer {
  questionNo: number
  selectedOption: string
  isCorrect: boolean
  originalAnswerKey: string
  shuffledOptions?: Option[]
}

interface QuizSettings {
  mode: "practice" | "exam"
  topics: string[]
  questionRange: { start: number; end: number } | "all"
  includeReview: boolean
  shuffleQuestions: boolean
  shuffleOptions: boolean
}

interface QuizContextType {
  quizData: QuizData | null
  settings: QuizSettings
  setSettings: (settings: QuizSettings) => void
  currentQuestions: Question[]
  currentQuestionIndex: number
  setCurrentQuestionIndex: (index: number) => void
  userAnswers: Map<number, UserAnswer>
  saveAnswer: (
    questionNo: number,
    selectedOption: string,
    isCorrect: boolean,
    originalAnswerKey: string,
    shuffledOptions?: Option[],
  ) => void
  clearAnswer: (questionNo: number) => void
  flaggedQuestions: Set<number>
  toggleFlag: (questionNo: number) => void
  startQuiz: () => void
  submitQuiz: () => void
  isQuizStarted: boolean
  isQuizSubmitted: boolean
  timeRemaining: number
  resetQuiz: () => void
  darkMode: boolean
  toggleDarkMode: () => void
}

const QuizContext = createContext<QuizContextType | undefined>(undefined)

export function QuizProvider({ children }: { children: React.ReactNode }) {
  const [quizData, setQuizData] = useState<QuizData | null>(null)
  const [settings, setSettings] = useState<QuizSettings>({
    mode: "practice",
    topics: [],
    questionRange: "all",
    includeReview: false,
    shuffleQuestions: false,
    shuffleOptions: false,
  })
  const [currentQuestions, setCurrentQuestions] = useState<Question[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [userAnswers, setUserAnswers] = useState<Map<number, UserAnswer>>(new Map())
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<number>>(new Set())
  const [isQuizStarted, setIsQuizStarted] = useState(false)
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false)
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [darkMode, setDarkMode] = useState(false)

  // Load quiz data
  useEffect(() => {
    fetch("/data/quiz-data.json")
      .then((res) => res.json())
      .then((data) => setQuizData(data))
      .catch((err) => console.error("Failed to load quiz data:", err))
  }, [])

  // Load saved state from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("quizState")
    if (saved) {
      try {
        const state = JSON.parse(saved)
        if (state.userAnswers) {
          setUserAnswers(new Map(state.userAnswers))
        }
        if (state.flaggedQuestions) {
          setFlaggedQuestions(new Set(state.flaggedQuestions))
        }
        if (state.currentQuestionIndex !== undefined) {
          setCurrentQuestionIndex(state.currentQuestionIndex)
        }
        if (state.isQuizStarted) {
          setIsQuizStarted(state.isQuizStarted)
        }
        if (state.isQuizSubmitted) {
          setIsQuizSubmitted(state.isQuizSubmitted)
        }
        if (state.settings) {
          setSettings(state.settings)
        }
      } catch (err) {
        console.error("Failed to parse saved state:", err)
      }
    }

    const savedDarkMode = localStorage.getItem("darkMode")
    if (savedDarkMode) {
      setDarkMode(savedDarkMode === "true")
    }
  }, [])

  // Save state to localStorage
  useEffect(() => {
    if (isQuizStarted) {
      const state = {
        userAnswers: Array.from(userAnswers.entries()),
        flaggedQuestions: Array.from(flaggedQuestions),
        currentQuestionIndex,
        isQuizStarted,
        isQuizSubmitted,
        settings,
      }
      localStorage.setItem("quizState", JSON.stringify(state))
    }
  }, [userAnswers, flaggedQuestions, currentQuestionIndex, isQuizStarted, isQuizSubmitted, settings])

  // Save dark mode preference
  useEffect(() => {
    localStorage.setItem("darkMode", darkMode.toString())
    if (darkMode) {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
  }, [darkMode])

  const startQuiz = useCallback(() => {
    if (!quizData) return

    localStorage.removeItem("quizState")

    let filteredQuestions = [...quizData.questions]

    // Filter by topics
    if (settings.topics.length > 0) {
      filteredQuestions = filteredQuestions.filter((q) => settings.topics.includes(q.topic))
    }

    // Filter by needs_review
    if (!settings.includeReview) {
      filteredQuestions = filteredQuestions.filter((q) => !q.needs_review)
    }

    // Filter by question range
    if (settings.questionRange !== "all") {
      const { start, end } = settings.questionRange
      filteredQuestions = filteredQuestions.filter((q) => q.no >= start && q.no <= end)
    }

    // Shuffle questions if enabled
    if (settings.shuffleQuestions) {
      filteredQuestions = [...filteredQuestions].sort(() => Math.random() - 0.5)
    }

    // Shuffle options if enabled
    if (settings.shuffleOptions) {
      filteredQuestions = filteredQuestions.map((q) => ({
        ...q,
        options: [...q.options].sort(() => Math.random() - 0.5),
      }))
    }

    setCurrentQuestions(filteredQuestions)
    setUserAnswers(new Map())
    setFlaggedQuestions(new Set())
    setIsQuizStarted(true)
    setIsQuizSubmitted(false)
    setCurrentQuestionIndex(0)

    setTimeRemaining(0)
  }, [quizData, settings])

  const saveAnswer = useCallback(
    (
      questionNo: number,
      selectedOption: string,
      isCorrect: boolean,
      originalAnswerKey: string,
      shuffledOptions?: Option[],
    ) => {
      setUserAnswers((prev) => {
        const newMap = new Map(prev)
        newMap.set(questionNo, { questionNo, selectedOption, isCorrect, originalAnswerKey, shuffledOptions })
        return newMap
      })
    },
    [],
  )

  const clearAnswer = useCallback((questionNo: number) => {
    setUserAnswers((prev) => {
      const newMap = new Map(prev)
      newMap.delete(questionNo)
      return newMap
    })
  }, [])

  const toggleFlag = useCallback((questionNo: number) => {
    setFlaggedQuestions((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(questionNo)) {
        newSet.delete(questionNo)
      } else {
        newSet.add(questionNo)
      }
      return newSet
    })
  }, [])

  const submitQuiz = useCallback(() => {
    setIsQuizSubmitted(true)

    // Save attempt to history
    const attempt = {
      date: new Date().toISOString(),
      mode: settings.mode,
      totalQuestions: currentQuestions.length,
      correct: Array.from(userAnswers.values()).filter((a) => a.isCorrect).length,
      wrong: Array.from(userAnswers.values()).filter((a) => !a.isCorrect).length,
      skipped: currentQuestions.length - userAnswers.size,
      timeTaken: settings.mode === "exam" ? quizData?.header.meta.time || "" : "N/A",
      settings,
    }

    const history = JSON.parse(localStorage.getItem("quizHistory") || "[]")
    history.push(attempt)
    localStorage.setItem("quizHistory", JSON.stringify(history))
  }, [currentQuestions, userAnswers, settings, quizData])

  const resetQuiz = useCallback(() => {
    setUserAnswers(new Map())
    setFlaggedQuestions(new Set())
    setCurrentQuestionIndex(0)
    setIsQuizStarted(false)
    setIsQuizSubmitted(false)
    setTimeRemaining(0)
    setCurrentQuestions([])
    localStorage.removeItem("quizState")
  }, [])

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev)
  }, [])

  return (
    <QuizContext.Provider
      value={{
        quizData,
        settings,
        setSettings,
        currentQuestions,
        currentQuestionIndex,
        setCurrentQuestionIndex,
        userAnswers,
        saveAnswer,
        clearAnswer,
        flaggedQuestions,
        toggleFlag,
        startQuiz,
        submitQuiz,
        isQuizStarted,
        isQuizSubmitted,
        timeRemaining,
        resetQuiz,
        darkMode,
        toggleDarkMode,
      }}
    >
      {children}
    </QuizContext.Provider>
  )
}

export function useQuiz() {
  const context = useContext(QuizContext)
  if (!context) {
    throw new Error("useQuiz must be used within QuizProvider")
  }
  return context
}
