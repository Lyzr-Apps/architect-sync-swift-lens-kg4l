'use client'

import React from 'react'
import { FiArrowLeft, FiDownload, FiAlertTriangle, FiCheckCircle, FiLoader, FiShield, FiTarget } from 'react-icons/fi'

interface ComparisonReportProps {
  reportData: any
  reportFiles: any[]
  loading: boolean
  error: string | null
  onBack: () => void
  onBackToDashboard: () => void
}

/* Render basic markdown */
function RenderText({ text }: { text: string | undefined | null }) {
  if (!text) return null
  const lines = String(text).split('\n')
  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-2 text-foreground">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-2 text-foreground">{line.slice(3)}</h3>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm text-foreground/85">{renderBold(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm text-foreground/85">{renderBold(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-0.5" />
        return <p key={i} className="text-sm text-foreground/85 leading-relaxed">{renderBold(line)}</p>
      })}
    </div>
  )
}

function renderBold(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((p, i) => i % 2 === 1 ? <strong key={i} className="font-semibold text-foreground">{p}</strong> : p)
}

/* Score color helper */
function getScoreStyle(score: string): { bg: string; fg: string } {
  const num = parseFloat(score)
  if (!isNaN(num)) {
    if (num >= 7) return { bg: 'hsl(135 94% 60% / 0.15)', fg: 'hsl(135 94% 60%)' }
    if (num >= 4) return { bg: 'hsl(31 100% 65% / 0.15)', fg: 'hsl(31 100% 65%)' }
    return { bg: 'hsl(0 100% 62% / 0.15)', fg: 'hsl(0 100% 62%)' }
  }
  const lower = (score || '').toLowerCase()
  if (lower.includes('high') || lower.includes('good') || lower.includes('excellent')) return { bg: 'hsl(135 94% 60% / 0.15)', fg: 'hsl(135 94% 60%)' }
  if (lower.includes('medium') || lower.includes('moderate')) return { bg: 'hsl(31 100% 65% / 0.15)', fg: 'hsl(31 100% 65%)' }
  if (lower.includes('low') || lower.includes('poor')) return { bg: 'hsl(0 100% 62% / 0.15)', fg: 'hsl(0 100% 62%)' }
  return { bg: 'hsl(232 16% 28%)', fg: 'hsl(228 10% 62%)' }
}

function ScoreBadge({ score }: { score: string }) {
  const { bg, fg } = getScoreStyle(score)
  return (
    <span className="text-xs font-semibold px-2 py-0.5 rounded-md" style={{ background: bg, color: fg }}>
      {score || '-'}
    </span>
  )
}

function EffortBadge({ effort }: { effort: string }) {
  const lower = (effort || '').toLowerCase()
  let bg = 'hsl(232 16% 28%)', fg = 'hsl(228 10% 62%)'
  if (lower.includes('low')) { bg = 'hsl(135 94% 60% / 0.15)'; fg = 'hsl(135 94% 60%)' }
  else if (lower.includes('very high')) { bg = 'hsl(0 100% 62% / 0.15)'; fg = 'hsl(0 100% 62%)' }
  else if (lower.includes('high')) { bg = 'hsl(31 100% 65% / 0.15)'; fg = 'hsl(31 100% 65%)' }
  else if (lower.includes('medium')) { bg = 'hsl(191 97% 70% / 0.15)'; fg = 'hsl(191 97% 70%)' }
  return (
    <span className="text-xs font-medium px-2 py-0.5 rounded-md" style={{ background: bg, color: fg }}>
      {effort}
    </span>
  )
}

const REPORT_STEPS = [
  { label: 'Analyzing research data', detail: 'Reading and structuring findings from all sources' },
  { label: 'Building compatibility matrix', detail: 'Scoring each tool across 6 evaluation dimensions' },
  { label: 'Evaluating trade-offs', detail: 'Identifying pros, cons, and risk factors for each tool' },
  { label: 'Generating recommendations', detail: 'Ranking tools based on overall assessment and fit' },
  { label: 'Compiling final report', detail: 'Assembling executive summary, next steps, and PDF' },
]

function SkeletonLoader() {
  const [activeStep, setActiveStep] = React.useState(0)

  React.useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep(prev => (prev < REPORT_STEPS.length - 1 ? prev + 1 : prev))
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Report generation progress */}
      <div className="rounded-xl border border-border p-5" style={{ background: 'hsl(232 16% 18%)', boxShadow: '0 4px 20px hsl(265 89% 72% / 0.06)' }}>
        <div className="flex items-center gap-2 mb-4">
          <FiLoader className="w-4 h-4 animate-spin" style={{ color: 'hsl(265 89% 72%)' }} />
          <h3 className="text-sm font-semibold" style={{ color: 'hsl(265 89% 72%)' }}>Report Generation</h3>
        </div>
        {/* Step progress bar */}
        <div className="flex gap-1.5 mb-4">
          {REPORT_STEPS.map((_, idx) => (
            <div
              key={idx}
              className="flex-1 h-1.5 rounded-full transition-all duration-700"
              style={{
                background: idx <= activeStep ? 'hsl(265 89% 72%)' : 'hsl(232 16% 28%)',
                opacity: idx <= activeStep ? 1 : 0.4,
              }}
            />
          ))}
        </div>
        <p className="text-sm font-medium text-foreground">{REPORT_STEPS[activeStep]?.label}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{REPORT_STEPS[activeStep]?.detail}</p>
      </div>

      {/* Skeleton content */}
      <div className="skeleton h-8 w-72" />
      <div className="skeleton h-4 w-full" />
      <div className="skeleton h-4 w-4/5" />
      <div className="skeleton h-48 w-full mt-4 rounded-xl" />
      <div className="skeleton h-36 w-full rounded-xl" />
      <div className="skeleton h-36 w-full rounded-xl" />
    </div>
  )
}

const DIMENSIONS = [
  { key: 'technical_compatibility', label: 'Technical' },
  { key: 'implementation_effort', label: 'Effort' },
  { key: 'performance', label: 'Perf.' },
  { key: 'scalability', label: 'Scale' },
  { key: 'security', label: 'Security' },
  { key: 'compliance', label: 'Compliance' },
]

export default function ComparisonReport({ reportData, reportFiles, loading, error, onBack, onBackToDashboard }: ComparisonReportProps) {
  const matrix = Array.isArray(reportData?.compatibility_matrix) ? reportData.compatibility_matrix : []
  const tradeOffs = Array.isArray(reportData?.trade_off_analysis) ? reportData.trade_off_analysis : []
  const recommendations = Array.isArray(reportData?.ranked_recommendations) ? reportData.ranked_recommendations : []
  const files = Array.isArray(reportFiles) ? reportFiles : []
  const pdfUrl = files.length > 0 ? files[0]?.file_url : null

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-border flex-shrink-0" style={{ background: 'hsl(232 16% 18% / 0.6)' }}>
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <FiArrowLeft className="w-4 h-4" /> Research
          </button>
          <div>
            <h2 className="text-lg font-semibold text-foreground">{reportData?.report_title || 'Comparison Report'}</h2>
            <p className="text-xs text-muted-foreground">Detailed analysis and recommendations</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {loading && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full"
              style={{ background: 'hsl(191 97% 70% / 0.12)', color: 'hsl(191 97% 70%)' }}>
              <FiLoader className="w-3 h-3 animate-spin" /> Generating
            </span>
          )}
          {pdfUrl && (
            <a href={pdfUrl} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-opacity hover:opacity-90"
              style={{ background: 'hsl(265 89% 72%)', color: '#fff' }}>
              <FiDownload className="w-4 h-4" /> Download PDF
            </a>
          )}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <SkeletonLoader />
      ) : error ? (
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="rounded-xl border border-border p-10 max-w-md w-full text-center" style={{ background: 'hsl(232 16% 18%)' }}>
            <FiAlertTriangle className="w-10 h-10 mx-auto mb-4" style={{ color: 'hsl(0 100% 62%)' }} />
            <h3 className="text-lg font-semibold text-foreground mb-2">Report Generation Failed</h3>
            <p className="text-sm text-muted-foreground mb-4">{error}</p>
            <button onClick={onBack} className="px-4 py-2 rounded-lg border border-border text-sm text-foreground hover:bg-secondary/40 transition-colors">
              Go Back
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 max-w-5xl mx-auto space-y-6 pb-12">
            {/* Executive Summary */}
            {reportData?.executive_summary && (
              <div className="rounded-xl border border-border p-5" style={{ background: 'hsl(232 16% 18%)', boxShadow: '0 4px 20px hsl(265 89% 72% / 0.06)' }}>
                <h3 className="text-sm font-semibold mb-2" style={{ color: 'hsl(265 89% 72%)' }}>Executive Summary</h3>
                <RenderText text={reportData.executive_summary} />
              </div>
            )}

            {/* Compatibility Matrix */}
            {matrix.length > 0 && (
              <div className="rounded-xl border border-border overflow-hidden" style={{ background: 'hsl(232 16% 18%)', boxShadow: '0 4px 20px hsl(265 89% 72% / 0.06)' }}>
                <div className="px-5 py-3 border-b border-border">
                  <h3 className="text-sm font-semibold text-foreground">Compatibility Matrix</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left px-4 py-3 text-xs text-muted-foreground font-semibold">Tool</th>
                        {DIMENSIONS.map(d => (
                          <th key={d.key} className="text-center px-3 py-3 text-xs text-muted-foreground font-semibold">{d.label}</th>
                        ))}
                        <th className="text-center px-3 py-3 text-xs text-muted-foreground font-semibold">Overall</th>
                      </tr>
                    </thead>
                    <tbody>
                      {matrix.map((row: any, idx: number) => (
                        <tr key={idx} className="border-b border-border/50 last:border-0 hover:bg-secondary/10 transition-colors">
                          <td className="px-4 py-3 font-medium text-foreground">{row?.tool_name || '-'}</td>
                          {DIMENSIONS.map(d => (
                            <td key={d.key} className="px-3 py-3 text-center">
                              <ScoreBadge score={row?.[d.key] || '-'} />
                            </td>
                          ))}
                          <td className="px-3 py-3 text-center">
                            <span
                              className="text-xs font-bold px-2.5 py-1 rounded-lg inline-block"
                              style={{
                                background: getScoreStyle(row?.overall_score || '').bg,
                                color: getScoreStyle(row?.overall_score || '').fg,
                              }}
                            >
                              {row?.overall_score || '-'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Trade-Off Analysis */}
            {tradeOffs.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Trade-Off Analysis</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {tradeOffs.map((item: any, idx: number) => (
                    <div key={idx} className="rounded-xl border border-border p-5 space-y-3"
                      style={{ background: 'hsl(232 16% 18%)', boxShadow: '0 4px 20px hsl(265 89% 72% / 0.06)' }}>
                      <h4 className="font-semibold text-foreground">{item?.tool_name || `Tool ${idx + 1}`}</h4>

                      {item?.pros && (
                        <div className="rounded-lg p-3 border" style={{ background: 'hsl(135 94% 60% / 0.04)', borderColor: 'hsl(135 94% 60% / 0.12)' }}>
                          <h5 className="text-xs font-semibold mb-1.5 flex items-center gap-1" style={{ color: 'hsl(135 94% 60%)' }}>
                            <FiCheckCircle className="w-3 h-3" /> Pros
                          </h5>
                          <RenderText text={item.pros} />
                        </div>
                      )}

                      {item?.cons && (
                        <div className="rounded-lg p-3 border" style={{ background: 'hsl(0 100% 62% / 0.04)', borderColor: 'hsl(0 100% 62% / 0.12)' }}>
                          <h5 className="text-xs font-semibold mb-1.5 flex items-center gap-1" style={{ color: 'hsl(0 100% 62%)' }}>
                            <FiAlertTriangle className="w-3 h-3" /> Cons
                          </h5>
                          <RenderText text={item.cons} />
                        </div>
                      )}

                      {item?.risk_factors && (
                        <div className="rounded-lg p-3 border" style={{ background: 'hsl(31 100% 65% / 0.04)', borderColor: 'hsl(31 100% 65% / 0.12)' }}>
                          <h5 className="text-xs font-semibold mb-1.5" style={{ color: 'hsl(31 100% 65%)' }}>Risk Factors</h5>
                          <RenderText text={item.risk_factors} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Ranked Recommendations */}
            {recommendations.length > 0 && (
              <div className="rounded-xl border border-border overflow-hidden" style={{ background: 'hsl(232 16% 18%)', boxShadow: '0 4px 20px hsl(265 89% 72% / 0.06)' }}>
                <div className="px-5 py-3 border-b border-border">
                  <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <FiTarget className="w-4 h-4" style={{ color: 'hsl(265 89% 72%)' }} /> Ranked Recommendations
                  </h3>
                </div>
                <div className="divide-y divide-border/50">
                  {recommendations.map((rec: any, idx: number) => (
                    <div key={idx} className="flex gap-4 px-5 py-4 hover:bg-secondary/10 transition-colors">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold"
                        style={{ background: 'hsl(265 89% 72% / 0.15)', color: 'hsl(265 89% 72%)' }}
                      >
                        {rec?.rank || idx + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-semibold text-foreground text-sm">{rec?.tool_name || '-'}</span>
                          {rec?.effort_estimate && <EffortBadge effort={rec.effort_estimate} />}
                          {rec?.timeline && (
                            <span className="text-xs px-2 py-0.5 rounded-md border border-border text-muted-foreground">
                              {rec.timeline}
                            </span>
                          )}
                        </div>
                        {rec?.rationale && <RenderText text={rec.rationale} />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Security & Compliance */}
            {reportData?.security_compliance_notes && (
              <div className="rounded-xl border border-border p-5" style={{ background: 'hsl(232 16% 18%)', boxShadow: '0 4px 20px hsl(265 89% 72% / 0.06)' }}>
                <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5" style={{ color: 'hsl(326 100% 68%)' }}>
                  <FiShield className="w-4 h-4" /> Security & Compliance Notes
                </h3>
                <RenderText text={reportData.security_compliance_notes} />
              </div>
            )}

            {/* Next Steps */}
            {reportData?.next_steps && (
              <div className="rounded-xl border border-border p-5" style={{ background: 'hsl(232 16% 18%)', boxShadow: '0 4px 20px hsl(265 89% 72% / 0.06)' }}>
                <h3 className="text-sm font-semibold mb-2" style={{ color: 'hsl(135 94% 60%)' }}>Next Steps</h3>
                <RenderText text={reportData.next_steps} />
              </div>
            )}

            {/* Caveats */}
            {reportData?.caveats && (
              <div className="rounded-xl border border-border p-5" style={{ background: 'hsl(232 16% 18%)' }}>
                <h3 className="text-sm font-semibold mb-2 text-muted-foreground">Caveats</h3>
                <RenderText text={reportData.caveats} />
              </div>
            )}

            {/* Bottom actions */}
            <div className="flex items-center justify-center gap-3 pt-4 pb-4">
              <button onClick={onBackToDashboard} className="px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/40 transition-colors">
                Back to Dashboard
              </button>
              {pdfUrl && (
                <a href={pdfUrl} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-opacity hover:opacity-90"
                  style={{ background: 'hsl(265 89% 72%)', color: '#fff' }}>
                  <FiDownload className="w-4 h-4" /> Download Full Report
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
