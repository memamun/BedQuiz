"use client"

import { useState } from "react"
import { useQuiz } from "./quiz-provider"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, XCircle, AlertCircle, Home, Flag, Share2, Download, Trophy, Target, PieChart as PieIcon, ListChecks } from "lucide-react"
import { cn } from "@/lib/utils"
import { MathText } from "./math-text"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts"
import { motion } from "framer-motion"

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

  const chartData = [
    { name: "সঠিক", value: correctAnswers, color: "var(--color-green-500)" },
    { name: "ভুল", value: wrongAnswers, color: "var(--color-red-500)" },
    { name: "এড়িয়ে গেছেন", value: skippedQuestions, color: "var(--color-slate-300)" },
  ].filter(d => d.value > 0);

  const COLORS = ['#22c55e', '#ef4444', '#94a3b8'];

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
    if (score >= 80) return { text: "অসাধারণ! 🌟", color: "text-green-600", sub: "আপনি খুব ভালো করেছেন!" }
    if (score >= 60) return { text: "খুব ভালো! 🎉", color: "text-blue-600", sub: "চালিয়ে যান!" }
    if (score >= 40) return { text: "ভালো চেষ্টা! 👍", color: "text-orange-600", sub: "আরও প্র্যাকটিস প্রয়োজন।" }
    return { text: "আরও চেষ্টা করুন! 💪", color: "text-red-600", sub: "হতাশ হবেন না, আবার চেষ্টা করুন।" }
  }

  const performance = getPerformanceMessage()

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 py-8">
      <div className="container mx-auto px-4 max-w-6xl">

        {/* Header Section */}
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-10 text-center"
        >
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 mb-6 shadow-xl ring-4 ring-background">
            <Trophy className="h-12 w-12 text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-3">পরীক্ষা সম্পন্ন!</h1>
          <p className={cn("text-2xl font-bold mb-2", performance.color)}>{performance.text}</p>
          <p className="text-muted-foreground">{performance.sub}</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Pie Chart Card */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="md:col-span-1"
            >
                <Card className="h-full flex flex-col items-center justify-center shadow-md">
                    <CardHeader className="pb-0">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <PieIcon className="h-5 w-5 text-muted-foreground" />
                            ফলাফল সারাংশ
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="w-full h-[250px] relative">
                         <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={chartData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {chartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value: number) => [value, 'প্রশ্ন']} />
                                <Legend verticalAlign="bottom" height={36}/>
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none flex-col">
                            <span className="text-3xl font-bold">{scorePercentage}%</span>
                            <span className="text-xs text-muted-foreground">স্কোর</span>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Quick Stats */}
            <motion.div
                 initial={{ opacity: 0, scale: 0.95 }}
                 animate={{ opacity: 1, scale: 1 }}
                 transition={{ delay: 0.2 }}
                 className="md:col-span-2 grid grid-cols-2 gap-4"
            >
                <Card className="bg-card shadow-sm border hover:border-primary/50 transition-colors">
                    <CardContent className="pt-6 flex flex-col items-center justify-center h-full">
                        <Target className="h-8 w-8 text-blue-500 mb-2" />
                        <p className="text-muted-foreground text-sm font-medium">নির্ভুলতা</p>
                        <p className="text-3xl font-bold text-foreground">{accuracy}%</p>
                    </CardContent>
                </Card>
                <Card className="bg-card shadow-sm border hover:border-green-500/50 transition-colors">
                    <CardContent className="pt-6 flex flex-col items-center justify-center h-full">
                         <CheckCircle2 className="h-8 w-8 text-green-500 mb-2" />
                        <p className="text-muted-foreground text-sm font-medium">সঠিক উত্তর</p>
                        <p className="text-3xl font-bold text-green-600">{correctAnswers}</p>
                    </CardContent>
                </Card>
                <Card className="bg-card shadow-sm border hover:border-red-500/50 transition-colors">
                    <CardContent className="pt-6 flex flex-col items-center justify-center h-full">
                        <XCircle className="h-8 w-8 text-red-500 mb-2" />
                        <p className="text-muted-foreground text-sm font-medium">ভুল উত্তর</p>
                        <p className="text-3xl font-bold text-red-600">{wrongAnswers}</p>
                    </CardContent>
                </Card>
                 <Card className="bg-card shadow-sm border hover:border-orange-500/50 transition-colors">
                    <CardContent className="pt-6 flex flex-col items-center justify-center h-full">
                        <ListChecks className="h-8 w-8 text-orange-500 mb-2" />
                        <p className="text-muted-foreground text-sm font-medium">মোট উত্তর</p>
                        <p className="text-3xl font-bold text-foreground">{answeredQuestions} <span className="text-lg text-muted-foreground font-normal">/ {totalQuestions}</span></p>
                    </CardContent>
                </Card>
            </motion.div>
        </div>

        {/* Topic Breakdown */}
        <motion.div
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: 0.3 }}
        >
            <Card className="mb-8 shadow-md">
            <CardHeader className="border-b bg-muted/20">
                <CardTitle className="flex items-center gap-2 text-lg">
                <div className="h-6 w-1 bg-primary rounded-full"></div>
                টপিক অনুযায়ী বিশ্লেষণ
                </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
                <div className="space-y-6">
                {Array.from(topicStats.entries()).map(([topic, stats]) => {
                    const percentage = stats.total > 0 ? (stats.correct / stats.total) * 100 : 0
                    return (
                    <div key={topic} className="space-y-2">
                        <div className="flex items-center justify-between">
                        <span className="font-medium text-base">{topic}</span>
                        <div className="flex items-center gap-3">
                            <span className="text-sm text-muted-foreground">
                            {stats.correct} / {stats.total}
                            </span>
                            <span className="text-sm font-bold min-w-[3rem] text-right">{percentage.toFixed(0)}%</span>
                        </div>
                        </div>
                        <div className="w-full h-2.5 bg-secondary rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className={cn(
                            "h-full rounded-full transition-all",
                            percentage >= 75 ? "bg-green-500" : percentage >= 50 ? "bg-yellow-500" : "bg-red-500",
                            )}
                        ></motion.div>
                        </div>
                    </div>
                    )
                })}
                </div>
            </CardContent>
            </Card>
        </motion.div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3 mb-10 justify-center">
          <Button onClick={handleRestart} size="lg" className="flex-1 min-w-[200px] max-w-[300px] h-12 text-base font-semibold shadow-lg shadow-primary/20">
            <Home className="h-4 w-4 mr-2" />
            নতুন কুইজ
          </Button>
          <Button variant="outline" size="lg" onClick={() => setShowWrongOnly(!showWrongOnly)} className="min-w-[160px]">
            {showWrongOnly ? "সব দেখান" : "শুধু ভুল দেখান"}
          </Button>
          <Button variant="secondary" size="lg" onClick={handleShare}>
            <Share2 className="h-4 w-4 mr-2" />
            শেয়ার
          </Button>
          <Button variant="secondary" size="lg" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            ডাউনলোড
          </Button>
        </div>

        {/* Review Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold flex items-center gap-2">
                <div className="h-8 w-1 bg-primary rounded-full"></div>
                বিস্তারিত রিভিউ
            </h2>
            <Badge variant="outline" className="text-sm font-normal">
                {questionsToShow.length} টি প্রশ্ন দেখানো হচ্ছে
            </Badge>
          </div>

          <div className="grid gap-6">
          {questionsToShow.map((question, idx) => {
            const answer = userAnswers.get(question.no)
            const isCorrect = answer?.isCorrect
            const isSkipped = !answer

            return (
              <motion.div
                key={question.no}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx < 5 ? idx * 0.1 : 0 }}
              >
                  <Card
                    className={cn(
                    "shadow-sm hover:shadow-md transition-all overflow-hidden border-l-[6px]",
                    isCorrect && "border-l-green-500",
                    !isCorrect && !isSkipped && "border-l-red-500",
                    isSkipped && "border-l-gray-400",
                    )}
                >
                    <CardHeader className="bg-muted/10 pb-4">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                        <span className="flex items-center justify-center w-8 h-8 rounded-full bg-background border shadow-sm text-sm font-bold">
                            {question.no}
                        </span>
                        <Badge variant="secondary" className="font-normal">{question.topic}</Badge>
                        {isCorrect && <div className="flex items-center text-green-600 text-sm font-medium"><CheckCircle2 className="h-4 w-4 mr-1"/> সঠিক</div>}
                        {!isCorrect && !isSkipped && <div className="flex items-center text-red-600 text-sm font-medium"><XCircle className="h-4 w-4 mr-1"/> ভুল</div>}
                        {isSkipped && <div className="flex items-center text-gray-500 text-sm font-medium"><AlertCircle className="h-4 w-4 mr-1"/> এড়িয়ে গেছেন</div>}
                        </div>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground" onClick={() => handleReportIssue(question)}>
                        <Flag className="h-4 w-4" />
                        </Button>
                    </div>
                    </CardHeader>
                    <CardContent className="space-y-5 pt-4">
                    <div className="text-lg font-medium leading-relaxed">
                        <MathText text={question.text} />
                    </div>

                    <div className="grid gap-2">
                        {question.options.map((option) => {
                        const isUserAnswer = answer?.selectedOption === option.key
                        const isCorrectOption = option.key === question.answerKey

                        return (
                            <div
                            key={option.key}
                            className={cn(
                                "p-3 border rounded-lg flex items-center justify-between transition-colors",
                                isCorrectOption ? "border-green-500 bg-green-50 dark:bg-green-950/30" : "bg-card",
                                isUserAnswer && !isCorrectOption ? "border-red-500 bg-red-50 dark:bg-red-950/30" : "",
                                !isUserAnswer && !isCorrectOption ? "opacity-70" : ""
                            )}
                            >
                            <div className="flex items-center gap-3 flex-1">
                                <span className={cn(
                                    "w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold border",
                                    isCorrectOption ? "bg-green-500 text-white border-green-500" :
                                    (isUserAnswer ? "bg-red-500 text-white border-red-500" : "bg-muted text-muted-foreground border-border")
                                )}>
                                    {option.key.toUpperCase()}
                                </span>
                                <MathText text={option.text} className="text-sm font-medium" />
                            </div>
                            <div className="flex items-center gap-2">
                                {isUserAnswer && !isCorrectOption && <Badge variant="destructive" className="h-5 text-[10px]">আপনার উত্তর</Badge>}
                                {isCorrectOption && <Badge className="bg-green-600 h-5 text-[10px] hover:bg-green-600">সঠিক উত্তর</Badge>}
                            </div>
                            </div>
                        )
                        })}
                    </div>

                    {/* Explanation */}
                    <div className="bg-muted/30 p-4 rounded-lg border border-border/50 text-sm">
                        <p className="font-semibold mb-2 text-primary flex items-center gap-2 text-xs uppercase tracking-wider">
                            <div className="h-3 w-1 bg-primary rounded-full"></div>
                            ব্যাখ্যা
                        </p>
                        <div className="space-y-1 text-muted-foreground">
                        {question.explanation_lines.map((line: string, i: number) => (
                            <MathText key={i} text={line} className="leading-relaxed block" />
                        ))}
                        </div>
                    </div>
                    </CardContent>
                </Card>
              </motion.div>
            )
          })}
          </div>
        </div>
      </div>
    </div>
  )
}
