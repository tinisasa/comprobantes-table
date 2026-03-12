import React from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { label: 'Dashboard', href: '#' },
  { label: 'Contratos', href: '#' },
  { label: 'Clientes', href: '#' },
  { label: 'Facturación', href: '#' },
  { label: 'Pre-facturación', href: '#', active: true },
  { label: 'Configuraciones', href: '#' },
]

export function AppNavbar() {
  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center px-6 gap-8 shrink-0 z-50">
      {/* Logo */}
      <div className="flex items-center shrink-0">
        <img src="/logo.svg" alt="YPF Luz" className="h-8" />
      </div>

      {/* Nav */}
      <nav className="flex items-center gap-1 flex-1">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.label}
            href={item.href}
            className={cn(
              'px-3 py-1.5 text-sm rounded-md transition-colors whitespace-nowrap',
              item.active
                ? 'text-[#00B0CA] font-medium'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            )}
          >
            {item.label}
          </a>
        ))}
      </nav>

      {/* User */}
      <div className="flex items-center gap-2 shrink-0 cursor-pointer">
        <div className="h-8 w-8 rounded-full bg-gray-300 overflow-hidden">
          <div className="h-full w-full bg-gray-400 flex items-center justify-center text-white text-xs font-semibold">
            A
          </div>
        </div>
        <ChevronDown className="h-4 w-4 text-gray-500" />
      </div>
    </header>
  )
}
