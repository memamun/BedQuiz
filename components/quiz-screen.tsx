"use client"
import { useState, useCallback, useMemo } from "react"
import { useQuiz } from "./quiz-provider"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Filter, ChevronRight, CheckCircle2, XCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { MathText } from "./math-text"
import { motion, AnimatePresence } from "framer-motion"
import { Progress } from "@/components/ui/progress"

export default function QuizScreen({ onComplete }: { onComplete: () => void }) {
  const { currentQuestions, userAnswers, saveAnswer, submitQuiz, settings, isQuizSubmitted } = useQuiz()

  const [selectedTopics, setSelectedTopics] = useState<string[]>([])
  const [showFilter, setShowFilter] = useState(false)

  const handleOptionSelect = useCallback(
    (questionNo: number, optionKey: string, answerKey: string, options: any[]) => {
      if (isQuizSubmitted) return
      const isCorrect = optionKey === answerKey
      saveAnswer(questionNo, optionKey, isCorrect, answerKey, settings.shuffleOptions ? options : undefined)
    },
    [isQuizSubmitted, saveAnswer, settings.shuffleOptions],
  )

  const handleSubmit = () => {
    if (confirm("আপনি কি নিশ্চিত যে আপনি সাবমিট করতে চান?")) {
      submitQuiz()
      onComplete()
    }
  }

  const handleTopicToggle = (topic: string) => {
    setSelectedTopics((prev) => (prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]))
  }

  const displayedQuestions = useMemo(
    () =>
      selectedTopics.length > 0 ? currentQuestions.filter((q) => selectedTopics.includes(q.topic)) : currentQuestions,
    [selectedTopics, currentQuestions],
  )

  const availableTopics = useMemo(() => Array.from(new Set(currentQuestions.map((q) => q.topic))), [currentQuestions])

  const progress = (userAnswers.size / displayedQuestions.length) * 100

  if (!currentQuestions.length) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg text-muted-foreground">কোনো প্রশ্ন পাওয়া যায়নি</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60 sticky top-0 z-20 shadow-sm">
        <div className="container mx-auto px-4 py-3">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-4">
                <span className="text-sm font-semibold text-primary">
                    প্রশ্ন: {userAnswers.size} / {displayedQuestions.length}
                    {selectedTopics.length > 0 && <span className="text-muted-foreground ml-1">({currentQuestions.length} এর মধ্যে)</span>}
                </span>
                </div>

                <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setShowFilter(!showFilter)} className="h-8">
                    <Filter className="h-3.5 w-3.5 mr-1.5" />
                    ফিল্টার
                </Button>
                <Button onClick={handleSubmit} size="sm" className="h-8 bg-green-600 hover:bg-green-700 text-white shadow-sm shadow-green-500/20">
                    সাবমিট করুন
                    <ChevronRight className="ml-1 h-3.5 w-3.5" />
                </Button>
                </div>
            </div>
            <Progress value={progress} className="h-1.5 w-full bg-secondary" />
          </div>

          <AnimatePresence>
            {showFilter && (
                <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                >
                <div className="mt-3 p-3 border rounded-lg bg-background/50">
                <Label className="text-sm font-semibold mb-2 block">টপিক ফিল্টার করুন:</Label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {availableTopics.map((topic) => (
                    <div key={topic} className="flex items-center space-x-2">
                        <Checkbox
                        id={`filter-${topic}`}
                        checked={selectedTopics.includes(topic)}
                        onCheckedChange={() => handleTopicToggle(topic)}
                        />
                        <Label htmlFor={`filter-${topic}`} className="cursor-pointer text-sm">
                        {topic}
                        </Label>
                    </div>
                    ))}
                </div>
                {selectedTopics.length > 0 && (
                    <Button variant="ghost" size="sm" onClick={() => setSelectedTopics([])} className="mt-2 text-xs h-7 px-0 text-muted-foreground hover:text-foreground">
                    ফিল্টার রিসেট করুন
                    </Button>
                )}
                </div>
                </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="space-y-8">
          {displayedQuestions.map((question, index) => {
            const currentAnswer = userAnswers.get(question.no)
            const showFeedback = settings.mode === "practice" && currentAnswer

            return (
              <motion.div
                key={question.no}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.4, delay: index < 5 ? index * 0.05 : 0 }}
                id={`question-${question.no}`}
                className="scroll-mt-32 p-1 rounded-xl"
              >
                <div className="bg-card rounded-xl p-6 shadow-sm border hover:shadow-md transition-shadow">
                    {/* Question Header */}
                    <div className="flex items-start gap-4 mb-6">
                        <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm">
                            {question.no}
                        </div>
                        <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2">
                                <Badge variant="secondary" className="text-xs px-2 py-0.5 font-normal bg-secondary hover:bg-secondary">
                                    {question.topic}
                                </Badge>
                                {currentAnswer && (
                                    <Badge variant={currentAnswer.isCorrect ? "default" : "destructive"} className={`text-[10px] px-1.5 py-0 h-5 ${currentAnswer.isCorrect ? "bg-green-500 hover:bg-green-600" : ""}`}>
                                        {currentAnswer.isCorrect ? "সঠিক" : "ভুল"}
                                    </Badge>
                                )}
                            </div>
                            <h3 className="text-lg font-medium leading-relaxed text-foreground/90">
                                <MathText text={question.text} />
                            </h3>
                        </div>
                    </div>

                    {/* Options */}
                    <div className="grid gap-3 pl-0 sm:pl-12">
                    {question.options.map((option) => {
                        const isSelected = currentAnswer?.selectedOption === option.key
                        const isCorrect = option.key === question.answerKey
                        const showCorrect = showFeedback && isCorrect
                        const showWrong = showFeedback && isSelected && !isCorrect

                        let cardClass = "bg-background border-input hover:bg-accent hover:border-accent-foreground/20"
                        if (isSelected) cardClass = "border-primary bg-primary/5 ring-1 ring-primary"
                        if (showCorrect) cardClass = "border-green-500 bg-green-50 dark:bg-green-950/30 ring-1 ring-green-500"
                        if (showWrong) cardClass = "border-red-500 bg-red-50 dark:bg-red-950/30 ring-1 ring-red-500"
                        if (isQuizSubmitted) cardClass += " opacity-70 cursor-not-allowed"

                        return (
                        <button
                            key={option.key}
                            onClick={() =>
                            handleOptionSelect(question.no, option.key, question.answerKey, question.options)
                            }
                            disabled={isQuizSubmitted}
                            className={cn(
                            "group w-full p-4 text-left border rounded-lg transition-all duration-200 relative overflow-hidden",
                            cardClass
                            )}
                        >
                            <div className="flex items-start gap-3 relative z-10">
                            <div className={cn(
                                "flex items-center justify-center w-6 h-6 rounded-full border text-xs font-medium transition-colors",
                                isSelected ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/30 text-muted-foreground group-hover:border-primary/50 group-hover:text-primary",
                                showCorrect && "border-green-500 bg-green-500 text-white",
                                showWrong && "border-red-500 bg-red-500 text-white"
                            )}>
                                {option.key.toUpperCase()}
                            </div>
                            <div className="flex-1 text-sm sm:text-base font-normal">
                                <MathText text={option.text} />
                            </div>
                            {showCorrect && <CheckCircle2 className="h-5 w-5 text-green-600 absolute right-4 top-4" />}
                            {showWrong && <XCircle className="h-5 w-5 text-red-600 absolute right-4 top-4" />}
                            </div>
                        </button>
                        )
                    })}
                    </div>

                    <AnimatePresence>
                        {showFeedback && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                        >
                            <div
                                className={cn(
                                "mt-4 p-4 rounded-lg border text-sm sm:pl-12",
                                currentAnswer.isCorrect
                                    ? "border-green-200 bg-green-50/50 dark:border-green-900 dark:bg-green-950/20"
                                    : "border-red-200 bg-red-50/50 dark:border-red-900 dark:bg-red-950/20",
                                )}
                            >
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="font-semibold text-sm">সঠিক উত্তর:</span>
                                    <Badge variant="outline" className="text-base font-bold px-2 border-foreground/20">
                                        {question.answerKey.toUpperCase()}
                                    </Badge>
                                    <span className="text-muted-foreground mx-1">-</span>
                                    <MathText text={question.answerText} className="font-medium" />
                                </div>

                                <div className="space-y-2 mt-3 pt-3 border-t border-border/50">
                                <p className="font-semibold text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                                    <div className="w-1 h-3 bg-primary/50 rounded-full"></div>
                                    ব্যাখ্যা
                                </p>
                                {question.explanation_lines.map((line, i) => (
                                    <div key={i} className="text-muted-foreground">
                                    <MathText text={line} className="leading-relaxed" />
                                    </div>
                                ))}
                                </div>
                            </div>
                        </motion.div>
                        )}
                    </AnimatePresence>
                </div>
              </motion.div>
            )
          })}
        </div>

        <div className="mt-12 mb-8 flex justify-center">
          <Button onClick={handleSubmit} size="lg" className="w-full sm:w-auto min-w-[200px] h-12 text-lg font-semibold shadow-lg shadow-green-500/20 bg-green-600 hover:bg-green-700 hover:scale-105 transition-all">
            কুইজ সাবমিট করুন
          </Button>
        </div>
      </div>
    </div>
  )
}
