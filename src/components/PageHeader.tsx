import React, { useState } from 'react'
import { ChevronRight, Plus } from 'lucide-react'
import { Button } from './ui/button'
import { cn } from '@/lib/utils'

const PAGE_TABS = [
  { label: 'Energía', id: 'energia' },
  { label: 'Potencia', id: 'potencia' },
]

export function PageHeader() {
  const [activeTab, setActiveTab] = useState('energia')

  return (
    <div className="bg-white border-b border-gray-200 shrink-0">
      {/* Top row: breadcrumb + actions */}
      <div className="flex items-center px-6 py-3 gap-3">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          <span className="text-sm text-gray-500">Pre-facturación</span>
          <ChevronRight className="h-4 w-4 text-gray-400 shrink-0" />
          <span className="text-sm font-semibold text-gray-900">Noviembre 2026</span>
          <span className="ml-1.5 inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
            Provisorio
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" size="sm" className="text-sm h-8">
            Ver totalizadores
          </Button>
          <Button size="sm" className="text-sm h-8 bg-[#00B0CA] hover:bg-[#0099b0] text-white gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            Emitir comprobante
          </Button>
        </div>
      </div>

      {/* Tabs row */}
      <div className="flex items-center px-6">
        {PAGE_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'px-1 pb-2.5 mr-6 text-sm font-medium border-b-2 transition-colors',
              activeTab === tab.id
                ? 'border-[#00B0CA] text-gray-900'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  )
}
