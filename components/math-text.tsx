"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

interface MathTextProps {
  text: string
  className?: string
}

export function MathText({ text, className }: MathTextProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [renderedHtml, setRenderedHtml] = useState<string>("")

  useEffect(() => {
    const hasLatex = /\$\$.*?\$\$/g.test(text)

    if (!hasLatex) {
      // No LaTeX, just set the plain text
      setRenderedHtml(text)
      return
    }

    const renderMath = async () => {
      try {
        // Dynamically import KaTeX
        const katex = await import("katex")
        await import("katex/dist/katex.min.css")

        // Split text by $$...$$
        const parts = text.split(/(\$\$.*?\$\$)/g)
        let html = ""

        parts.forEach((part) => {
          if (part.startsWith("$$") && part.endsWith("$$")) {
            // Extract LaTeX content
            const latexContent = part.slice(2, -2)
            try {
              // Render LaTeX to HTML
              const rendered = katex.default.renderToString(latexContent, {
                displayMode: false,
                throwOnError: false,
              })
              html += rendered
            } catch (err) {
              console.error("KaTeX render error:", err)
              html += `<span class="text-red-500">${latexContent}</span>`
            }
          } else {
            // Regular text
            html += part
          }
        })

        setRenderedHtml(html)
      } catch (err) {
        console.error("Failed to load KaTeX:", err)
        setRenderedHtml(text)
      }
    }

    renderMath()
  }, [text])

  if (renderedHtml.includes("<span") || renderedHtml.includes("katex")) {
    return <div ref={containerRef} className={cn(className)} dangerouslySetInnerHTML={{ __html: renderedHtml }} />
  }

  return <div className={cn(className)}>{renderedHtml || text}</div>
}
