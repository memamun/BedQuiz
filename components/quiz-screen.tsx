"use client"
import { useState, useCallback, useMemo } from "react"
import { useQuiz } from "./quiz-provider"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Filter } from "lucide-react"
import { cn } from "@/lib/utils"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { MathText } from "./math-text"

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

  if (!currentQuestions.length) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg">কোনো প্রশ্ন পাওয়া যায়নি</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card sticky top-0 z-10 shadow-sm">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">
                মোট প্রশ্ন: {displayedQuestions.length}
                {selectedTopics.length > 0 && ` (${currentQuestions.length} এর মধ্যে)`}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowFilter(!showFilter)}>
                <Filter className="h-4 w-4 mr-1" />
                ফিল্টার
              </Button>
              <Button onClick={handleSubmit} size="sm" className="bg-green-600 hover:bg-green-700">
                সাবমিট করুন
              </Button>
            </div>
          </div>

          {showFilter && (
            <div className="mt-3 p-3 border rounded bg-background">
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
                <Button variant="ghost" size="sm" onClick={() => setSelectedTopics([])} className="mt-2 text-xs h-7">
                  সব দেখান
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="space-y-8">
          {displayedQuestions.map((question, index) => {
            const currentAnswer = userAnswers.get(question.no)
            const showFeedback = settings.mode === "practice" && currentAnswer

            return (
              <div key={question.no} id={`question-${question.no}`} className="scroll-mt-20">
                {/* Question Header */}
                <div className="flex items-start gap-3 mb-3">
                  <span className="text-base font-bold min-w-[3rem]">{question.no}.</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="secondary" className="text-xs">
                        {question.topic}
                      </Badge>
                    </div>
                    <MathText text={question.text} className="text-base leading-relaxed" />
                  </div>
                </div>

                {/* Options */}
                <div className="ml-12 space-y-2">
                  {question.options.map((option) => {
                    const isSelected = currentAnswer?.selectedOption === option.key
                    const isCorrect = option.key === question.answerKey
                    const showCorrect = showFeedback && isCorrect
                    const showWrong = showFeedback && isSelected && !isCorrect

                    return (
                      <button
                        key={option.key}
                        onClick={() =>
                          handleOptionSelect(question.no, option.key, question.answerKey, question.options)
                        }
                        disabled={isQuizSubmitted}
                        className={cn(
                          "w-full p-3 text-left border rounded transition-colors text-sm",
                          "hover:border-primary hover:bg-accent active:scale-[0.99]",
                          isSelected && "border-primary bg-accent font-medium",
                          showCorrect && "border-green-500 bg-green-50 dark:bg-green-950",
                          showWrong && "border-red-500 bg-red-50 dark:bg-red-950",
                          isQuizSubmitted && "cursor-not-allowed opacity-60",
                        )}
                      >
                        <div className="flex items-start gap-2">
                          <span className="font-semibold text-muted-foreground min-w-[1.5rem]">
                            {option.key.toUpperCase()})
                          </span>
                          <MathText text={option.text} className="leading-relaxed" />
                        </div>
                      </button>
                    )
                  })}
                </div>

                {showFeedback && (
                  <div
                    className={cn(
                      "ml-12 mt-3 p-3 rounded border text-sm",
                      currentAnswer.isCorrect
                        ? "border-green-500 bg-green-50 dark:bg-green-950"
                        : "border-red-500 bg-red-50 dark:bg-red-950",
                    )}
                  >
                    <p className="font-semibold mb-1">{currentAnswer.isCorrect ? "✓ সঠিক" : "✗ ভুল"}</p>
                    <p className="mb-2">
                      <span className="font-medium">সঠিক উত্তর:</span> {question.answerKey.toUpperCase()}){" "}
                      {question.answerText}
                    </p>
                    <div className="space-y-1 text-xs">
                      <p className="font-medium">ব্যাখ্যা:</p>
                      {question.explanation_lines.map((line, i) => (
                        <div key={i}>
                          <MathText text={line} className="leading-relaxed" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Divider between questions */}
                {index < displayedQuestions.length - 1 && <div className="border-b mt-6"></div>}
              </div>
            )
          })}
        </div>

        <div className="mt-8 mb-6">
          <Button onClick={handleSubmit} size="lg" className="w-full bg-green-600 hover:bg-green-700">
            সাবমিট করুন
          </Button>
        </div>
      </div>
    </div>
  )
}
