'use client'

import React, { useState, useMemo } from 'react'
import { FiPlus, FiSearch, FiStar, FiClock, FiCheckCircle, FiFileText, FiChevronRight } from 'react-icons/fi'
import { VscBeaker } from 'react-icons/vsc'

export interface ResearchSession {
  id: string
  toolNames: string[]
  requirements: string
  date: string
  status: 'in-progress' | 'complete'
  starred?: boolean
  researchData?: any
  reportData?: any
  reportFiles?: any[]
}

interface DashboardProps {
  sessions: ResearchSession[]
  onNewResearch: () => void
  onOpenSession: (session: ResearchSession) => void
  onToggleStar: (id: string) => void
}

export default function Dashboard({ sessions, onNewResearch, onOpenSession, onToggleStar }: DashboardProps) {
  const [search, setSearch] = useState('')

  const safeSessions = Array.isArray(sessions) ? sessions : []

  const filtered = useMemo(() => {
    if (!search.trim()) return safeSessions
    const q = search.toLowerCase()
    return safeSessions.filter(s =>
      (s.requirements || '').toLowerCase().includes(q) ||
      (Array.isArray(s.toolNames) ? s.toolNames : []).some(t => (t || '').toLowerCase().includes(q))
    )
  }, [safeSessions, search])

  const totalSessions = safeSessions.length
  const reportsGenerated = safeSessions.filter(s => s.status === 'complete').length
  const toolsEvaluated = safeSessions.reduce((sum, s) => sum + (Array.isArray(s.toolNames) ? s.toolNames.length : 0), 0)
  const starred = safeSessions.filter(s => s.starred)

  const stats = [
    { label: 'Total Sessions', value: totalSessions, Icon: VscBeaker, color: 'hsl(265 89% 72%)' },
    { label: 'Reports Generated', value: reportsGenerated, Icon: FiFileText, color: 'hsl(135 94% 60%)' },
    { label: 'Tools Evaluated', value: toolsEvaluated, Icon: FiSearch, color: 'hsl(191 97% 70%)' },
  ]

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-6 max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground tracking-tight">Dashboard</h2>
            <p className="text-sm text-muted-foreground mt-0.5">Manage your integration research sessions</p>
          </div>
          <button
            onClick={onNewResearch}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 hover:opacity-90 shadow-lg"
            style={{
              background: 'hsl(265 89% 72%)',
              color: '#fff',
              boxShadow: '0 4px 14px hsl(265 89% 72% / 0.25)',
            }}
          >
            <FiPlus className="w-4 h-4" />
            New Research
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {stats.map(({ label, value, Icon, color }) => (
            <div
              key={label}
              className="rounded-xl border border-border p-4 flex items-center gap-4"
              style={{
                background: 'hsl(232 16% 18%)',
                boxShadow: '0 4px 20px hsl(265 89% 72% / 0.06)',
              }}
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${color}15`, color }}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{value}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            placeholder="Search sessions by tool name or requirements..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 transition-shadow"
            style={{ background: 'hsl(232 16% 32%)' }}
          />
        </div>

        {/* Content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sessions */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Recent Sessions</h3>

            {filtered.length === 0 ? (
              <div
                className="rounded-xl border border-border flex flex-col items-center justify-center py-16 text-center"
                style={{ background: 'hsl(232 16% 18%)', boxShadow: '0 4px 20px hsl(265 89% 72% / 0.06)' }}
              >
                <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
                  style={{ background: 'hsl(265 89% 72% / 0.12)' }}>
                  <VscBeaker className="w-8 h-8" style={{ color: 'hsl(265 89% 72%)' }} />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-1.5">No research sessions yet</h3>
                <p className="text-sm text-muted-foreground mb-5 max-w-sm">
                  Start your first integration research to compare tools, evaluate compatibility, and generate detailed reports.
                </p>
                <button
                  onClick={onNewResearch}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-opacity hover:opacity-90"
                  style={{ background: 'hsl(265 89% 72%)', color: '#fff' }}
                >
                  <FiPlus className="w-4 h-4" />
                  Start First Research
                </button>
              </div>
            ) : (
              filtered.map(session => (
                <div
                  key={session.id}
                  onClick={() => onOpenSession(session)}
                  className="rounded-xl border border-border p-4 cursor-pointer transition-all duration-200 hover:border-[hsl(265,89%,72%,0.35)]"
                  style={{ background: 'hsl(232 16% 18%)', boxShadow: '0 4px 20px hsl(265 89% 72% / 0.06)' }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span
                          className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full"
                          style={
                            session.status === 'complete'
                              ? { background: 'hsl(135 94% 60% / 0.15)', color: 'hsl(135 94% 60%)' }
                              : { background: 'hsl(31 100% 65% / 0.15)', color: 'hsl(31 100% 65%)' }
                          }
                        >
                          {session.status === 'complete'
                            ? <><FiCheckCircle className="w-3 h-3" /> Complete</>
                            : <><FiClock className="w-3 h-3" /> In Progress</>}
                        </span>
                        <span className="text-xs text-muted-foreground">{session.date}</span>
                      </div>
                      <p className="text-sm text-foreground line-clamp-2 mb-2">
                        {(session.requirements || '').slice(0, 140) || 'No description'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {(Array.isArray(session.toolNames) ? session.toolNames : []).map((tool, i) => (
                          <span
                            key={i}
                            className="text-xs px-2 py-0.5 rounded-md border border-border text-muted-foreground"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        onClick={e => { e.stopPropagation(); onToggleStar(session.id) }}
                        className="p-1.5 rounded-lg hover:bg-secondary/50 transition-colors"
                      >
                        <FiStar
                          className="w-4 h-4"
                          style={session.starred
                            ? { fill: 'hsl(31 100% 65%)', color: 'hsl(31 100% 65%)' }
                            : { color: 'hsl(228 10% 62%)' }}
                        />
                      </button>
                      <FiChevronRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Starred */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Starred Reports</h3>
            {starred.length === 0 ? (
              <div
                className="rounded-xl border border-border flex flex-col items-center justify-center py-12 text-center"
                style={{ background: 'hsl(232 16% 18%)', boxShadow: '0 4px 20px hsl(265 89% 72% / 0.06)' }}
              >
                <FiStar className="w-7 h-7 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">No starred reports yet</p>
                <p className="text-xs text-muted-foreground mt-0.5">Star sessions to pin them here</p>
              </div>
            ) : (
              starred.map(session => (
                <div
                  key={session.id}
                  onClick={() => onOpenSession(session)}
                  className="rounded-xl border border-border p-3 cursor-pointer transition-colors hover:border-[hsl(265,89%,72%,0.35)]"
                  style={{ background: 'hsl(232 16% 18%)' }}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <FiStar className="w-3 h-3" style={{ fill: 'hsl(31 100% 65%)', color: 'hsl(31 100% 65%)' }} />
                    <span className="text-xs text-muted-foreground">{session.date}</span>
                  </div>
                  <p className="text-sm text-foreground truncate">{(session.requirements || '').slice(0, 70) || 'Research'}</p>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {(Array.isArray(session.toolNames) ? session.toolNames : []).slice(0, 3).map((t, i) => (
                      <span key={i} className="text-[10px] px-1.5 py-0 rounded border border-border text-muted-foreground">{t}</span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
