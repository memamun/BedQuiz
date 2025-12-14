"use client"

import { useState } from "react"
import { useQuiz } from "./quiz-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Input } from "@/components/ui/input"
import { Moon, Sun, Download } from "lucide-react"

export default function SetupScreen({ onStart }: { onStart: () => void }) {
  const { quizData, settings, setSettings, startQuiz, darkMode, toggleDarkMode, resetQuiz } = useQuiz()
  const [customRange, setCustomRange] = useState({ start: 1, end: 100 })
  const [showImportModal, setShowImportModal] = useState(false)

  const topics = ["বাংলা", "English", "গণিত", "সাধারণ জ্ঞান"]

  const handleTopicToggle = (topic: string) => {
    setSettings({
      ...settings,
      topics: settings.topics.includes(topic)
        ? settings.topics.filter((t) => t !== topic)
        : [...settings.topics, topic],
    })
  }

  const handleStart = () => {
    startQuiz()
    onStart()
  }

  const exportHistory = () => {
    const history = localStorage.getItem("quizHistory") || "[]"
    const blob = new Blob([history], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `quiz-history-${new Date().toISOString()}.json`
    a.click()
  }

  if (!quizData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg">লোড হচ্ছে...</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex justify-end mb-4">
        <Button variant="outline" size="icon" onClick={toggleDarkMode}>
          {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
      </div>

      <Card className="mb-6">
        <CardHeader className="text-center">
          {quizData.header.lines.map((line, i) => (
            <p key={i} className="text-lg font-semibold">
              {line}
            </p>
          ))}
          <div className="flex justify-center gap-8 mt-4">
            <p className="text-sm">
              <span className="font-medium">সময়:</span> {quizData.header.meta.time}
            </p>
            <p className="text-sm">
              <span className="font-medium">মান:</span> {quizData.header.meta.marks}
            </p>
          </div>
          <p className="text-sm text-muted-foreground mt-2">{quizData.header.instruction}</p>
        </CardHeader>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>কুইজ সেটআপ</CardTitle>
          <CardDescription>আপনার পছন্দ অনুযায়ী কুইজ কনফিগার করুন</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Mode Selection */}
          <div>
            <Label className="text-base font-semibold mb-3 block">মোড নির্বাচন করুন</Label>
            <RadioGroup
              value={settings.mode}
              onValueChange={(value: "practice" | "exam") => setSettings({ ...settings, mode: value })}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="practice" id="practice" />
                <Label htmlFor="practice" className="cursor-pointer">
                  <span className="font-medium">প্র্যাকটিস মোড</span> - তাৎক্ষণিক ফলাফল ও ব্যাখ্যা দেখুন
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="exam" id="exam" />
                <Label htmlFor="exam" className="cursor-pointer">
                  <span className="font-medium">পরীক্ষা মোড</span> - টাইমার সহ, সাবমিটের পর ফলাফল
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Topic Filter */}
          <div>
            <Label className="text-base font-semibold mb-3 block">টপিক নির্বাচন করুন</Label>
            <div className="grid grid-cols-2 gap-3">
              {topics.map((topic) => (
                <div key={topic} className="flex items-center space-x-2">
                  <Checkbox
                    id={topic}
                    checked={settings.topics.includes(topic)}
                    onCheckedChange={() => handleTopicToggle(topic)}
                  />
                  <Label htmlFor={topic} className="cursor-pointer">
                    {topic}
                  </Label>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {settings.topics.length === 0 ? "সব টপিক নির্বাচিত" : `${settings.topics.length} টপিক নির্বাচিত`}
            </p>
          </div>

          {/* Question Range */}
          <div>
            <Label className="text-base font-semibold mb-3 block">প্রশ্ন রেঞ্জ</Label>
            <RadioGroup
              value={settings.questionRange === "all" ? "all" : "custom"}
              onValueChange={(value) =>
                setSettings({
                  ...settings,
                  questionRange: value === "all" ? "all" : customRange,
                })
              }
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="all" id="all" />
                <Label htmlFor="all" className="cursor-pointer">
                  সব প্রশ্ন (১-১০০)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="custom" id="custom" />
                <Label htmlFor="custom" className="cursor-pointer">
                  কাস্টম রেঞ্জ
                </Label>
              </div>
            </RadioGroup>
            {settings.questionRange !== "all" && (
              <div className="flex gap-3 mt-3">
                <Input
                  type="number"
                  placeholder="শুরু"
                  min={1}
                  max={100}
                  value={customRange.start}
                  onChange={(e) => {
                    const start = Number.parseInt(e.target.value) || 1
                    setCustomRange({ ...customRange, start })
                    setSettings({ ...settings, questionRange: { ...customRange, start } })
                  }}
                />
                <Input
                  type="number"
                  placeholder="শেষ"
                  min={1}
                  max={100}
                  value={customRange.end}
                  onChange={(e) => {
                    const end = Number.parseInt(e.target.value) || 100
                    setCustomRange({ ...customRange, end })
                    setSettings({ ...settings, questionRange: { ...customRange, end } })
                  }}
                />
              </div>
            )}
          </div>

          {/* Additional Options */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="includeReview"
                checked={settings.includeReview}
                onCheckedChange={(checked) => setSettings({ ...settings, includeReview: checked as boolean })}
              />
              <Label htmlFor="includeReview" className="cursor-pointer">
                রিভিউ প্রয়োজন এমন প্রশ্ন অন্তর্ভুক্ত করুন
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="shuffleQuestions"
                checked={settings.shuffleQuestions}
                onCheckedChange={(checked) => setSettings({ ...settings, shuffleQuestions: checked as boolean })}
              />
              <Label htmlFor="shuffleQuestions" className="cursor-pointer">
                প্রশ্ন শাফেল করুন
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="shuffleOptions"
                checked={settings.shuffleOptions}
                onCheckedChange={(checked) => setSettings({ ...settings, shuffleOptions: checked as boolean })}
              />
              <Label htmlFor="shuffleOptions" className="cursor-pointer">
                অপশন শাফেল করুন
              </Label>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3">
        <Button onClick={handleStart} size="lg" className="w-full h-14 text-lg font-semibold">
          কুইজ শুরু করুন
        </Button>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" size="lg" onClick={exportHistory}>
            <Download className="mr-2 h-4 w-4" />
            ইতিহাস ডাউনলোড
          </Button>
          <Button variant="outline" size="lg" onClick={resetQuiz}>
            রিসেট
          </Button>
        </div>
      </div>
    </div>
  )
}
