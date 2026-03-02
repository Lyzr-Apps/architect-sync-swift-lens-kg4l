'use client'

import { FiPlus, FiSearch, FiStar, FiClock, FiCheckCircle, FiFileText } from 'react-icons/fi'
import { VscBeaker } from 'react-icons/vsc'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useState } from 'react'

export interface ResearchSession {
  id: string
  toolNames: string[]
  requirements: string
  date: string
  status: 'in-progress' | 'complete'
  researchData?: any
  reportData?: any
  reportFiles?: any[]
  starred?: boolean
}

interface DashboardProps {
  sessions: ResearchSession[]
  onNewResearch: () => void
  onOpenSession: (session: ResearchSession) => void
  onToggleStar: (id: string) => void
  sampleMode: boolean
}

export default function Dashboard({ sessions, onNewResearch, onOpenSession, onToggleStar, sampleMode }: DashboardProps) {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredSessions = Array.isArray(sessions)
    ? sessions.filter(s => {
        if (!searchQuery) return true
        const q = searchQuery.toLowerCase()
        return (
          (s.requirements?.toLowerCase() ?? '').includes(q) ||
          (Array.isArray(s.toolNames) && s.toolNames.some(t => (t ?? '').toLowerCase().includes(q)))
        )
      })
    : []

  const totalSessions = Array.isArray(sessions) ? sessions.length : 0
  const completeSessions = Array.isArray(sessions) ? sessions.filter(s => s.status === 'complete').length : 0
  const totalTools = Array.isArray(sessions) ? sessions.reduce((acc, s) => acc + (Array.isArray(s.toolNames) ? s.toolNames.length : 0), 0) : 0
  const starredSessions = Array.isArray(sessions) ? sessions.filter(s => s.starred) : []

  const stats = [
    { label: 'Total Sessions', value: totalSessions, icon: VscBeaker },
    { label: 'Reports Generated', value: completeSessions, icon: FiFileText },
    { label: 'Tools Evaluated', value: totalTools, icon: FiSearch },
  ]

  return (
    <div className="flex-1 overflow-hidden">
      <ScrollArea className="h-screen">
        <div className="p-6 max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground">Dashboard</h2>
              <p className="text-sm text-muted-foreground mt-1">Manage your integration research sessions</p>
            </div>
            <Button onClick={onNewResearch} className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg shadow-lg shadow-[hsl(265,89%,72%)]/10">
              <FiPlus className="w-4 h-4 mr-2" />
              New Research
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {stats.map((stat) => (
              <Card key={stat.label} className="bg-card border-border rounded-xl shadow-lg shadow-[hsl(265,89%,72%)]/5">
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary">
                    <stat.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mb-4">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search sessions by tool name or requirements..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-input border-border rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Recent Sessions</h3>
              {filteredSessions.length === 0 ? (
                <Card className="bg-card border-border rounded-xl shadow-lg shadow-[hsl(265,89%,72%)]/5">
                  <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                      <VscBeaker className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">No research sessions yet</h3>
                    <p className="text-sm text-muted-foreground mb-4 max-w-md">Start your first integration research to compare tools, evaluate compatibility, and generate detailed reports.</p>
                    <Button onClick={onNewResearch} className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg">
                      <FiPlus className="w-4 h-4 mr-2" />
                      Start First Research
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {filteredSessions.map((session) => (
                    <Card
                      key={session.id}
                      className="bg-card border-border rounded-xl shadow-lg shadow-[hsl(265,89%,72%)]/5 hover:border-primary/30 transition-all duration-200 cursor-pointer"
                      onClick={() => onOpenSession(session)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant={session.status === 'complete' ? 'default' : 'secondary'} className={`text-xs ${session.status === 'complete' ? 'bg-[hsl(135,94%,60%)]/20 text-[hsl(135,94%,60%)]' : 'bg-[hsl(31,100%,65%)]/20 text-[hsl(31,100%,65%)]'}`}>
                                {session.status === 'complete' ? <FiCheckCircle className="w-3 h-3 mr-1" /> : <FiClock className="w-3 h-3 mr-1" />}
                                {session.status === 'complete' ? 'Complete' : 'In Progress'}
                              </Badge>
                              <span className="text-xs text-muted-foreground">{session.date}</span>
                            </div>
                            <p className="text-sm text-foreground truncate mb-2">{session.requirements?.slice(0, 120) ?? 'No description'}</p>
                            <div className="flex flex-wrap gap-1.5">
                              {Array.isArray(session.toolNames) && session.toolNames.map((tool, i) => (
                                <Badge key={i} variant="outline" className="text-xs border-border text-muted-foreground">
                                  {tool}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <button
                            onClick={(e) => { e.stopPropagation(); onToggleStar(session.id); }}
                            className="ml-3 p-1 text-muted-foreground hover:text-[hsl(31,100%,65%)] transition-colors"
                          >
                            <FiStar className={`w-4 h-4 ${session.starred ? 'fill-[hsl(31,100%,65%)] text-[hsl(31,100%,65%)]' : ''}`} />
                          </button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Starred Reports</h3>
              {starredSessions.length === 0 ? (
                <Card className="bg-card border-border rounded-xl shadow-lg shadow-[hsl(265,89%,72%)]/5">
                  <CardContent className="flex flex-col items-center justify-center py-10 text-center">
                    <FiStar className="w-8 h-8 text-muted-foreground mb-3" />
                    <p className="text-sm text-muted-foreground">No starred reports yet</p>
                    <p className="text-xs text-muted-foreground mt-1">Star sessions to pin them here</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-2">
                  {starredSessions.map((session) => (
                    <Card
                      key={session.id}
                      className="bg-card border-border rounded-xl cursor-pointer hover:border-primary/30 transition-all"
                      onClick={() => onOpenSession(session)}
                    >
                      <CardContent className="p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <FiStar className="w-3 h-3 fill-[hsl(31,100%,65%)] text-[hsl(31,100%,65%)]" />
                          <span className="text-xs text-muted-foreground">{session.date}</span>
                        </div>
                        <p className="text-sm text-foreground truncate">{session.requirements?.slice(0, 60) ?? 'Research session'}</p>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {Array.isArray(session.toolNames) && session.toolNames.slice(0, 3).map((tool, i) => (
                            <Badge key={i} variant="outline" className="text-[10px] border-border text-muted-foreground px-1.5 py-0">
                              {tool}
                            </Badge>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}
