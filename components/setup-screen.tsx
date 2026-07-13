"use client"

import { useState } from "react"
import { useQuiz } from "./quiz-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Input } from "@/components/ui/input"
import { Moon, Sun, Download, Play, RefreshCw, Settings2, BookOpen, Clock } from "lucide-react"
import { motion } from "framer-motion"

export default function SetupScreen({ onStart }: { onStart: () => void }) {
  const { quizData, settings, setSettings, startQuiz, darkMode, toggleDarkMode, resetQuiz } = useQuiz()
  const [customRange, setCustomRange] = useState({ start: 1, end: 100 })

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
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <header className="flex justify-between items-center mb-8">
            <div>
               <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-violet-500">
                  বিএড ভর্তি পরীক্ষা কুইজ
               </h1>
               <p className="text-muted-foreground text-sm">বাংলাদেশ উন্মুক্ত বিশ্ববিদ্যালয়</p>
            </div>
          <Button variant="ghost" size="icon" onClick={toggleDarkMode} className="rounded-full">
            {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
        </header>

        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
        >
            <Card className="mb-6 border-none shadow-lg bg-card/80 backdrop-blur-sm">
            <CardHeader className="text-center pb-6 border-b">
                <div className="flex justify-center mb-4">
                    <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                        <BookOpen className="h-8 w-8 text-primary" />
                    </div>
                </div>
                <CardTitle className="text-2xl mb-2">{quizData.header.lines[0]}</CardTitle>
                <CardDescription className="text-lg">{quizData.header.lines[1]}</CardDescription>
                <div className="flex justify-center gap-6 mt-6">
                <div className="flex items-center gap-2 text-sm bg-secondary px-3 py-1 rounded-full">
                    <Clock className="h-4 w-4 text-primary" />
                    <span className="font-medium">সময়:</span> {quizData.header.meta.time}
                </div>
                <div className="flex items-center gap-2 text-sm bg-secondary px-3 py-1 rounded-full">
                    <Settings2 className="h-4 w-4 text-primary" />
                    <span className="font-medium">মান:</span> {quizData.header.meta.marks}
                </div>
                </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-8">
                {/* Mode Selection */}
                <div className="bg-muted/50 p-4 rounded-xl">
                <Label className="text-base font-semibold mb-4 block flex items-center gap-2">
                    <div className="w-1 h-4 bg-primary rounded-full"></div>
                    মোড নির্বাচন করুন
                </Label>
                <RadioGroup
                    value={settings.mode}
                    onValueChange={(value: "practice" | "exam") => setSettings({ ...settings, mode: value })}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                    <div className={`flex items-start space-x-3 p-3 rounded-lg border-2 transition-all cursor-pointer ${settings.mode === 'practice' ? 'border-primary bg-primary/5' : 'border-transparent bg-background hover:bg-accent'}`}>
                        <RadioGroupItem value="practice" id="practice" className="mt-1" />
                        <Label htmlFor="practice" className="cursor-pointer">
                            <span className="font-medium block text-base mb-1">প্র্যাকটিস মোড</span>
                            <span className="text-xs text-muted-foreground leading-relaxed">তাৎক্ষণিক ফলাফল ও ব্যাখ্যা দেখুন। শেখার জন্য সেরা।</span>
                        </Label>
                    </div>
                    <div className={`flex items-start space-x-3 p-3 rounded-lg border-2 transition-all cursor-pointer ${settings.mode === 'exam' ? 'border-primary bg-primary/5' : 'border-transparent bg-background hover:bg-accent'}`}>
                        <RadioGroupItem value="exam" id="exam" className="mt-1" />
                        <Label htmlFor="exam" className="cursor-pointer">
                            <span className="font-medium block text-base mb-1">পরীক্ষা মোড</span>
                            <span className="text-xs text-muted-foreground leading-relaxed">টাইমার সহ, সব শেষে ফলাফল। নিজেকে যাচাই করার জন্য।</span>
                        </Label>
                    </div>
                </RadioGroup>
                </div>

                {/* Topic Filter */}
                <div>
                <Label className="text-base font-semibold mb-4 block flex items-center gap-2">
                    <div className="w-1 h-4 bg-primary rounded-full"></div>
                    টপিক নির্বাচন করুন
                </Label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {topics.map((topic) => {
                        const isSelected = settings.topics.includes(topic)
                        return (
                            <div
                                key={topic}
                                onClick={() => handleTopicToggle(topic)}
                                className={`
                                    flex items-center space-x-2 p-3 rounded-lg border cursor-pointer transition-all
                                    ${isSelected ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-accent'}
                                `}
                            >
                                <Checkbox
                                    id={topic}
                                    checked={isSelected}
                                    onCheckedChange={() => handleTopicToggle(topic)}
                                    className={`border-2 ${isSelected ? 'border-primary-foreground data-[state=checked]:bg-primary-foreground data-[state=checked]:text-primary' : ''}`}
                                />
                                <Label htmlFor={topic} className="cursor-pointer font-medium w-full pointer-events-none">
                                    {topic}
                                </Label>
                            </div>
                        )
                    })}
                </div>
                </div>

                {/* Question Range */}
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                         <Label className="text-base font-semibold block flex items-center gap-2">
                            <div className="w-1 h-4 bg-primary rounded-full"></div>
                            প্রশ্ন রেঞ্জ
                        </Label>
                         <RadioGroup
                        value={settings.questionRange === "all" ? "all" : "custom"}
                        onValueChange={(value) =>
                            setSettings({
                            ...settings,
                            questionRange: value === "all" ? "all" : customRange,
                            })
                        }
                        className="space-y-3"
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
                        <div className="flex gap-3 ml-6 animate-in slide-in-from-left-2 fade-in duration-300">
                            <div className="grid gap-1.5">
                                <Label className="text-xs">শুরু</Label>
                                <Input
                                type="number"
                                min={1}
                                max={100}
                                value={customRange.start}
                                onChange={(e) => {
                                    const start = Number.parseInt(e.target.value) || 1
                                    setCustomRange({ ...customRange, start })
                                    setSettings({ ...settings, questionRange: { ...customRange, start } })
                                }}
                                className="w-24"
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label className="text-xs">শেষ</Label>
                                <Input
                                type="number"
                                min={1}
                                max={100}
                                value={customRange.end}
                                onChange={(e) => {
                                    const end = Number.parseInt(e.target.value) || 100
                                    setCustomRange({ ...customRange, end })
                                    setSettings({ ...settings, questionRange: { ...customRange, end } })
                                }}
                                className="w-24"
                                />
                            </div>
                        </div>
                        )}
                    </div>

                    <div className="space-y-4">
                        <Label className="text-base font-semibold block flex items-center gap-2">
                            <div className="w-1 h-4 bg-primary rounded-full"></div>
                            অতিরিক্ত অপশন
                        </Label>
                        <div className="space-y-3 bg-muted/30 p-4 rounded-lg">
                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="includeReview"
                                    checked={settings.includeReview}
                                    onCheckedChange={(checked) => setSettings({ ...settings, includeReview: checked as boolean })}
                                />
                                <Label htmlFor="includeReview" className="cursor-pointer">
                                    রিভিউ প্রয়োজন প্রশ্ন অন্তর্ভুক্ত করুন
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
                    </div>
                </div>

            </CardContent>
            </Card>

            <div className="flex flex-col gap-4">
            <Button onClick={handleStart} size="lg" className="w-full h-14 text-lg font-bold shadow-xl shadow-primary/20 transition-all hover:scale-[1.01]">
                <Play className="mr-2 h-5 w-5 fill-current" />
                কুইজ শুরু করুন
            </Button>
            <div className="grid grid-cols-2 gap-4">
                <Button variant="outline" size="lg" onClick={exportHistory} className="bg-card hover:bg-accent border-none shadow-sm">
                <Download className="mr-2 h-4 w-4" />
                ইতিহাস ডাউনলোড
                </Button>
                <Button variant="outline" size="lg" onClick={resetQuiz} className="bg-card hover:bg-accent border-none shadow-sm">
                <RefreshCw className="mr-2 h-4 w-4" />
                রিসেট
                </Button>
            </div>
            </div>
        </motion.div>
      </div>
    </div>
  )
}
