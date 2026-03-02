'use client'

import React, { useState, useCallback } from 'react'
import { FiX, FiPlus, FiLoader } from 'react-icons/fi'
import { VscBeaker } from 'react-icons/vsc'

export interface ResearchFormData {
  requirements: string
  toolNames: string[]
  priorities: string[]
  githubUrls: string
  notionRefs: string
}

interface NewResearchModalProps {
  open: boolean
  onClose: () => void
  onSubmit: (data: ResearchFormData) => void
  loading: boolean
}

const PRIORITIES = [
  { id: 'compatibility', label: 'Technical Compatibility' },
  { id: 'effort', label: 'Implementation Effort' },
  { id: 'performance', label: 'Performance' },
  { id: 'scalability', label: 'Scalability' },
  { id: 'security', label: 'Security' },
  { id: 'compliance', label: 'Compliance' },
]

export default function NewResearchModal({ open, onClose, onSubmit, loading }: NewResearchModalProps) {
  const [requirements, setRequirements] = useState('')
  const [toolInput, setToolInput] = useState('')
  const [toolNames, setToolNames] = useState<string[]>([])
  const [priorities, setPriorities] = useState<string[]>(['compatibility', 'security'])
  const [githubUrls, setGithubUrls] = useState('')
  const [notionRefs, setNotionRefs] = useState('')

  const addTool = useCallback(() => {
    const t = toolInput.trim()
    if (t && !toolNames.includes(t)) {
      setToolNames(prev => [...prev, t])
      setToolInput('')
    }
  }, [toolInput, toolNames])

  const removeTool = useCallback((tool: string) => {
    setToolNames(prev => prev.filter(t => t !== tool))
  }, [])

  const togglePriority = useCallback((id: string) => {
    setPriorities(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    )
  }, [])

  const handleSubmit = useCallback(() => {
    if (!requirements.trim() || toolNames.length === 0) return
    onSubmit({ requirements, toolNames, priorities, githubUrls, notionRefs })
    setRequirements('')
    setToolInput('')
    setToolNames([])
    setPriorities(['compatibility', 'security'])
    setGithubUrls('')
    setNotionRefs('')
  }, [requirements, toolNames, priorities, githubUrls, notionRefs, onSubmit])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 transition-opacity"
        style={{ background: 'hsl(231 18% 8% / 0.8)', backdropFilter: 'blur(6px)' }}
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className="relative w-full max-w-lg mx-4 rounded-xl border border-border shadow-2xl animate-fade-in-up max-h-[90vh] overflow-y-auto"
        style={{
          background: 'hsl(232 16% 18%)',
          boxShadow: '0 8px 40px hsl(265 89% 72% / 0.15), 0 0 1px hsl(265 89% 72% / 0.3)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            <VscBeaker className="w-5 h-5" style={{ color: 'hsl(265 89% 72%)' }} />
            <div>
              <h3 className="text-base font-semibold text-foreground">New Integration Research</h3>
              <p className="text-xs text-muted-foreground">Describe your requirements and tools to evaluate</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Requirements */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              System Requirements <span className="text-destructive">*</span>
            </label>
            <textarea
              value={requirements}
              onChange={e => setRequirements(e.target.value)}
              placeholder="Describe your architectural constraints, tech stack, and what you need the integration for..."
              rows={4}
              className="w-full px-3 py-2.5 rounded-lg border border-border text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-ring/50"
              style={{ background: 'hsl(232 16% 32%)' }}
            />
          </div>

          {/* Tool names */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Tools to Evaluate <span className="text-destructive">*</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={toolInput}
                onChange={e => setToolInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTool() } }}
                placeholder="Type tool name and press Enter"
                className="flex-1 px-3 py-2 rounded-lg border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
                style={{ background: 'hsl(232 16% 32%)' }}
              />
              <button
                onClick={addTool}
                className="px-3 py-2 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-secondary/40 transition-colors"
              >
                <FiPlus className="w-4 h-4" />
              </button>
            </div>
            {toolNames.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {toolNames.map(tool => (
                  <span
                    key={tool}
                    className="inline-flex items-center gap-1 text-xs font-medium pl-2.5 pr-1 py-1 rounded-full"
                    style={{ background: 'hsl(265 89% 72% / 0.12)', color: 'hsl(265 89% 72%)' }}
                  >
                    {tool}
                    <button
                      onClick={() => removeTool(tool)}
                      className="p-0.5 rounded-full hover:bg-[hsl(265,89%,72%,0.2)] transition-colors"
                    >
                      <FiX className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Priority dimensions */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Priority Dimensions</label>
            <div className="grid grid-cols-2 gap-1.5">
              {PRIORITIES.map(({ id, label }) => (
                <label
                  key={id}
                  className="flex items-center gap-2.5 p-2 rounded-lg cursor-pointer transition-colors hover:bg-secondary/30"
                >
                  <input
                    type="checkbox"
                    checked={priorities.includes(id)}
                    onChange={() => togglePriority(id)}
                    className="w-4 h-4 rounded border-border accent-[hsl(265,89%,72%)]"
                  />
                  <span className="text-sm text-foreground">{label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* GitHub URLs */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              GitHub Repo URLs <span className="text-muted-foreground font-normal">(optional)</span>
            </label>
            <input
              type="text"
              value={githubUrls}
              onChange={e => setGithubUrls(e.target.value)}
              placeholder="e.g. https://github.com/org/repo"
              className="w-full px-3 py-2 rounded-lg border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
              style={{ background: 'hsl(232 16% 32%)' }}
            />
          </div>

          {/* Notion refs */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Notion Page References <span className="text-muted-foreground font-normal">(optional)</span>
            </label>
            <input
              type="text"
              value={notionRefs}
              onChange={e => setNotionRefs(e.target.value)}
              placeholder="e.g. Architecture Decision Records"
              className="w-full px-3 py-2 rounded-lg border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
              style={{ background: 'hsl(232 16% 32%)' }}
            />
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={!requirements.trim() || toolNames.length === 0 || loading}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              background: 'hsl(265 89% 72%)',
              color: '#fff',
              boxShadow: '0 4px 14px hsl(265 89% 72% / 0.3)',
            }}
          >
            {loading ? (
              <><FiLoader className="w-4 h-4 animate-spin" /> Researching...</>
            ) : (
              <><VscBeaker className="w-4 h-4" /> Research & Analyze</>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
