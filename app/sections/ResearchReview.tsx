'use client'

import { FiArrowLeft, FiGithub, FiGlobe, FiAlertTriangle, FiCheckCircle, FiLoader } from 'react-icons/fi'
import { SiNotion } from 'react-icons/si'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'

interface ResearchReviewProps {
  researchData: any
  loading: boolean
  error: string | null
  onGenerateReport: () => void
  onBack: () => void
  reportLoading: boolean
  activeAgentId: string | null
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-foreground">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-foreground">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-foreground">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm text-foreground/90">{formatInlineText(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm text-foreground/90">{formatInlineText(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm text-foreground/90">{formatInlineText(line)}</p>
      })}
    </div>
  )
}

function formatInlineText(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold text-foreground">{part}</strong> : part)
}

function SkeletonLoader() {
  return (
    <div className="space-y-4 p-6">
      {[1, 2, 3].map((i) => (
        <Card key={i} className="bg-card border-border rounded-xl">
          <CardContent className="p-5 space-y-3">
            <div className="skeleton h-6 w-48 rounded-lg" />
            <div className="skeleton h-4 w-full rounded-lg" />
            <div className="skeleton h-4 w-3/4 rounded-lg" />
            <div className="flex gap-3 mt-3">
              <div className="skeleton h-20 flex-1 rounded-lg" />
              <div className="skeleton h-20 flex-1 rounded-lg" />
              <div className="skeleton h-20 flex-1 rounded-lg" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function FindingSection({ icon: Icon, label, color, content }: { icon: any; label: string; color: string; content: string }) {
  if (!content) return null
  return (
    <div className="rounded-lg bg-background/50 p-3 border border-border/50">
      <div className="flex items-center gap-2 mb-2">
        <Badge variant="outline" className={`text-xs ${color} border-current/30`}>
          <Icon className="w-3 h-3 mr-1" />
          {label}
        </Badge>
      </div>
      <div className="text-sm text-foreground/80">{renderMarkdown(content)}</div>
    </div>
  )
}

export default function ResearchReview({ researchData, loading, error, onGenerateReport, onBack, reportLoading, activeAgentId }: ResearchReviewProps) {
  const summary = researchData?.research_summary
  const toolsEvaluated = Array.isArray(summary?.tools_evaluated) ? summary.tools_evaluated : []

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-card/50">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={onBack} className="text-muted-foreground hover:text-foreground">
            <FiArrowLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
          <div>
            <h2 className="text-lg font-semibold text-foreground">Research Findings</h2>
            <p className="text-xs text-muted-foreground">
              {loading ? 'Analyzing tools across multiple sources...' : `${toolsEvaluated.length} tool${toolsEvaluated.length !== 1 ? 's' : ''} evaluated`}
            </p>
          </div>
        </div>
        {activeAgentId && (
          <Badge variant="outline" className="text-xs text-[hsl(191,97%,70%)] border-[hsl(191,97%,70%)]/30">
            <FiLoader className="w-3 h-3 mr-1 animate-spin" />
            Agent Processing
          </Badge>
        )}
      </div>

      {loading ? (
        <SkeletonLoader />
      ) : error ? (
        <div className="flex-1 flex items-center justify-center p-6">
          <Card className="bg-card border-border rounded-xl max-w-md w-full">
            <CardContent className="flex flex-col items-center py-10 text-center">
              <FiAlertTriangle className="w-10 h-10 text-destructive mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Research Failed</h3>
              <p className="text-sm text-muted-foreground mb-4">{error}</p>
              <Button variant="outline" onClick={onBack} className="rounded-lg">Go Back</Button>
            </CardContent>
          </Card>
        </div>
      ) : (
        <ScrollArea className="flex-1">
          <div className="p-6 max-w-4xl mx-auto space-y-4">
            {summary?.overall_assessment && (
              <Card className="bg-card border-border rounded-xl shadow-lg shadow-[hsl(265,89%,72%)]/5">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-primary">Overall Assessment</CardTitle>
                </CardHeader>
                <CardContent>{renderMarkdown(summary.overall_assessment)}</CardContent>
              </Card>
            )}

            {summary?.cross_cutting_findings && (
              <Card className="bg-card border-border rounded-xl shadow-lg shadow-[hsl(265,89%,72%)]/5">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-[hsl(191,97%,70%)]">Cross-Cutting Findings</CardTitle>
                </CardHeader>
                <CardContent>{renderMarkdown(summary.cross_cutting_findings)}</CardContent>
              </Card>
            )}

            {summary?.conflicting_information && (
              <Card className="bg-card border-border rounded-xl shadow-lg shadow-[hsl(265,89%,72%)]/5 border-[hsl(31,100%,65%)]/20">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-[hsl(31,100%,65%)]">
                    <FiAlertTriangle className="w-4 h-4 inline mr-1.5" />
                    Conflicting Information
                  </CardTitle>
                </CardHeader>
                <CardContent>{renderMarkdown(summary.conflicting_information)}</CardContent>
              </Card>
            )}

            <div>
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Tool Evaluations</h3>
              <Accordion type="multiple" className="space-y-2">
                {toolsEvaluated.map((tool: any, idx: number) => (
                  <AccordionItem key={idx} value={`tool-${idx}`} className="bg-card border border-border rounded-xl overflow-hidden">
                    <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-secondary/30">
                      <div className="flex items-center gap-3 text-left">
                        <span className="font-semibold text-foreground">{tool?.tool_name ?? `Tool ${idx + 1}`}</span>
                        {tool?.viability_rating && (
                          <Badge variant="outline" className="text-xs text-primary border-primary/30">
                            {tool.viability_rating}
                          </Badge>
                        )}
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-4">
                      <div className="space-y-3">
                        <FindingSection icon={FiGithub} label="GitHub" color="text-foreground" content={tool?.github_findings ?? ''} />
                        <FindingSection icon={SiNotion} label="Notion" color="text-[hsl(31,100%,65%)]" content={tool?.notion_findings ?? ''} />
                        <FindingSection icon={FiGlobe} label="Web" color="text-[hsl(191,97%,70%)]" content={tool?.web_findings ?? ''} />
                        {tool?.compatibility_assessment && (
                          <div className="rounded-lg bg-primary/5 p-3 border border-primary/10">
                            <h4 className="text-xs font-semibold text-primary mb-1.5 flex items-center gap-1.5">
                              <FiCheckCircle className="w-3 h-3" /> Compatibility Assessment
                            </h4>
                            <div className="text-sm text-foreground/80">{renderMarkdown(tool.compatibility_assessment)}</div>
                          </div>
                        )}
                        {tool?.key_concerns && (
                          <div className="rounded-lg bg-destructive/5 p-3 border border-destructive/10">
                            <h4 className="text-xs font-semibold text-destructive mb-1.5 flex items-center gap-1.5">
                              <FiAlertTriangle className="w-3 h-3" /> Key Concerns
                            </h4>
                            <div className="text-sm text-foreground/80">{renderMarkdown(tool.key_concerns)}</div>
                          </div>
                        )}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>

            {researchData?.sources_consulted && (
              <Card className="bg-card border-border rounded-xl">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-muted-foreground">Sources Consulted</CardTitle>
                </CardHeader>
                <CardContent>{renderMarkdown(researchData.sources_consulted)}</CardContent>
              </Card>
            )}

            {researchData?.timestamp && (
              <p className="text-xs text-muted-foreground text-center">Research completed: {researchData.timestamp}</p>
            )}

            <div className="h-24" />
          </div>
        </ScrollArea>
      )}

      {!loading && !error && toolsEvaluated.length > 0 && (
        <div className="sticky bottom-0 px-6 py-4 border-t border-border bg-card/95 backdrop-blur-sm">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <p className="text-sm text-muted-foreground">{toolsEvaluated.length} tool{toolsEvaluated.length !== 1 ? 's' : ''} ready for comparison report</p>
            <Button
              onClick={onGenerateReport}
              disabled={reportLoading}
              className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg shadow-lg shadow-[hsl(265,89%,72%)]/10"
            >
              {reportLoading ? (
                <><FiLoader className="w-4 h-4 mr-2 animate-spin" /> Generating Report...</>
              ) : (
                <><FiCheckCircle className="w-4 h-4 mr-2" /> Generate Comparison Report</>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
