'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { FiPlus, FiX, FiLoader } from 'react-icons/fi'
import { VscBeaker } from 'react-icons/vsc'

import Sidebar from './sections/Sidebar'
import Dashboard, { type ResearchSession } from './sections/Dashboard'
import ResearchReview from './sections/ResearchReview'
import ComparisonReport from './sections/ComparisonReport'

const MANAGER_AGENT_ID = '69a4d4a85a09117b82f54add'
const REPORT_AGENT_ID = '69a4d4bb8074d73c14ba551c'
const STORAGE_KEY = 'ira-sessions'

const AGENTS = [
  { id: MANAGER_AGENT_ID, name: 'Integration Research Manager', purpose: 'Coordinates multi-source research across GitHub, Notion, and web' },
  { id: REPORT_AGENT_ID, name: 'Comparison Report Agent', purpose: 'Generates structured comparison reports with scores and recommendations' },
]

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

const SAMPLE_SESSIONS: ResearchSession[] = [
  {
    id: 'sample-1',
    toolNames: ['Stripe', 'PayPal', 'Square'],
    requirements: 'Evaluate payment processing integrations for our e-commerce platform. Must support subscriptions, webhooks, and PCI compliance.',
    date: '2025-02-28',
    status: 'complete',
    starred: true,
    researchData: {
      research_summary: {
        tools_evaluated: [
          { tool_name: 'Stripe', github_findings: 'Well-maintained SDK with 15k+ stars. Active community. Excellent TypeScript support.', notion_findings: 'Internal team previously evaluated Stripe for subscription billing. Positive developer experience noted.', web_findings: 'Industry leader in developer experience. 99.99% uptime SLA. Strong webhook infrastructure.', compatibility_assessment: 'Excellent fit for Node.js/React stack. Native TypeScript types. Webhook verification built-in.', key_concerns: 'Higher per-transaction fees compared to alternatives. Complex pricing for international transactions.', viability_rating: 'High' },
          { tool_name: 'PayPal', github_findings: 'SDK available but less actively maintained. Community contributions slower. JavaScript SDK available.', notion_findings: 'Legacy integration exists in codebase. Previous pain points with sandbox testing noted.', web_findings: 'Largest user base globally. Good for consumer-facing payments. REST API v2 is improved.', compatibility_assessment: 'Compatible but requires more boilerplate. SDK is callback-heavy rather than Promise-based.', key_concerns: 'Developer experience significantly behind Stripe. Dispute resolution process can be lengthy.', viability_rating: 'Medium' },
          { tool_name: 'Square', github_findings: 'Square SDK has good documentation. 2k+ stars. Regular releases. TypeScript support added recently.', notion_findings: 'No prior internal evaluation found. Engineering team unfamiliar with Square APIs.', web_findings: 'Strong for in-person + online hybrid. Growing API capabilities. Competitive pricing.', compatibility_assessment: 'Good REST API design. GraphQL API available. Webhook support adequate but less mature.', key_concerns: 'Smaller ecosystem compared to Stripe. Fewer third-party integrations available.', viability_rating: 'Medium-High' },
        ],
        cross_cutting_findings: 'All three tools support PCI DSS compliance through tokenization. Stripe offers the most developer-friendly experience, while PayPal has the widest consumer reach.',
        conflicting_information: 'Web sources disagree on Square vs PayPal pricing for high-volume transactions. Internal Notion docs suggest PayPal issues may be resolved in v2 API.',
        overall_assessment: 'Stripe is the recommended primary integration based on developer experience, TypeScript support, and webhook reliability. Square is a viable secondary option.',
      },
      sources_consulted: 'GitHub repositories, Notion workspace, Stack Overflow, official documentation sites, G2 reviews',
      timestamp: '2025-02-28T14:30:00Z',
    },
    reportData: {
      report_title: 'Payment Processing Integration Comparison Report',
      executive_summary: 'This report evaluates three payment processing solutions for our e-commerce platform. Stripe emerges as the clear leader in developer experience and feature completeness, while Square offers a compelling alternative for hybrid retail scenarios.',
      compatibility_matrix: [
        { tool_name: 'Stripe', technical_compatibility: '9', implementation_effort: '8', performance: '9', scalability: '9', security: '9', compliance: '9', overall_score: '8.8' },
        { tool_name: 'PayPal', technical_compatibility: '6', implementation_effort: '5', performance: '7', scalability: '7', security: '8', compliance: '8', overall_score: '6.8' },
        { tool_name: 'Square', technical_compatibility: '7', implementation_effort: '7', performance: '8', scalability: '7', security: '8', compliance: '8', overall_score: '7.5' },
      ],
      trade_off_analysis: [
        { tool_name: 'Stripe', pros: '- Best-in-class developer experience\n- Excellent TypeScript support\n- Comprehensive webhook system\n- Strong documentation', cons: '- Higher per-transaction fees\n- Complex international pricing\n- Vendor lock-in risk', risk_factors: 'Pricing changes, dependency on single provider' },
        { tool_name: 'PayPal', pros: '- Largest consumer base\n- Brand recognition\n- Buyer protection reputation', cons: '- Weaker developer experience\n- Callback-heavy SDK\n- Slower sandbox', risk_factors: 'API deprecation cycles, integration complexity' },
        { tool_name: 'Square', pros: '- Competitive pricing\n- Good hybrid support\n- Growing API features\n- GraphQL available', cons: '- Smaller ecosystem\n- Fewer integrations\n- Less community support', risk_factors: 'Market positioning uncertainty, feature parity gaps' },
      ],
      ranked_recommendations: [
        { rank: '1', tool_name: 'Stripe', rationale: 'Best overall fit for our technical stack and requirements. Superior developer experience will accelerate implementation.', effort_estimate: 'Medium', timeline: '3-4 weeks' },
        { rank: '2', tool_name: 'Square', rationale: 'Strong alternative with competitive pricing. Consider as secondary option for specific use cases.', effort_estimate: 'Medium-High', timeline: '4-6 weeks' },
        { rank: '3', tool_name: 'PayPal', rationale: 'Consider only for consumer-facing checkout as an additional payment option alongside primary provider.', effort_estimate: 'High', timeline: '5-7 weeks' },
      ],
      security_compliance_notes: 'All three providers support PCI DSS Level 1 compliance through tokenization. Stripe and Square offer additional fraud detection capabilities built into their APIs.',
      next_steps: '1. Set up Stripe sandbox environment\n2. Prototype subscription billing flow\n3. Evaluate webhook reliability in staging\n4. Review contract terms and pricing tiers',
      caveats: 'Pricing information is based on published rates and may vary based on volume agreements. Performance benchmarks are from third-party sources.',
    },
  },
  {
    id: 'sample-2',
    toolNames: ['Redis', 'Memcached', 'Elasticsearch'],
    requirements: 'Compare caching and search solutions for improving API response times. Must support cluster mode and have Node.js drivers.',
    date: '2025-02-25',
    status: 'in-progress',
    starred: false,
  },
  {
    id: 'sample-3',
    toolNames: ['Auth0', 'Clerk', 'Firebase Auth'],
    requirements: 'Evaluate authentication providers for our SaaS platform. Need SSO, MFA, and role-based access control.',
    date: '2025-02-20',
    status: 'complete',
    starred: true,
  },
]

const PRIORITY_DIMENSIONS = [
  { id: 'compatibility', label: 'Technical Compatibility' },
  { id: 'effort', label: 'Implementation Effort' },
  { id: 'performance', label: 'Performance' },
  { id: 'scalability', label: 'Scalability' },
  { id: 'security', label: 'Security' },
  { id: 'compliance', label: 'Compliance' },
]

export default function Page() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [currentView, setCurrentView] = useState<'dashboard' | 'research-review' | 'comparison-report'>('dashboard')
  const [modalOpen, setModalOpen] = useState(false)
  const [sampleMode, setSampleMode] = useState(false)
  const [sessions, setSessions] = useState<ResearchSession[]>([])
  const [activeSession, setActiveSession] = useState<ResearchSession | null>(null)
  const [researchLoading, setResearchLoading] = useState(false)
  const [reportLoading, setReportLoading] = useState(false)
  const [researchError, setResearchError] = useState<string | null>(null)
  const [reportError, setReportError] = useState<string | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    requirements: '',
    toolInput: '',
    toolNames: [] as string[],
    priorities: ['compatibility', 'security'] as string[],
    githubUrls: '',
    notionRefs: '',
  })

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) setSessions(parsed)
      }
    } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    if (sessions.length > 0) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions)) } catch { /* ignore */ }
    }
  }, [sessions])

  const displaySessions = sampleMode && sessions.length === 0 ? SAMPLE_SESSIONS : sessions

  const addTool = useCallback(() => {
    const tool = formData.toolInput.trim()
    if (tool && !formData.toolNames.includes(tool)) {
      setFormData(prev => ({ ...prev, toolNames: [...prev.toolNames, tool], toolInput: '' }))
    }
  }, [formData.toolInput, formData.toolNames])

  const removeTool = useCallback((tool: string) => {
    setFormData(prev => ({ ...prev, toolNames: prev.toolNames.filter(t => t !== tool) }))
  }, [])

  const togglePriority = useCallback((id: string) => {
    setFormData(prev => ({
      ...prev,
      priorities: prev.priorities.includes(id) ? prev.priorities.filter(p => p !== id) : [...prev.priorities, id],
    }))
  }, [])

  const handleResearch = useCallback(async () => {
    if (!formData.requirements.trim() || formData.toolNames.length === 0) return
    const sessionId = `session-${Date.now()}`
    const newSession: ResearchSession = {
      id: sessionId,
      toolNames: [...formData.toolNames],
      requirements: formData.requirements,
      date: new Date().toISOString().split('T')[0],
      status: 'in-progress',
    }
    setSessions(prev => [newSession, ...prev])
    setActiveSession(newSession)
    setModalOpen(false)
    setCurrentView('research-review')
    setResearchLoading(true)
    setResearchError(null)
    setActiveAgentId(MANAGER_AGENT_ID)
    setStatusMessage('Researching tools across GitHub, Notion, and web sources...')

    const priorityStr = formData.priorities.map(p => PRIORITY_DIMENSIONS.find(d => d.id === p)?.label).filter(Boolean).join(', ')
    let message = `Research and analyze the following integration tools: ${formData.toolNames.join(', ')}.\n\nRequirements: ${formData.requirements}`
    if (priorityStr) message += `\n\nPriority dimensions: ${priorityStr}`
    if (formData.githubUrls.trim()) message += `\n\nGitHub repos: ${formData.githubUrls}`
    if (formData.notionRefs.trim()) message += `\n\nNotion references: ${formData.notionRefs}`

    try {
      const result = await callAIAgent(message, MANAGER_AGENT_ID)
      if (result.success) {
        const data = result?.response?.result
        const updated: ResearchSession = { ...newSession, researchData: data, status: 'in-progress' }
        setSessions(prev => prev.map(s => s.id === sessionId ? updated : s))
        setActiveSession(updated)
        setStatusMessage(null)
      } else {
        setResearchError(result?.error ?? result?.response?.message ?? 'Research failed')
        setStatusMessage(null)
      }
    } catch (err: any) {
      setResearchError(err?.message ?? 'Network error')
      setStatusMessage(null)
    } finally {
      setResearchLoading(false)
      setActiveAgentId(null)
    }
    setFormData({ requirements: '', toolInput: '', toolNames: [], priorities: ['compatibility', 'security'], githubUrls: '', notionRefs: '' })
  }, [formData])

  const handleGenerateReport = useCallback(async () => {
    if (!activeSession?.researchData) return
    setReportLoading(true)
    setReportError(null)
    setActiveAgentId(REPORT_AGENT_ID)
    setStatusMessage('Generating comparison report...')

    const message = `Generate a detailed comparison report based on the following research:\n\n${JSON.stringify(activeSession.researchData, null, 2)}`

    try {
      const result = await callAIAgent(message, REPORT_AGENT_ID)
      if (result.success) {
        const data = result?.response?.result
        const files = Array.isArray(result?.module_outputs?.artifact_files) ? result.module_outputs.artifact_files : []
        const updated: ResearchSession = { ...activeSession, reportData: data, reportFiles: files, status: 'complete' }
        setSessions(prev => prev.map(s => s.id === activeSession.id ? updated : s))
        setActiveSession(updated)
        setCurrentView('comparison-report')
        setStatusMessage(null)
      } else {
        setReportError(result?.error ?? result?.response?.message ?? 'Report generation failed')
        setStatusMessage(null)
      }
    } catch (err: any) {
      setReportError(err?.message ?? 'Network error')
      setStatusMessage(null)
    } finally {
      setReportLoading(false)
      setActiveAgentId(null)
    }
  }, [activeSession])

  const handleOpenSession = useCallback((session: ResearchSession) => {
    setActiveSession(session)
    setResearchError(null)
    setReportError(null)
    if (session.reportData) {
      setCurrentView('comparison-report')
    } else if (session.researchData) {
      setCurrentView('research-review')
    } else {
      setCurrentView('research-review')
    }
  }, [])

  const handleToggleStar = useCallback((id: string) => {
    setSessions(prev => prev.map(s => s.id === id ? { ...s, starred: !s.starred } : s))
  }, [])

  const handleNavigate = useCallback((view: string) => {
    if (view === 'dashboard' || view === 'research' || view === 'reports' || view === 'settings') {
      setCurrentView('dashboard')
      setActiveSession(null)
    }
  }, [])

  return (
    <ErrorBoundary>
      <div className="flex h-screen bg-background text-foreground overflow-hidden">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(prev => !prev)}
          activeView={currentView === 'dashboard' ? 'dashboard' : 'research'}
          onNavigate={handleNavigate}
        />

        <div className="flex-1 flex flex-col overflow-hidden relative">
          {/* Sample data toggle + status bar */}
          <div className="flex items-center justify-between px-6 py-2 border-b border-border bg-card/30">
            <div className="flex items-center gap-3">
              {statusMessage && (
                <div className="flex items-center gap-2 text-xs text-[hsl(191,97%,70%)]">
                  <FiLoader className="w-3 h-3 animate-spin" />
                  {statusMessage}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
              <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={setSampleMode} />
            </div>
          </div>

          {currentView === 'dashboard' && (
            <Dashboard
              sessions={displaySessions}
              onNewResearch={() => setModalOpen(true)}
              onOpenSession={handleOpenSession}
              onToggleStar={handleToggleStar}
              sampleMode={sampleMode}
            />
          )}
          {currentView === 'research-review' && (
            <ResearchReview
              researchData={activeSession?.researchData ?? null}
              loading={researchLoading}
              error={researchError}
              onGenerateReport={handleGenerateReport}
              onBack={() => { setCurrentView('dashboard'); setActiveSession(null); }}
              reportLoading={reportLoading}
              activeAgentId={activeAgentId}
            />
          )}
          {currentView === 'comparison-report' && (
            <ComparisonReport
              reportData={activeSession?.reportData ?? null}
              reportFiles={Array.isArray(activeSession?.reportFiles) ? activeSession.reportFiles : []}
              loading={reportLoading && currentView === 'comparison-report'}
              error={reportError}
              onBack={() => setCurrentView('research-review')}
              onBackToDashboard={() => { setCurrentView('dashboard'); setActiveSession(null); }}
              activeAgentId={activeAgentId}
            />
          )}

          {/* Agent status footer */}
          <div className="px-6 py-2 border-t border-border bg-card/30">
            <div className="flex items-center gap-4">
              <span className="text-xs text-muted-foreground">Agents:</span>
              {AGENTS.map((agent) => (
                <div key={agent.id} className="flex items-center gap-1.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${activeAgentId === agent.id ? 'bg-[hsl(135,94%,60%)] animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <span className={`text-xs ${activeAgentId === agent.id ? 'text-foreground' : 'text-muted-foreground'}`}>{agent.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* New Research Modal */}
        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogContent className="bg-card border-border rounded-xl max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-foreground">
                <VscBeaker className="w-5 h-5 text-primary" />
                New Integration Research
              </DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Describe your integration requirements and the tools to evaluate.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div>
                <Label className="text-sm text-foreground mb-1.5 block">System Requirements *</Label>
                <Textarea
                  placeholder="Describe your architectural constraints, tech stack, and what you need the integration for..."
                  value={formData.requirements}
                  onChange={(e) => setFormData(prev => ({ ...prev, requirements: e.target.value }))}
                  rows={4}
                  className="bg-input border-border rounded-lg resize-none"
                />
              </div>
              <div>
                <Label className="text-sm text-foreground mb-1.5 block">Tools to Evaluate *</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Type tool name and press Enter"
                    value={formData.toolInput}
                    onChange={(e) => setFormData(prev => ({ ...prev, toolInput: e.target.value }))}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTool(); } }}
                    className="bg-input border-border rounded-lg"
                  />
                  <Button variant="outline" size="sm" onClick={addTool} className="rounded-lg border-border px-3">
                    <FiPlus className="w-4 h-4" />
                  </Button>
                </div>
                {formData.toolNames.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {formData.toolNames.map((tool) => (
                      <Badge key={tool} variant="secondary" className="bg-primary/10 text-primary text-xs pl-2 pr-1 py-1 flex items-center gap-1">
                        {tool}
                        <button onClick={() => removeTool(tool)} className="hover:bg-primary/20 rounded-full p-0.5">
                          <FiX className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <Label className="text-sm text-foreground mb-1.5 block">Priority Dimensions</Label>
                <div className="grid grid-cols-2 gap-2">
                  {PRIORITY_DIMENSIONS.map((dim) => (
                    <label key={dim.id} className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-secondary/30 transition-colors">
                      <Checkbox
                        checked={formData.priorities.includes(dim.id)}
                        onCheckedChange={() => togglePriority(dim.id)}
                      />
                      <span className="text-sm text-foreground">{dim.label}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <Label className="text-sm text-foreground mb-1.5 block">GitHub Repo URLs (optional)</Label>
                <Input
                  placeholder="e.g. https://github.com/org/repo"
                  value={formData.githubUrls}
                  onChange={(e) => setFormData(prev => ({ ...prev, githubUrls: e.target.value }))}
                  className="bg-input border-border rounded-lg"
                />
              </div>
              <div>
                <Label className="text-sm text-foreground mb-1.5 block">Notion Page References (optional)</Label>
                <Input
                  placeholder="e.g. Architecture Decision Records"
                  value={formData.notionRefs}
                  onChange={(e) => setFormData(prev => ({ ...prev, notionRefs: e.target.value }))}
                  className="bg-input border-border rounded-lg"
                />
              </div>
              <Button
                onClick={handleResearch}
                disabled={!formData.requirements.trim() || formData.toolNames.length === 0 || researchLoading}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg shadow-lg shadow-[hsl(265,89%,72%)]/10"
              >
                {researchLoading ? (
                  <><FiLoader className="w-4 h-4 mr-2 animate-spin" /> Researching...</>
                ) : (
                  <><VscBeaker className="w-4 h-4 mr-2" /> Research & Analyze</>
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </ErrorBoundary>
  )
}
