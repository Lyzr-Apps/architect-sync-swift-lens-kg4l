'use client'

import React from 'react'
import { FiHome, FiSearch, FiFileText, FiSettings, FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import { VscBeaker } from 'react-icons/vsc'

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
  activeView: string
  onNavigate: (view: string) => void
}

const NAV = [
  { id: 'dashboard', label: 'Dashboard', Icon: FiHome },
  { id: 'research', label: 'Research Sessions', Icon: FiSearch },
  { id: 'reports', label: 'Reports', Icon: FiFileText },
  { id: 'settings', label: 'Settings', Icon: FiSettings },
]

export default function Sidebar({ collapsed, onToggle, activeView, onNavigate }: SidebarProps) {
  return (
    <aside
      className={`flex flex-col h-full border-r border-border transition-all duration-300 ease-in-out flex-shrink-0 ${
        collapsed ? 'w-[60px]' : 'w-[240px]'
      }`}
      style={{ background: 'hsl(231 18% 12%)' }}
    >
      {/* Brand */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-border flex-shrink-0">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'hsl(265 89% 72% / 0.15)' }}>
          <VscBeaker className="w-[18px] h-[18px]" style={{ color: 'hsl(265 89% 72%)' }} />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground truncate leading-tight">Integration Research</p>
            <p className="text-[11px] text-muted-foreground truncate leading-tight">Assistant</p>
          </div>
        )}
      </div>

      {/* Nav Items */}
      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
        {NAV.map(({ id, label, Icon }) => {
          const active = activeView === id
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-colors duration-150 ${
                active
                  ? 'font-medium'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              style={active ? {
                background: 'hsl(232 16% 20%)',
                color: 'hsl(265 89% 72%)',
              } : undefined}
              title={collapsed ? label : undefined}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span className="truncate">{label}</span>}
            </button>
          )
        })}
      </nav>

      {/* Collapse toggle */}
      <div className="px-2 py-3 border-t border-border flex-shrink-0">
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-center py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/40 transition-colors"
        >
          {collapsed ? <FiChevronRight className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  )
}
