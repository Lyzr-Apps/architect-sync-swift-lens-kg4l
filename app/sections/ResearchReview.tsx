'use client'

import React, { useState } from 'react'
import { FiArrowLeft, FiGithub, FiGlobe, FiAlertTriangle, FiCheckCircle, FiLoader, FiChevronDown, FiChevronUp } from 'react-icons/fi'
import { SiNotion } from 'react-icons/si'

interface ResearchReviewProps {
  researchData: any
  loading: boolean
  error: string | null
  onGenerateReport: () => void
  onBack: () => void
  reportLoading: boolean
}

/* Render basic markdown-style text */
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

/* Source badge component */
function SourceBadge({ icon: Icon, label, color }: { icon: React.ElementType; label: string; color: string }) {
  return (
    <span
      className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full"
      style={{ background: `${color}15`, color }}
    >
      <Icon className="w-3 h-3" />
      {label}
    </span>
  )
}

/* Single finding section */
function FindingBlock({ icon: Icon, label, color, content }: { icon: React.ElementType; label: string; color: string; content: string | undefined | null }) {
  if (!content) return null
  return (
    <div className="rounded-lg p-3 border" style={{ background: 'hsl(231 18% 14% / 0.5)', borderColor: 'hsl(232 16% 28% / 0.5)' }}>
      <div className="mb-2">
        <SourceBadge icon={Icon} label={label} color={color} />
      </div>
      <RenderText text={content} />
    </div>
  )
}

/* Agent step indicators for loading */
const AGENT_STEPS = [
  { label: 'Coordinating research agents', detail: 'Manager agent is delegating tasks to sub-agents', icon: FiLoader },
  { label: 'Scanning GitHub repositories', detail: 'GitHub agent is analyzing repos, stars, issues, and releases', icon: FiGithub },
  { label: 'Reviewing Notion documentation', detail: 'Notion agent is checking internal ADRs and knowledge bases', icon: SiNotion },
  { label: 'Searching the web', detail: 'Web agent is gathering benchmarks, comparisons, and community feedback', icon: FiGlobe },
  { label: 'Synthesizing findings', detail: 'Manager agent is aggregating all sub-agent results', icon: FiCheckCircle },
]

function SkeletonLoader() {
  const [activeStep, setActiveStep] = React.useState(0)

  React.useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep(prev => (prev < AGENT_STEPS.length - 1 ? prev + 1 : prev))
    }, 6000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Agent progress steps */}
      <div className="rounded-xl border border-border p-5" style={{ background: 'hsl(232 16% 18%)', boxShadow: '0 4px 20px hsl(265 89% 72% / 0.06)' }}>
        <h3 className="text-sm font-semibold mb-4" style={{ color: 'hsl(265 89% 72%)' }}>Agent Activity</h3>
        <div className="space-y-3">
          {AGENT_STEPS.map((step, idx) => {
            const StepIcon = step.icon
            const isActive = idx === activeStep
            const isDone = idx < activeStep
            return (
              <div key={idx} className="flex items-start gap-3">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 transition-all duration-500"
                  style={{
                    background: isDone
                      ? 'hsl(135 94% 60% / 0.15)'
                      : isActive
                        ? 'hsl(265 89% 72% / 0.15)'
                        : 'hsl(232 16% 28%)',
                    color: isDone
                      ? 'hsl(135 94% 60%)'
                      : isActive
                        ? 'hsl(265 89% 72%)'
                        : 'hsl(228 10% 42%)',
                  }}
                >
                  {isDone ? (
                    <FiCheckCircle className="w-3.5 h-3.5" />
                  ) : isActive ? (
                    <StepIcon className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <StepIcon className="w-3.5 h-3.5" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium transition-colors duration-500 ${isDone ? 'text-foreground/60' : isActive ? 'text-foreground' : 'text-muted-foreground/50'}`}>
                    {step.label}
                  </p>
                  {isActive && (
                    <p className="text-xs text-muted-foreground mt-0.5 animate-fade-in-up">{step.detail}</p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Skeleton cards */}
      {[1, 2, 3].map(i => (
        <div key={i} className="rounded-xl border border-border p-5 space-y-3" style={{ background: 'hsl(232 16% 18%)' }}>
          <div className="skeleton h-6 w-48" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-3/4" />
          <div className="grid grid-cols-3 gap-3 mt-3">
            <div className="skeleton h-20" />
            <div className="skeleton h-20" />
            <div className="skeleton h-20" />
          </div>
        </div>
      ))}
    </div>
  )
}

/* Tool accordion item */
function ToolAccordion({ tool, index }: { tool: any; index: number }) {
  const [open, setOpen] = useState(index === 0)

  return (
    <div
      className="rounded-xl border border-border overflow-hidden"
      style={{ background: 'hsl(232 16% 18%)' }}
    >
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full px-5 py-4 text-left hover:bg-secondary/20 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="font-semibold text-foreground">{tool?.tool_name || `Tool ${index + 1}`}</span>
          {tool?.viability_rating && (
            <span
              className="text-xs font-medium px-2 py-0.5 rounded-full border"
              style={{ borderColor: 'hsl(265 89% 72% / 0.3)', color: 'hsl(265 89% 72%)' }}
            >
              {tool.viability_rating}
            </span>
          )}
        </div>
        {open ? <FiChevronUp className="w-4 h-4 text-muted-foreground" /> : <FiChevronDown className="w-4 h-4 text-muted-foreground" />}
      </button>

      {open && (
        <div className="px-5 pb-5 space-y-3 animate-fade-in-up">
          <FindingBlock icon={FiGithub} label="GitHub" color="hsl(60 30% 96%)" content={tool?.github_findings} />
          <FindingBlock icon={SiNotion} label="Notion" color="hsl(31 100% 65%)" content={tool?.notion_findings} />
          <FindingBlock icon={FiGlobe} label="Web" color="hsl(191 97% 70%)" content={tool?.web_findings} />

          {tool?.compatibility_assessment && (
            <div className="rounded-lg p-3 border" style={{ background: 'hsl(265 89% 72% / 0.05)', borderColor: 'hsl(265 89% 72% / 0.15)' }}>
              <h4 className="text-xs font-semibold mb-1.5 flex items-center gap-1.5" style={{ color: 'hsl(265 89% 72%)' }}>
                <FiCheckCircle className="w-3 h-3" /> Compatibility Assessment
              </h4>
              <RenderText text={tool.compatibility_assessment} />
            </div>
          )}

          {tool?.key_concerns && (
            <div className="rounded-lg p-3 border" style={{ background: 'hsl(0 100% 62% / 0.05)', borderColor: 'hsl(0 100% 62% / 0.15)' }}>
              <h4 className="text-xs font-semibold mb-1.5 flex items-center gap-1.5" style={{ color: 'hsl(0 100% 62%)' }}>
                <FiAlertTriangle className="w-3 h-3" /> Key Concerns
              </h4>
              <RenderText text={tool.key_concerns} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function ResearchReview({ researchData, loading, error, onGenerateReport, onBack, reportLoading }: ResearchReviewProps) {
  const summary = researchData?.research_summary
  const toolsEvaluated = Array.isArray(summary?.tools_evaluated) ? summary.tools_evaluated : []

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header bar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-border flex-shrink-0" style={{ background: 'hsl(232 16% 18% / 0.6)' }}>
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <FiArrowLeft className="w-4 h-4" /> Back
          </button>
          <div>
            <h2 className="text-lg font-semibold text-foreground">Research Findings</h2>
            <p className="text-xs text-muted-foreground">
              {loading ? 'Analyzing tools across multiple sources...' : `${toolsEvaluated.length} tool${toolsEvaluated.length !== 1 ? 's' : ''} evaluated`}
            </p>
          </div>
        </div>
        {loading && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full"
            style={{ background: 'hsl(191 97% 70% / 0.12)', color: 'hsl(191 97% 70%)' }}>
            <FiLoader className="w-3 h-3 animate-spin" /> Processing
          </span>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <SkeletonLoader />
      ) : error ? (
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="rounded-xl border border-border p-10 max-w-md w-full text-center" style={{ background: 'hsl(232 16% 18%)' }}>
            <FiAlertTriangle className="w-10 h-10 mx-auto mb-4" style={{ color: 'hsl(0 100% 62%)' }} />
            <h3 className="text-lg font-semibold text-foreground mb-2">Research Failed</h3>
            <p className="text-sm text-muted-foreground mb-4">{error}</p>
            <button onClick={onBack} className="px-4 py-2 rounded-lg border border-border text-sm text-foreground hover:bg-secondary/40 transition-colors">
              Go Back
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 max-w-4xl mx-auto space-y-4 pb-28">
            {/* Overall Assessment */}
            {summary?.overall_assessment && (
              <div className="rounded-xl border border-border p-5" style={{ background: 'hsl(232 16% 18%)', boxShadow: '0 4px 20px hsl(265 89% 72% / 0.06)' }}>
                <h3 className="text-sm font-semibold mb-2" style={{ color: 'hsl(265 89% 72%)' }}>Overall Assessment</h3>
                <RenderText text={summary.overall_assessment} />
              </div>
            )}

            {/* Cross-cutting */}
            {summary?.cross_cutting_findings && (
              <div className="rounded-xl border border-border p-5" style={{ background: 'hsl(232 16% 18%)', boxShadow: '0 4px 20px hsl(265 89% 72% / 0.06)' }}>
                <h3 className="text-sm font-semibold mb-2" style={{ color: 'hsl(191 97% 70%)' }}>Cross-Cutting Findings</h3>
                <RenderText text={summary.cross_cutting_findings} />
              </div>
            )}

            {/* Conflicting info */}
            {summary?.conflicting_information && (
              <div className="rounded-xl border p-5" style={{ background: 'hsl(232 16% 18%)', borderColor: 'hsl(31 100% 65% / 0.25)', boxShadow: '0 4px 20px hsl(265 89% 72% / 0.06)' }}>
                <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5" style={{ color: 'hsl(31 100% 65%)' }}>
                  <FiAlertTriangle className="w-4 h-4" /> Conflicting Information
                </h3>
                <RenderText text={summary.conflicting_information} />
              </div>
            )}

            {/* Tool accordions */}
            {toolsEvaluated.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Tool Evaluations</h3>
                <div className="space-y-2">
                  {toolsEvaluated.map((tool: any, idx: number) => (
                    <ToolAccordion key={idx} tool={tool} index={idx} />
                  ))}
                </div>
              </div>
            )}

            {/* Sources */}
            {researchData?.sources_consulted && (
              <div className="rounded-xl border border-border p-4" style={{ background: 'hsl(232 16% 18%)' }}>
                <h3 className="text-xs font-semibold text-muted-foreground mb-2">Sources Consulted</h3>
                <RenderText text={researchData.sources_consulted} />
              </div>
            )}

            {researchData?.timestamp && (
              <p className="text-xs text-muted-foreground text-center pt-2">Research completed: {researchData.timestamp}</p>
            )}
          </div>
        </div>
      )}

      {/* Sticky bottom bar */}
      {!loading && !error && toolsEvaluated.length > 0 && (
        <div className="px-6 py-4 border-t border-border flex-shrink-0" style={{ background: 'hsl(232 16% 18% / 0.95)', backdropFilter: 'blur(8px)' }}>
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <p className="text-sm text-muted-foreground">{toolsEvaluated.length} tool{toolsEvaluated.length !== 1 ? 's' : ''} ready for report</p>
            <button
              onClick={onGenerateReport}
              disabled={reportLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              style={{
                background: 'hsl(265 89% 72%)',
                color: '#fff',
                boxShadow: '0 4px 14px hsl(265 89% 72% / 0.3)',
              }}
            >
              {reportLoading ? (
                <><FiLoader className="w-4 h-4 animate-spin" /> Generating Report...</>
              ) : (
                <><FiCheckCircle className="w-4 h-4" /> Generate Comparison Report</>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
