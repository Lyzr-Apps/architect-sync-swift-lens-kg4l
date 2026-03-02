'use client'

import { FiArrowLeft, FiDownload, FiAlertTriangle, FiCheckCircle, FiLoader } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

interface ComparisonReportProps {
  reportData: any
  reportFiles: any[]
  loading: boolean
  error: string | null
  onBack: () => void
  onBackToDashboard: () => void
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

function scoreColor(score: string): string {
  const num = parseFloat(score)
  if (!isNaN(num)) {
    if (num >= 7) return 'bg-[hsl(135,94%,60%)]/20 text-[hsl(135,94%,60%)]'
    if (num >= 4) return 'bg-[hsl(31,100%,65%)]/20 text-[hsl(31,100%,65%)]'
    return 'bg-destructive/20 text-destructive'
  }
  const lower = (score ?? '').toLowerCase()
  if (lower.includes('high') || lower.includes('good') || lower.includes('excellent') || lower.includes('strong')) return 'bg-[hsl(135,94%,60%)]/20 text-[hsl(135,94%,60%)]'
  if (lower.includes('medium') || lower.includes('moderate') || lower.includes('fair')) return 'bg-[hsl(31,100%,65%)]/20 text-[hsl(31,100%,65%)]'
  if (lower.includes('low') || lower.includes('poor') || lower.includes('weak')) return 'bg-destructive/20 text-destructive'
  return 'bg-muted text-muted-foreground'
}

function effortBadge(effort: string) {
  const lower = (effort ?? '').toLowerCase()
  let color = 'bg-muted text-muted-foreground'
  if (lower.includes('low')) color = 'bg-[hsl(135,94%,60%)]/20 text-[hsl(135,94%,60%)]'
  else if (lower.includes('very high')) color = 'bg-destructive/20 text-destructive'
  else if (lower.includes('high')) color = 'bg-[hsl(31,100%,65%)]/20 text-[hsl(31,100%,65%)]'
  else if (lower.includes('medium')) color = 'bg-[hsl(191,97%,70%)]/20 text-[hsl(191,97%,70%)]'
  return <Badge variant="outline" className={`text-xs ${color} border-current/20`}>{effort}</Badge>
}

function SkeletonLoader() {
  return (
    <div className="space-y-4 p-6 max-w-5xl mx-auto">
      <div className="skeleton h-8 w-64 rounded-lg" />
      <div className="skeleton h-4 w-full rounded-lg" />
      <div className="skeleton h-4 w-3/4 rounded-lg" />
      <div className="skeleton h-40 w-full rounded-xl mt-4" />
      <div className="skeleton h-32 w-full rounded-xl" />
      <div className="skeleton h-32 w-full rounded-xl" />
    </div>
  )
}

export default function ComparisonReport({ reportData, reportFiles, loading, error, onBack, onBackToDashboard, activeAgentId }: ComparisonReportProps) {
  const matrix = Array.isArray(reportData?.compatibility_matrix) ? reportData.compatibility_matrix : []
  const tradeOffs = Array.isArray(reportData?.trade_off_analysis) ? reportData.trade_off_analysis : []
  const recommendations = Array.isArray(reportData?.ranked_recommendations) ? reportData.ranked_recommendations : []
  const files = Array.isArray(reportFiles) ? reportFiles : []
  const matrixDimensions = ['technical_compatibility', 'implementation_effort', 'performance', 'scalability', 'security', 'compliance']
  const dimensionLabels: Record<string, string> = {
    technical_compatibility: 'Technical',
    implementation_effort: 'Effort',
    performance: 'Perf.',
    scalability: 'Scale',
    security: 'Security',
    compliance: 'Compliance',
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-card/50">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={onBack} className="text-muted-foreground hover:text-foreground">
            <FiArrowLeft className="w-4 h-4 mr-1" />
            Research
          </Button>
          <div>
            <h2 className="text-lg font-semibold text-foreground">{reportData?.report_title ?? 'Comparison Report'}</h2>
            <p className="text-xs text-muted-foreground">Detailed analysis and recommendations</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {activeAgentId && (
            <Badge variant="outline" className="text-xs text-[hsl(191,97%,70%)] border-[hsl(191,97%,70%)]/30">
              <FiLoader className="w-3 h-3 mr-1 animate-spin" />
              Generating
            </Badge>
          )}
          {files.length > 0 && (
            <a href={files[0]?.file_url} target="_blank" rel="noopener noreferrer">
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg">
                <FiDownload className="w-4 h-4 mr-1" />
                Download PDF
              </Button>
            </a>
          )}
        </div>
      </div>

      {loading ? (
        <SkeletonLoader />
      ) : error ? (
        <div className="flex-1 flex items-center justify-center p-6">
          <Card className="bg-card border-border rounded-xl max-w-md w-full">
            <CardContent className="flex flex-col items-center py-10 text-center">
              <FiAlertTriangle className="w-10 h-10 text-destructive mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Report Generation Failed</h3>
              <p className="text-sm text-muted-foreground mb-4">{error}</p>
              <Button variant="outline" onClick={onBack} className="rounded-lg">Go Back</Button>
            </CardContent>
          </Card>
        </div>
      ) : (
        <ScrollArea className="flex-1">
          <div className="p-6 max-w-5xl mx-auto space-y-6">
            {reportData?.executive_summary && (
              <Card className="bg-card border-border rounded-xl shadow-lg shadow-[hsl(265,89%,72%)]/5">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-primary">Executive Summary</CardTitle>
                </CardHeader>
                <CardContent>{renderMarkdown(reportData.executive_summary)}</CardContent>
              </Card>
            )}

            {matrix.length > 0 && (
              <Card className="bg-card border-border rounded-xl shadow-lg shadow-[hsl(265,89%,72%)]/5">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-foreground">Compatibility Matrix</CardTitle>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border">
                        <TableHead className="text-muted-foreground">Tool</TableHead>
                        {matrixDimensions.map((d) => (
                          <TableHead key={d} className="text-muted-foreground text-center text-xs">{dimensionLabels[d] ?? d}</TableHead>
                        ))}
                        <TableHead className="text-muted-foreground text-center text-xs">Overall</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {matrix.map((row: any, idx: number) => (
                        <TableRow key={idx} className="border-border">
                          <TableCell className="font-medium text-foreground text-sm">{row?.tool_name ?? '-'}</TableCell>
                          {matrixDimensions.map((d) => (
                            <TableCell key={d} className="text-center">
                              <Badge variant="outline" className={`text-xs ${scoreColor(row?.[d] ?? '')} border-current/20`}>
                                {row?.[d] ?? '-'}
                              </Badge>
                            </TableCell>
                          ))}
                          <TableCell className="text-center">
                            <Badge className={`text-xs font-bold ${scoreColor(row?.overall_score ?? '')} border-0`}>
                              {row?.overall_score ?? '-'}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}

            {tradeOffs.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Trade-Off Analysis</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {tradeOffs.map((item: any, idx: number) => (
                    <Card key={idx} className="bg-card border-border rounded-xl shadow-lg shadow-[hsl(265,89%,72%)]/5">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-semibold text-foreground">{item?.tool_name ?? `Tool ${idx + 1}`}</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {item?.pros && (
                          <div className="rounded-lg bg-[hsl(135,94%,60%)]/5 p-3 border border-[hsl(135,94%,60%)]/10">
                            <h4 className="text-xs font-semibold text-[hsl(135,94%,60%)] mb-1 flex items-center gap-1"><FiCheckCircle className="w-3 h-3" /> Pros</h4>
                            <div className="text-sm text-foreground/80">{renderMarkdown(item.pros)}</div>
                          </div>
                        )}
                        {item?.cons && (
                          <div className="rounded-lg bg-destructive/5 p-3 border border-destructive/10">
                            <h4 className="text-xs font-semibold text-destructive mb-1 flex items-center gap-1"><FiAlertTriangle className="w-3 h-3" /> Cons</h4>
                            <div className="text-sm text-foreground/80">{renderMarkdown(item.cons)}</div>
                          </div>
                        )}
                        {item?.risk_factors && (
                          <div className="rounded-lg bg-[hsl(31,100%,65%)]/5 p-3 border border-[hsl(31,100%,65%)]/10">
                            <h4 className="text-xs font-semibold text-[hsl(31,100%,65%)] mb-1">Risk Factors</h4>
                            <div className="text-sm text-foreground/80">{renderMarkdown(item.risk_factors)}</div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {recommendations.length > 0 && (
              <Card className="bg-card border-border rounded-xl shadow-lg shadow-[hsl(265,89%,72%)]/5">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-foreground">Ranked Recommendations</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {recommendations.map((rec: any, idx: number) => (
                    <div key={idx} className="flex gap-4 p-3 rounded-lg bg-background/50 border border-border/50">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center text-sm font-bold">
                        {rec?.rank ?? idx + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-semibold text-foreground text-sm">{rec?.tool_name ?? '-'}</span>
                          {rec?.effort_estimate && effortBadge(rec.effort_estimate)}
                          {rec?.timeline && (
                            <Badge variant="outline" className="text-xs text-muted-foreground border-border">{rec.timeline}</Badge>
                          )}
                        </div>
                        {rec?.rationale && <div className="text-sm text-foreground/80">{renderMarkdown(rec.rationale)}</div>}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {reportData?.security_compliance_notes && (
              <Card className="bg-card border-border rounded-xl shadow-lg shadow-[hsl(265,89%,72%)]/5">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-[hsl(326,100%,68%)]">Security & Compliance Notes</CardTitle>
                </CardHeader>
                <CardContent>{renderMarkdown(reportData.security_compliance_notes)}</CardContent>
              </Card>
            )}

            {reportData?.next_steps && (
              <Card className="bg-card border-border rounded-xl shadow-lg shadow-[hsl(265,89%,72%)]/5">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-[hsl(135,94%,60%)]">Next Steps</CardTitle>
                </CardHeader>
                <CardContent>{renderMarkdown(reportData.next_steps)}</CardContent>
              </Card>
            )}

            {reportData?.caveats && (
              <Card className="bg-card border-border rounded-xl shadow-lg shadow-[hsl(265,89%,72%)]/5">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-muted-foreground">Caveats</CardTitle>
                </CardHeader>
                <CardContent>{renderMarkdown(reportData.caveats)}</CardContent>
              </Card>
            )}

            <div className="flex items-center justify-center gap-3 pt-4 pb-8">
              <Button variant="outline" onClick={onBackToDashboard} className="rounded-lg border-border text-muted-foreground hover:text-foreground">
                Back to Dashboard
              </Button>
              {files.length > 0 && (
                <a href={files[0]?.file_url} target="_blank" rel="noopener noreferrer">
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg">
                    <FiDownload className="w-4 h-4 mr-1" />
                    Download Full Report
                  </Button>
                </a>
              )}
            </div>
          </div>
        </ScrollArea>
      )}
    </div>
  )
}
