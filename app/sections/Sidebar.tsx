'use client'

import { FiHome, FiSearch, FiFileText, FiSettings, FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import { VscBeaker } from 'react-icons/vsc'
import { Button } from '@/components/ui/button'

interface SidebarProps {
  collapsed: boolean
  onToggleCollapse: () => void
  activeView: string
  onNavigate: (view: string) => void
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: FiHome },
  { id: 'research', label: 'Research Sessions', icon: FiSearch },
  { id: 'reports', label: 'Reports', icon: FiFileText },
  { id: 'settings', label: 'Settings', icon: FiSettings },
]

export default function Sidebar({ collapsed, onToggleCollapse, activeView, onNavigate }: SidebarProps) {
  return (
    <div className={`flex flex-col h-screen bg-[hsl(231,18%,12%)] border-r border-border transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'}`}>
      <div className="flex items-center gap-3 px-4 py-5 border-b border-border">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/20 text-primary flex-shrink-0">
          <VscBeaker className="w-5 h-5" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <h1 className="text-sm font-semibold text-foreground truncate">Integration Research</h1>
            <p className="text-xs text-muted-foreground truncate">Assistant</p>
          </div>
        )}
      </div>

      <nav className="flex-1 py-4 px-2 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id || (item.id === 'dashboard' && activeView === 'dashboard')
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${isActive ? 'bg-[hsl(232,16%,20%)] text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-[hsl(232,16%,18%)]'}`}
            >
              <item.icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-primary' : ''}`} />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </button>
          )
        })}
      </nav>

      <div className="p-2 border-t border-border">
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleCollapse}
          className="w-full flex items-center justify-center text-muted-foreground hover:text-foreground"
        >
          {collapsed ? <FiChevronRight className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
        </Button>
      </div>
    </div>
  )
}
