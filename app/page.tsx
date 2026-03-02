'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import type { AIAgentResponse } from '@/lib/aiAgent'
import Sidebar from './sections/Sidebar'
import Dashboard from './sections/Dashboard'
import type { ResearchSession } from './sections/Dashboard'
import NewResearchModal from './sections/NewResearchModal'
import type { ResearchFormData } from './sections/NewResearchModal'
import ResearchReview from './sections/ResearchReview'
import ComparisonReport from './sections/ComparisonReport'

/* ======== Agent IDs ======== */
const MANAGER_AGENT_ID = '69a4d4a85a09117b82f54add'
const REPORT_AGENT_ID = '69a4d4bb8074d73c14ba551c'

/* ======== Types ======== */
type AppView = 'dashboard' | 'research-review' | 'comparison-report'

const STORAGE_KEY = 'integration-research-sessions'

/* ======== Helper: safe JSON parse for agent responses ======== */
function parseAgentResult(result: AIAgentResponse): { data: any; files: any[] } {
  let data: any = null
  let files: any[] = []

  if (!result?.success) {
    return { data: null, files: [] }
  }

  // Extract the structured response data
  // Path: result.response.result (the JSON schema fields)
  const raw = result.response?.result
  if (raw) {
    if (typeof raw === 'string') {
      try {
        data = JSON.parse(raw)
      } catch {
        data = { text: raw }
      }
    } else {
      data = raw
    }
  }

  // Extract module outputs (PDF files) at TOP LEVEL
  // Path: result.module_outputs?.artifact_files (NOT result.response.module_outputs)
  if (result.module_outputs?.artifact_files) {
    files = Array.isArray(result.module_outputs.artifact_files)
      ? result.module_outputs.artifact_files
      : []
  }

  return { data, files }
}

/* ======== Sample Data ======== */
function getSampleSessions(): ResearchSession[] {
  return [
    {
      id: 'sample-1',
      toolNames: ['Redis', 'Memcached', 'DragonflyDB'],
      requirements: 'Evaluate distributed caching solutions for our microservices architecture. Must support cluster mode, have sub-millisecond latency, and integrate with our Node.js backend.',
      date: '2026-02-28',
      status: 'complete',
      starred: true,
      researchData: {
        research_summary: {
          tools_evaluated: [
            {
              tool_name: 'Redis',
              github_findings: '**Redis** is the most widely adopted in-memory data store with 60k+ GitHub stars. Active development with frequent releases. Strong ecosystem of client libraries including ioredis for Node.js.\n- Latest release v7.4 adds improvements to cluster mode\n- Active issue tracker with quick response times\n- Comprehensive documentation in the repository',
              notion_findings: 'Our internal ADR-2024-003 recommends Redis for session management. Previous evaluation in Q3 2025 noted Redis Cluster complexity but approved for production use.',
              web_findings: 'Redis benchmarks show sub-millisecond p99 latency for GET/SET operations. Redis Cluster supports automatic partitioning. Redis Stack adds search, JSON, and time-series capabilities.',
              compatibility_assessment: 'Excellent compatibility with Node.js via ioredis. Native cluster mode support. Broad ecosystem integration.',
              key_concerns: 'Memory cost at scale. Single-threaded architecture may bottleneck on write-heavy workloads. Redis Cluster adds operational complexity.',
              viability_rating: 'Highly Viable',
            },
            {
              tool_name: 'DragonflyDB',
              github_findings: '**DragonflyDB** is a modern Redis-compatible in-memory store with 22k+ GitHub stars. Multi-threaded architecture claims 25x throughput improvement.\n- Compatible with Redis API\n- Active development, growing community\n- Limited enterprise track record',
              notion_findings: 'No existing internal documentation on DragonflyDB. This would be a new technology introduction requiring architecture review.',
              web_findings: 'Benchmarks show 3.8M ops/sec on a single node vs Redis 150k ops/sec. Drop-in Redis replacement for most use cases. Limited clustering support compared to Redis.',
              compatibility_assessment: 'Redis API compatible, meaning existing Node.js clients work. However, not all Redis commands are supported. Clustering is newer and less battle-tested.',
              key_concerns: 'Newer project with less production track record. Clustering maturity concerns. Smaller community for troubleshooting.',
              viability_rating: 'Viable with Caveats',
            },
          ],
          cross_cutting_findings: 'All evaluated solutions support the Redis protocol, enabling a consistent client interface. Key differentiators are threading model, clustering maturity, and operational tooling.',
          conflicting_information: 'DragonflyDB benchmark claims vary significantly between vendor benchmarks and independent tests. Redis performance numbers differ based on persistence configuration.',
          overall_assessment: 'Redis remains the safest choice with the most mature ecosystem. DragonflyDB offers compelling performance advantages but carries higher risk due to its newer status.',
        },
        sources_consulted: 'GitHub repositories, Notion workspace, Stack Overflow, Redis.io documentation, DragonflyDB.io benchmarks',
        timestamp: '2026-02-28T14:30:00Z',
      },
      reportData: {
        report_title: 'Distributed Caching Solutions Comparison Report',
        executive_summary: 'This report evaluates Redis and DragonflyDB as distributed caching solutions for the microservices architecture. Redis emerges as the recommended choice due to its mature ecosystem, proven track record, and comprehensive clustering support, despite DragonflyDB offering superior raw throughput.',
        compatibility_matrix: [
          { tool_name: 'Redis', technical_compatibility: '9', implementation_effort: '7', performance: '8', scalability: '8', security: '8', compliance: '9', overall_score: '8.2' },
          { tool_name: 'DragonflyDB', technical_compatibility: '7', implementation_effort: '6', performance: '9', scalability: '6', security: '7', compliance: '6', overall_score: '6.8' },
        ],
        trade_off_analysis: [
          { tool_name: 'Redis', pros: '- Mature ecosystem with extensive tooling\n- Proven at scale (Twitter, GitHub, Stack Overflow)\n- Rich data structure support\n- Strong community and commercial support', cons: '- Single-threaded architecture limits per-node throughput\n- Memory-intensive for large datasets\n- Cluster configuration complexity', risk_factors: 'License changes (BSL) may affect future flexibility. Memory costs scale linearly.' },
          { tool_name: 'DragonflyDB', pros: '- Multi-threaded for higher throughput\n- Redis API compatible\n- Lower memory footprint per key\n- Modern architecture', cons: '- Newer project with less production validation\n- Smaller community\n- Limited clustering maturity\n- Fewer enterprise deployments', risk_factors: 'Early-stage company risk. API compatibility gaps for edge cases. Limited operational tooling.' },
        ],
        ranked_recommendations: [
          { rank: '1', tool_name: 'Redis', rationale: 'Best combination of reliability, ecosystem maturity, and Node.js integration. The proven track record outweighs the performance advantage of alternatives.', effort_estimate: 'Medium', timeline: '2-3 weeks' },
          { rank: '2', tool_name: 'DragonflyDB', rationale: 'Consider for future evaluation as the project matures. Performance advantages could be decisive for write-heavy workloads.', effort_estimate: 'Medium-High', timeline: '3-4 weeks' },
        ],
        security_compliance_notes: 'Redis supports TLS encryption, ACL-based authentication, and audit logging. SOC 2 compliant through Redis Enterprise. DragonflyDB supports TLS but lacks enterprise compliance certifications.',
        next_steps: '1. Set up Redis Cluster proof-of-concept with ioredis client\n2. Benchmark with production-like workload patterns\n3. Evaluate Redis Enterprise vs self-managed for compliance requirements\n4. Revisit DragonflyDB in 6 months for maturity assessment',
        caveats: 'Performance benchmarks are based on published data and may not reflect production workload characteristics. DragonflyDB is rapidly evolving and capabilities may change.',
      },
      reportFiles: [],
    },
    {
      id: 'sample-2',
      toolNames: ['Stripe', 'PayPal', 'Adyen'],
      requirements: 'Evaluate payment processing platforms for international e-commerce expansion. Need multi-currency support, PCI DSS compliance, and webhook reliability.',
      date: '2026-02-25',
      status: 'in-progress',
      starred: false,
    },
  ]
}

/* ======== Main App Component ======== */
export default function IntegrationResearchAssistant() {
  // Layout
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // Navigation
  const [appView, setAppView] = useState<AppView>('dashboard')
  const [modalOpen, setModalOpen] = useState(false)

  // Sessions (persisted in localStorage)
  const [sessions, setSessions] = useState<ResearchSession[]>([])
  const [activeSession, setActiveSession] = useState<ResearchSession | null>(null)

  // Agent states
  const [researchLoading, setResearchLoading] = useState(false)
  const [researchError, setResearchError] = useState<string | null>(null)
  const [researchData, setResearchData] = useState<any>(null)

  const [reportLoading, setReportLoading] = useState(false)
  const [reportError, setReportError] = useState<string | null>(null)
  const [reportData, setReportData] = useState<any>(null)
  const [reportFiles, setReportFiles] = useState<any[]>([])

  // Sample data mode
  const [sampleMode, setSampleMode] = useState(false)

  // Status message
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const statusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const showStatus = useCallback((msg: string) => {
    setStatusMsg(msg)
    if (statusTimerRef.current) clearTimeout(statusTimerRef.current)
    statusTimerRef.current = setTimeout(() => setStatusMsg(null), 4000)
  }, [])

  // Load sessions from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSessions(parsed)
          return
        }
      }
    } catch {}
    // Default: load sample data
    setSessions(getSampleSessions())
    setSampleMode(true)
  }, [])

  // Save sessions to localStorage
  useEffect(() => {
    if (!sampleMode && sessions.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions))
      } catch {}
    }
  }, [sessions, sampleMode])

  // Toggle star
  const toggleStar = useCallback((id: string) => {
    setSessions(prev => prev.map(s => s.id === id ? { ...s, starred: !s.starred } : s))
  }, [])

  // Open existing session
  const openSession = useCallback((session: ResearchSession) => {
    setActiveSession(session)
    if (session.reportData) {
      setResearchData(session.researchData || null)
      setReportData(session.reportData)
      setReportFiles(Array.isArray(session.reportFiles) ? session.reportFiles : [])
      setAppView('comparison-report')
    } else if (session.researchData) {
      setResearchData(session.researchData)
      setReportData(null)
      setReportFiles([])
      setAppView('research-review')
    } else {
      setResearchData(null)
      setReportData(null)
      setReportFiles([])
      setAppView('research-review')
    }
    setResearchError(null)
    setReportError(null)
  }, [])

  // Navigate back to dashboard
  const goToDashboard = useCallback(() => {
    setAppView('dashboard')
    setActiveSession(null)
    setResearchData(null)
    setReportData(null)
    setReportFiles([])
    setResearchError(null)
    setReportError(null)
    setResearchLoading(false)
    setReportLoading(false)
  }, [])

  // Navigate sidebar
  const handleNavigate = useCallback((view: string) => {
    if (view === 'dashboard' || view === 'research' || view === 'reports' || view === 'settings') {
      goToDashboard()
    }
  }, [goToDashboard])

  // Auto-collapse sidebar on small screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setSidebarCollapsed(true)
      }
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  /* ======== Research & Analyze ======== */
  const handleResearchSubmit = useCallback(async (formData: ResearchFormData) => {
    setModalOpen(false)
    setResearchLoading(true)
    setResearchError(null)
    setResearchData(null)
    setReportData(null)
    setReportFiles([])
    setAppView('research-review')

    // Create new session
    const newSession: ResearchSession = {
      id: `session-${Date.now()}`,
      toolNames: formData.toolNames,
      requirements: formData.requirements,
      date: new Date().toISOString().slice(0, 10),
      status: 'in-progress',
    }
    setActiveSession(newSession)
    setSessions(prev => [newSession, ...prev])
    if (sampleMode) setSampleMode(false)

    // Build prompt for the Manager agent
    const prompt = buildManagerPrompt(formData)

    try {
      showStatus('Integration Research Manager is coordinating sub-agents...')
      const result = await callAIAgent(prompt, MANAGER_AGENT_ID)
      const { data } = parseAgentResult(result)

      if (!result.success || !data) {
        const errorMsg = result.error || result.response?.message || 'Research failed. Please try again.'
        setResearchError(errorMsg)
        showStatus('Research failed')
        return
      }

      setResearchData(data)

      // Update session with research data
      const updatedSession = { ...newSession, researchData: data }
      setActiveSession(updatedSession)
      setSessions(prev => prev.map(s => s.id === newSession.id ? updatedSession : s))
      showStatus('Research completed successfully')
    } catch (err: any) {
      setResearchError(err?.message || 'An unexpected error occurred')
      showStatus('Research failed')
    } finally {
      setResearchLoading(false)
    }
  }, [sampleMode, showStatus])

  /* ======== Generate Comparison Report ======== */
  const handleGenerateReport = useCallback(async () => {
    if (!researchData || !activeSession) return

    setReportLoading(true)
    setReportError(null)
    setReportData(null)
    setReportFiles([])

    // Build prompt for the Report agent with the research data as context
    const prompt = buildReportPrompt(researchData, activeSession)

    try {
      showStatus('Comparison Report Agent is synthesizing findings...')
      const result = await callAIAgent(prompt, REPORT_AGENT_ID)
      const { data, files } = parseAgentResult(result)

      if (!result.success || !data) {
        const errorMsg = result.error || result.response?.message || 'Report generation failed. Please try again.'
        setReportError(errorMsg)
        showStatus('Report generation failed')
        return
      }

      setReportData(data)
      setReportFiles(files)
      setAppView('comparison-report')

      // Update session
      const updatedSession = {
        ...activeSession,
        status: 'complete' as const,
        researchData,
        reportData: data,
        reportFiles: files,
      }
      setActiveSession(updatedSession)
      setSessions(prev => prev.map(s => s.id === activeSession.id ? updatedSession : s))
      showStatus('Comparison report generated successfully')
    } catch (err: any) {
      setReportError(err?.message || 'An unexpected error occurred')
      showStatus('Report generation failed')
    } finally {
      setReportLoading(false)
    }
  }, [researchData, activeSession, showStatus])

  /* ======== Render ======== */
  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'hsl(231 18% 14%)' }}>
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        activeView={appView === 'dashboard' ? 'dashboard' : 'research'}
        onNavigate={handleNavigate}
      />

      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top status bar */}
        {statusMsg && (
          <div
            className="px-4 py-2 text-xs text-center font-medium animate-fade-in-up"
            style={{ background: 'hsl(265 89% 72% / 0.1)', color: 'hsl(265 89% 72%)' }}
          >
            {statusMsg}
          </div>
        )}

        {/* Sample mode indicator */}
        {sampleMode && appView === 'dashboard' && (
          <div className="px-4 py-1.5 text-xs text-center border-b border-border" style={{ background: 'hsl(31 100% 65% / 0.08)', color: 'hsl(31 100% 65%)' }}>
            Showing sample data. Create a new research session to begin.
            <button
              onClick={() => { setSampleMode(false); setSessions([]); localStorage.removeItem(STORAGE_KEY) }}
              className="ml-2 underline hover:no-underline"
            >
              Clear samples
            </button>
          </div>
        )}

        {/* Views */}
        {appView === 'dashboard' && (
          <Dashboard
            sessions={sessions}
            onNewResearch={() => setModalOpen(true)}
            onOpenSession={openSession}
            onToggleStar={toggleStar}
          />
        )}

        {appView === 'research-review' && (
          <ResearchReview
            researchData={researchData}
            loading={researchLoading}
            error={researchError}
            onGenerateReport={handleGenerateReport}
            onBack={goToDashboard}
            reportLoading={reportLoading}
          />
        )}

        {appView === 'comparison-report' && (
          <ComparisonReport
            reportData={reportData}
            reportFiles={reportFiles}
            loading={reportLoading}
            error={reportError}
            onBack={() => setAppView('research-review')}
            onBackToDashboard={goToDashboard}
          />
        )}
      </main>

      {/* New Research Modal */}
      <NewResearchModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleResearchSubmit}
        loading={researchLoading}
      />
    </div>
  )
}

/* ======== Prompt Builders ======== */
function buildManagerPrompt(formData: ResearchFormData): string {
  const parts = [
    `Analyze the following integration requirements and evaluate the specified tools:`,
    ``,
    `## System Requirements`,
    formData.requirements,
    ``,
    `## Tools to Evaluate`,
    formData.toolNames.map(t => `- ${t}`).join('\n'),
    ``,
    `## Priority Dimensions`,
    formData.priorities.length > 0
      ? formData.priorities.map(p => `- ${p}`).join('\n')
      : '- compatibility\n- security',
  ]

  if (formData.githubUrls?.trim()) {
    parts.push(``, `## GitHub Repository URLs`, formData.githubUrls)
  }
  if (formData.notionRefs?.trim()) {
    parts.push(``, `## Notion Page References`, formData.notionRefs)
  }

  parts.push(
    ``,
    `## Instructions`,
    `Coordinate your sub-agents to gather comprehensive findings from GitHub, Notion, and web sources for each tool listed above.`,
    `Aggregate all findings into a structured research summary covering compatibility assessment, key concerns, and viability ratings for each tool.`,
    `Include cross-cutting findings and flag any conflicting information between sources.`,
  )

  return parts.join('\n')
}

function buildReportPrompt(researchData: any, session: ResearchSession): string {
  const toolNames = Array.isArray(session.toolNames) ? session.toolNames.join(', ') : 'the evaluated tools'
  const researchJson = JSON.stringify(researchData, null, 2)

  return [
    `Generate a comprehensive comparison report for the following tools: ${toolNames}`,
    ``,
    `## Research Findings (from prior analysis)`,
    '```json',
    researchJson,
    '```',
    ``,
    `## Requirements Context`,
    session.requirements || 'General integration evaluation',
    ``,
    `## Instructions`,
    `Based on the research findings above, generate a complete comparison report including:`,
    `1. An executive summary`,
    `2. A compatibility matrix scoring each tool on: technical_compatibility, implementation_effort, performance, scalability, security, compliance (use numeric scores 1-10)`,
    `3. Trade-off analysis with pros, cons, and risk factors for each tool`,
    `4. Ranked recommendations with rationale, effort estimates (Low/Medium/High/Very High), and timeline`,
    `5. Security and compliance notes`,
    `6. Actionable next steps`,
    `7. Any caveats or assumptions`,
    ``,
    `Be thorough, objective, and evidence-based. Use numeric scores in the compatibility matrix.`,
  ].join('\n')
}
