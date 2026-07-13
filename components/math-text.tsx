"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import katex from "katex"
import "katex/dist/katex.min.css"

interface MathTextProps {
  text: string
  className?: string
  inline?: boolean
}

export function MathText({ text, className, inline = false }: MathTextProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [renderedHtml, setRenderedHtml] = useState<string>("")

  useEffect(() => {
    if (!text) {
      setRenderedHtml("")
      return
    }

    // Check if the text contains any latex patterns
    const hasLatex = /\$\$|\\\[|\\\(|\$|\\frac|\\sum|\\int|\\alpha|\\beta|\\gamma|\\omega|\\theta|\\pi|\\infty|\\neq|\\leq|\\geq|\\times|\\div|\\pm|\\sqrt|\^|\\_/.test(text)

    if (!hasLatex) {
      setRenderedHtml(text)
      return
    }

    try {
      // Regex to split by delimiters:
      // 1. $$...$$ (Display)
      // 2. \[...\] (Display)
      // 3. \(...\) (Inline)
      // 4. $...$ (Inline) - minimal matching
      const parts = text.split(/(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|(?<!\\)\$[\s\S]*?(?<!\\)\$)/g)

      let html = ""

      parts.forEach((part) => {
        let isMath = false
        let displayMode = false
        let content = part

        if (part.startsWith("$$") && part.endsWith("$$")) {
          isMath = true
          displayMode = true
          content = part.slice(2, -2)
        } else if (part.startsWith("\\[") && part.endsWith("\\]")) {
          isMath = true
          displayMode = true
          content = part.slice(2, -2)
        } else if (part.startsWith("\\(") && part.endsWith("\\)")) {
          isMath = true
          displayMode = false
          content = part.slice(2, -2)
        } else if (part.startsWith("$") && part.endsWith("$") && part.length > 1) {
          isMath = true
          displayMode = false
          content = part.slice(1, -1)
        }

        if (isMath) {
          try {
            const rendered = katex.renderToString(content, {
              displayMode: displayMode,
              throwOnError: false,
              output: "html",
              trust: true
            })
            html += rendered
          } catch (err) {
            console.error("KaTeX render error:", err)
            html += `<span class="text-red-500 font-mono text-xs">${part}</span>`
          }
        } else {
          // Identify potential raw latex without delimiters (fallback)
          // This is risky but helps with the provided dataset which lacks delimiters
          if (/^(\\[a-zA-Z]+|\^|_|[{}]|[0-9a-z]+\^[0-9a-z]+)/.test(part) && part.trim().length < 20 && !part.includes(" ")) {
             try {
                const rendered = katex.renderToString(part, {
                  displayMode: false,
                  throwOnError: false
                })
                html += rendered
             } catch {
                html += part
             }
          } else {
             html += part
          }
        }
      })

      setRenderedHtml(html)
    } catch (err) {
      console.error("Math rendering failed:", err)
      setRenderedHtml(text)
    }
  }, [text])

  if (renderedHtml.includes("<span") || renderedHtml.includes("katex")) {
    return <span ref={containerRef} className={cn("inline-block", className)} dangerouslySetInnerHTML={{ __html: renderedHtml }} />
  }

  return <span className={cn(className)}>{renderedHtml || text}</span>
}
