"use client"

import { useState } from "react"
import { useQuiz } from "./quiz-provider"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, XCircle, AlertCircle, Home, Flag, Share2, Download, Trophy, Target } from "lucide-react"
import { cn } from "@/lib/utils"
import { MathText } from "./math-text"

export default function ResultScreen({ onRestart }: { onRestart: () => void }) {
  const { currentQuestions, userAnswers, resetQuiz, settings } = useQuiz()
  const [showWrongOnly, setShowWrongOnly] = useState(false)

  const totalQuestions = currentQuestions.length
  const answeredQuestions = userAnswers.size
  const correctAnswers = Array.from(userAnswers.values()).filter((a) => a.isCorrect).length
  const wrongAnswers = answeredQuestions - correctAnswers
  const skippedQuestions = totalQuestions - answeredQuestions
  const accuracy = answeredQuestions > 0 ? ((correctAnswers / answeredQuestions) * 100).toFixed(1) : "0"
  const scorePercentage = totalQuestions > 0 ? ((correctAnswers / totalQuestions) * 100).toFixed(1) : "0"

  // Topic-wise breakdown
  const topicStats = new Map<string, { correct: number; total: number }>()
  currentQuestions.forEach((q) => {
    const answer = userAnswers.get(q.no)
    if (!topicStats.has(q.topic)) {
      topicStats.set(q.topic, { correct: 0, total: 0 })
    }
    const stats = topicStats.get(q.topic)!
    stats.total++
    if (answer?.isCorrect) {
      stats.correct++
    }
  })

  const handleReportIssue = (question: any) => {
    const snippet = JSON.stringify(question, null, 2)
    navigator.clipboard.writeText(snippet)
    alert("প্রশ্নের JSON কপি করা হয়েছে!")
  }

  const handleRestart = () => {
    resetQuiz()
    onRestart()
  }

  const handleShare = async () => {
    const message = `🎓 আমার কুইজ ফলাফল\n\n✅ সঠিক উত্তর: ${correctAnswers}/${totalQuestions}\n📊 নির্ভুলতা: ${accuracy}%\n🎯 স্কোর: ${scorePercentage}%\n\n${Array.from(
      topicStats.entries(),
    )
      .map(
        ([topic, stats]) =>
          `${topic}: ${stats.correct}/${stats.total} (${((stats.correct / stats.total) * 100).toFixed(0)}%)`,
      )
      .join("\n")}`

    if (navigator.share) {
      try {
        await navigator.share({
          title: "আমার কুইজ ফলাফল",
          text: message,
        })
      } catch (err) {
        console.log("Share cancelled")
      }
    } else {
      navigator.clipboard.writeText(message)
      alert("ফলাফল কপি করা হয়েছে!")
    }
  }

  const handleExport = () => {
    const exportData = {
      date: new Date().toISOString(),
      totalQuestions,
      correctAnswers,
      wrongAnswers,
      skippedQuestions,
      accuracy: `${accuracy}%`,
      scorePercentage: `${scorePercentage}%`,
      topicBreakdown: Array.from(topicStats.entries()).map(([topic, stats]) => ({
        topic,
        correct: stats.correct,
        total: stats.total,
        percentage: `${((stats.correct / stats.total) * 100).toFixed(0)}%`,
      })),
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `quiz-result-${new Date().toISOString().split("T")[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const questionsToShow = showWrongOnly
    ? currentQuestions.filter((q) => {
        const answer = userAnswers.get(q.no)
        return answer && !answer.isCorrect
      })
    : currentQuestions

  const getPerformanceMessage = () => {
    const score = Number.parseFloat(scorePercentage)
    if (score >= 90) return { text: "অসাধারণ! 🌟", color: "text-yellow-600" }
    if (score >= 75) return { text: "খুব ভালো! 🎉", color: "text-green-600" }
    if (score >= 60) return { text: "ভালো চেষ্টা! 👍", color: "text-blue-600" }
    return { text: "আরো চেষ্টা করুন! 💪", color: "text-orange-600" }
  }

  const performance = getPerformanceMessage()

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-green-600 mb-4 shadow-lg">
            <Trophy className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-2">পরীক্ষা সম্পন্ন!</h1>
          <p className={cn("text-3xl font-bold mb-4", performance.color)}>{performance.text}</p>
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full">
            <Target className="h-5 w-5 text-primary" />
            <span className="text-2xl font-bold text-primary">
              {correctAnswers}/{totalQuestions}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="border-l-4 border-l-primary shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center">
                <p className="text-sm font-medium text-muted-foreground mb-1">মোট প্রশ্ন</p>
                <p className="text-3xl font-bold">{totalQuestions}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-green-500 shadow-md hover:shadow-lg transition-shadow bg-gradient-to-br from-green-50 to-white dark:from-green-950/20 dark:to-background">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center">
                <p className="text-sm font-medium text-green-600 mb-1">সঠিক</p>
                <p className="text-3xl font-bold text-green-600">{correctAnswers}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-red-500 shadow-md hover:shadow-lg transition-shadow bg-gradient-to-br from-red-50 to-white dark:from-red-950/20 dark:to-background">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center">
                <p className="text-sm font-medium text-red-600 mb-1">ভুল</p>
                <p className="text-3xl font-bold text-red-600">{wrongAnswers}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-blue-500 shadow-md hover:shadow-lg transition-shadow bg-gradient-to-br from-blue-50 to-white dark:from-blue-950/20 dark:to-background">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center">
                <p className="text-sm font-medium text-blue-600 mb-1">নির্ভুলতা</p>
                <p className="text-3xl font-bold text-blue-600">{accuracy}%</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-6 shadow-md">
          <CardHeader className="bg-gradient-to-r from-primary/10 to-primary/5">
            <CardTitle className="flex items-center gap-2">
              <div className="h-8 w-1 bg-primary rounded-full"></div>
              টপিক অনুযায়ী বিশ্লেষণ
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {Array.from(topicStats.entries()).map(([topic, stats]) => {
                const percentage = stats.total > 0 ? (stats.correct / stats.total) * 100 : 0
                return (
                  <div key={topic} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{topic}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-muted-foreground">
                          {stats.correct} / {stats.total}
                        </span>
                        <span className="text-sm font-semibold min-w-[3rem] text-right">{percentage.toFixed(0)}%</span>
                      </div>
                    </div>
                    <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          percentage >= 75 ? "bg-green-500" : percentage >= 50 ? "bg-yellow-500" : "bg-red-500",
                        )}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-3 mb-6">
          <Button onClick={handleRestart} size="lg" className="flex-1 min-w-[200px]">
            <Home className="h-4 w-4 mr-2" />
            নতুন কুইজ শুরু করুন
          </Button>
          <Button variant="outline" size="lg" onClick={() => setShowWrongOnly(!showWrongOnly)}>
            {showWrongOnly ? "সব দেখান" : "শুধু ভুল দেখান"}
          </Button>
          <Button variant="outline" size="lg" onClick={handleShare}>
            <Share2 className="h-4 w-4 mr-2" />
            শেয়ার করুন
          </Button>
          <Button variant="outline" size="lg" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            ডাউনলোড
          </Button>
        </div>

        {/* Review Section */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <div className="h-8 w-1 bg-primary rounded-full"></div>
            বিস্তারিত রিভিউ
          </h2>
          {questionsToShow.map((question) => {
            const answer = userAnswers.get(question.no)
            const isCorrect = answer?.isCorrect
            const isSkipped = !answer

            return (
              <Card
                key={question.no}
                className={cn(
                  "shadow-md hover:shadow-lg transition-shadow",
                  isCorrect && "border-l-4 border-l-green-500",
                  !isCorrect && !isSkipped && "border-l-4 border-l-red-500",
                  isSkipped && "border-l-4 border-l-yellow-500",
                )}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold">প্রশ্ন {question.no}</span>
                      <Badge variant="secondary">{question.topic}</Badge>
                      {isCorrect && <CheckCircle2 className="h-5 w-5 text-green-600" />}
                      {!isCorrect && !isSkipped && <XCircle className="h-5 w-5 text-red-600" />}
                      {isSkipped && <AlertCircle className="h-5 w-5 text-yellow-600" />}
                    </div>
                    <Button variant="outline" size="sm" onClick={() => handleReportIssue(question)}>
                      <Flag className="h-4 w-4 mr-2" />
                      রিপোর্ট
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <MathText text={question.text} className="text-lg leading-relaxed" />

                  <div className="space-y-2">
                    {question.options.map((option) => {
                      const isUserAnswer = answer?.selectedOption === option.key
                      const isCorrectOption = option.key === question.answerKey

                      return (
                        <div
                          key={option.key}
                          className={cn(
                            "p-3 border-2 rounded-lg",
                            isCorrectOption && "border-green-500 bg-green-50 dark:bg-green-950",
                            isUserAnswer && !isCorrectOption && "border-red-500 bg-red-50 dark:bg-red-950",
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 flex-1">
                              <span className="font-semibold">{option.key.toUpperCase()}.</span>
                              <MathText text={option.text} className="flex-1" />
                            </div>
                            <div className="flex items-center gap-2">
                              {isUserAnswer && <Badge variant="outline">আপনার উত্তর</Badge>}
                              {isCorrectOption && <Badge className="bg-green-600">সঠিক উত্তর</Badge>}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {/* Explanation */}
                  <div className="bg-gradient-to-br from-muted to-muted/50 p-4 rounded-lg border">
                    <p className="font-semibold mb-2 flex items-center gap-2">
                      <div className="h-4 w-1 bg-primary rounded-full"></div>
                      ব্যাখ্যা:
                    </p>
                    <div className="space-y-1">
                      {question.explanation_lines.map((line: string, i: number) => (
                        <MathText key={i} text={line} className="text-sm leading-relaxed" />
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
