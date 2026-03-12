import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react'
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  horizontalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  Search,
  X,
  Download,
  Trash2,
  CheckSquare,
  Save,
  LayoutGrid,
  Eye,
  EyeOff,
  Filter,
  GripVertical,
  ExternalLink,
  FileSpreadsheet,
} from 'lucide-react'
import * as XLSX from 'xlsx'

import type { Comprobante, Linea, ColumnConfig, SavedView, SortState, FilterState } from '@/types'
import { mockComprobantes } from '@/mock-data'
import { EstadoBadge } from './EstadoBadge'
import { ColumnHeader } from './ColumnHeader'
import { ComprobanteDetailPanel } from './ComprobanteDetailPanel'
import { Button } from './ui/button'
import { Checkbox } from './ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from './ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from './ui/dialog'
import { Input } from './ui/input'
import { cn } from '@/lib/utils'
import { formatCurrency, tipoComprobanteLabel, tipoEnergiaLabel, tipoSuministroLabel, estadoLabel, modalidadLabel } from '@/lib/format'
import { Badge } from './ui/badge'
import { Tabs, TabsList, TabsTrigger } from './ui/tabs'

// ─── Column definitions ────────────────────────────────────────────────────────

const DEFAULT_LINEA_COLUMNS: ColumnConfig[] = [
  { id: 'estado', label: 'Estado', visible: true, width: 130, sortable: false, filterable: true },
  { id: 'concepto', label: 'Concepto', visible: true, width: 130, sortable: true, filterable: true },
  { id: 'descripcion', label: 'Descripción', visible: true, width: 220, sortable: false, filterable: false },
  { id: 'cantidad', label: 'Cantidad', visible: true, width: 100, sortable: true, filterable: false, align: 'right', showTotal: false },
  { id: 'unidadMedida', label: 'Unidad de Medida', visible: true, width: 60, sortable: false, filterable: true },
  { id: 'precio', label: 'Precio', visible: true, width: 100, sortable: true, filterable: false, align: 'right' },
  { id: 'iva', label: 'IVA %', visible: true, width: 70, sortable: false, filterable: true, align: 'right' },
  { id: 'importe', label: 'Importe', visible: true, width: 130, sortable: true, filterable: false, align: 'right', showTotal: true },
  { id: 'tipoEnergia', label: 'Tipo Energía', visible: true, width: 110, sortable: false, filterable: true },
  { id: 'tipoSuministro', label: 'Tipo Suministro', visible: true, width: 130, sortable: false, filterable: true },
  { id: 'contrato', label: 'Contrato', visible: true, width: 130, sortable: false, filterable: true },
  { id: 'activo', label: 'Activo', visible: true, width: 120, sortable: false, filterable: true },
  { id: 'puntosSuministro', label: 'Punto(s) de Suministro', visible: true, width: 160, sortable: false, filterable: true },
]

// Frozen column widths
const FROZEN_COLUMNS = {
  checkbox: 40,
  id: 112,
  nroComprobante: 160,
  info: 200,
  linea: 56,
} as const

const PAGE_SIZE = 40

// ─── Sortable column header wrapper ────────────────────────────────────────────

function SortableColHeader({
  col,
  sortState,
  onSort,
  onFilter,
  onMoveLeft,
  onMoveRight,
  onHide,
  canMoveLeft,
  canMoveRight,
  getWidth,
  onStartResize,
  isResizing,
}: {
  col: ColumnConfig
  sortState: SortState | null
  onSort: (id: string, dir: 'asc' | 'desc') => void
  onFilter: (id: string) => void
  onMoveLeft: () => void
  onMoveRight: () => void
  onHide: () => void
  canMoveLeft: boolean
  canMoveRight: boolean
  getWidth: (columnId: string) => number
  onStartResize: (e: React.MouseEvent, columnId: string) => void
  isResizing: boolean
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: col.id })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    width: getWidth(col.id),
    minWidth: getWidth(col.id),
    maxWidth: getWidth(col.id),
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : undefined,
  }

  return (
    <th
      ref={setNodeRef}
      style={style}
      className="px-3 py-2 bg-gray-50 border-b border-r border-gray-200 relative select-none group"
    >
      <div className="flex items-start gap-1">
        <span
          {...attributes}
          {...listeners}
          className="cursor-grab opacity-0 group-hover:opacity-40 hover:!opacity-70 flex-shrink-0 mt-0.5"
        >
          <GripVertical className="h-3.5 w-3.5 text-gray-400" />
        </span>
        <ColumnHeader
          label={col.label}
          columnId={col.id}
          sortDirection={sortState?.columnId === col.id ? sortState.direction : null}
          onSort={onSort}
          onFilter={onFilter}
          onMoveLeft={onMoveLeft}
          onMoveRight={onMoveRight}
          onHide={onHide}
          canMoveLeft={canMoveLeft}
          canMoveRight={canMoveRight}
          align={col.align}
          className="flex-1 min-w-0"
          onStartResize={onStartResize}
          isResizing={isResizing}
        />
      </div>

      {/* Resize handle at th level — positioned at right edge */}
      <div
        className={cn(
          'absolute right-0 top-0 bottom-0 w-1 cursor-col-resize z-40',
          'hover:bg-blue-400 hover:w-1.5 transition-all',
          isResizing && 'bg-blue-500 w-1.5'
        )}
        onMouseDown={(e) => onStartResize(e, col.id, false)}
      />
    </th>
  )
}

// ─── Filter panel ──────────────────────────────────────────────────────────────

function FilterPanel({
  columnId,
  columnLabel,
  allValues,
  selected,
  onApply,
  onClose,
}: {
  columnId: string
  columnLabel: string
  allValues: string[]
  selected: string[]
  onApply: (values: string[]) => void
  onClose: () => void
}) {
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState<Set<string>>(new Set(selected))

  const filtered = allValues.filter((v) =>
    v.toLowerCase().includes(search.toLowerCase())
  )

  const toggle = (v: string) => {
    setDraft((prev) => {
      const next = new Set(prev)
      next.has(v) ? next.delete(v) : next.add(v)
      return next
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-32" onClick={onClose}>
      <div
        className="bg-white border border-gray-200 rounded-lg shadow-xl w-64 p-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-gray-700">Filtrar: {columnLabel}</p>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
        <Input
          placeholder="Buscar..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-7 text-xs mb-2"
        />
        <div className="max-h-48 overflow-y-auto space-y-1 mb-3">
          {filtered.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-2">Sin resultados</p>
          ) : (
            filtered.map((v) => (
              <label key={v} className="flex items-center gap-2 px-1 py-0.5 rounded hover:bg-gray-50 cursor-pointer">
                <Checkbox
                  checked={draft.has(v)}
                  onCheckedChange={() => toggle(v)}
                />
                <span className="text-xs text-gray-700">{v}</span>
              </label>
            ))
          )}
        </div>
        <div className="flex gap-2 justify-end border-t border-gray-100 pt-2">
          <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => { onApply([]); onClose() }}>
            Limpiar
          </Button>
          <Button size="sm" className="h-7 text-xs" onClick={() => { onApply(Array.from(draft)); onClose() }}>
            Aplicar
          </Button>
        </div>
      </div>
    </div>
  )
}

// ─── Comprobante filter panel ──────────────────────────────────────────────────

type ComprobanteFilters = {
  cliente: string[]
  tipo: string[]
  modalidad: string[]
}

function ComprobanteFilterPanel({
  values,
  selected,
  onApply,
  onClose,
}: {
  values: { clientes: { value: string; label: string }[]; tipos: { value: string; label: string }[]; modalidades: { value: string; label: string }[] }
  selected: ComprobanteFilters
  onApply: (f: ComprobanteFilters) => void
  onClose: () => void
}) {
  const [draft, setDraft] = useState<ComprobanteFilters>({
    cliente: [...selected.cliente],
    tipo: [...selected.tipo],
    modalidad: [...selected.modalidad],
  })
  const [clienteSearch, setClienteSearch] = useState('')

  const toggle = (key: keyof ComprobanteFilters, value: string) => {
    setDraft((prev) => {
      const set = new Set(prev[key])
      set.has(value) ? set.delete(value) : set.add(value)
      return { ...prev, [key]: Array.from(set) }
    })
  }

  const hasActive = draft.cliente.length > 0 || draft.tipo.length > 0 || draft.modalidad.length > 0

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end pt-[52px] pr-[268px]" onClick={onClose}>
      <div
        className="bg-white border border-gray-200 rounded-lg shadow-xl w-72 p-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-semibold text-gray-700">Filtrar comprobantes</p>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Cliente */}
        <div className="mb-3">
          <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Cliente</p>
          <Input
            placeholder="Buscar cliente..."
            value={clienteSearch}
            onChange={(e) => setClienteSearch(e.target.value)}
            className="h-7 text-xs mb-1.5"
          />
          <div className="max-h-36 overflow-y-auto space-y-0.5">
            {values.clientes
              .filter((o) => o.label.toLowerCase().includes(clienteSearch.toLowerCase()))
              .map((o) => (
                <label key={o.value} className="flex items-center gap-2 px-1 py-0.5 rounded hover:bg-gray-50 cursor-pointer">
                  <Checkbox checked={draft.cliente.includes(o.value)} onCheckedChange={() => toggle('cliente', o.value)} />
                  <span className="text-xs text-gray-700 truncate" title={o.label}>{o.label}</span>
                </label>
              ))}
          </div>
        </div>

        {/* Tipo */}
        <div className="mb-3">
          <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Tipo</p>
          <div className="space-y-0.5">
            {values.tipos.map((o) => (
              <label key={o.value} className="flex items-center gap-2 px-1 py-0.5 rounded hover:bg-gray-50 cursor-pointer">
                <Checkbox checked={draft.tipo.includes(o.value)} onCheckedChange={() => toggle('tipo', o.value)} />
                <span className="text-xs text-gray-700">{o.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Modalidad */}
        <div className="mb-3">
          <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Modalidad</p>
          <div className="space-y-0.5">
            {values.modalidades.map((o) => (
              <label key={o.value} className="flex items-center gap-2 px-1 py-0.5 rounded hover:bg-gray-50 cursor-pointer">
                <Checkbox checked={draft.modalidad.includes(o.value)} onCheckedChange={() => toggle('modalidad', o.value)} />
                <span className="text-xs text-gray-700">{o.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex gap-2 justify-end border-t border-gray-100 pt-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs"
            onClick={() => { onApply({ cliente: [], tipo: [], modalidad: [] }); onClose() }}
            disabled={!hasActive}
          >
            Limpiar
          </Button>
          <Button size="sm" className="h-7 text-xs" onClick={() => { onApply(draft); onClose() }}>
            Aplicar
          </Button>
        </div>
      </div>
    </div>
  )
}

// ─── Save view dialog ──────────────────────────────────────────────────────────

function SaveViewDialog({
  open,
  onSave,
  onClose,
  existing,
}: {
  open: boolean
  onSave: (name: string) => void
  onClose: () => void
  existing: SavedView[]
}) {
  const [name, setName] = useState('')
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Guardar vista</DialogTitle>
        </DialogHeader>
        <Input
          placeholder="Nombre de la vista..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && name.trim() && onSave(name.trim())}
        />
        {existing.length > 0 && (
          <div className="mt-1">
            <p className="text-xs text-gray-500 mb-1">Vistas guardadas:</p>
            <div className="flex flex-wrap gap-1">
              {existing.map((v) => (
                <Badge key={v.id} variant="secondary" className="text-xs cursor-pointer" onClick={() => setName(v.nombre)}>
                  {v.nombre}
                </Badge>
              ))}
            </div>
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button>
          <Button size="sm" onClick={() => name.trim() && onSave(name.trim())} disabled={!name.trim()}>
            Guardar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── Main component ────────────────────────────────────────────────────────────

export function ComprobantesTable() {
  // Data state
  const [comprobantes, setComprobantes] = useState<Comprobante[]>(mockComprobantes)

  // UI state
  const [detailComprobanteId, setDetailComprobanteId] = useState<string | null>(null)

  // Selection (persists across filter changes)
  const [selectedLineaIds, setSelectedLineaIds] = useState<Set<string>>(new Set())

  // Column state
  const [columnOrder, setColumnOrder] = useState<string[]>(DEFAULT_LINEA_COLUMNS.map((c) => c.id))
  const [columnVisibility, setColumnVisibility] = useState<Record<string, boolean>>(
    Object.fromEntries(DEFAULT_LINEA_COLUMNS.map((c) => [c.id, c.visible]))
  )
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>(
    Object.fromEntries(DEFAULT_LINEA_COLUMNS.map((c) => [c.id, c.width]))
  )

  // Frozen column widths
  const [frozenWidths, setFrozenWidths] = useState<Record<keyof typeof FROZEN_COLUMNS, number>>({
    checkbox: FROZEN_COLUMNS.checkbox,
    id: FROZEN_COLUMNS.id,
    nroComprobante: FROZEN_COLUMNS.nroComprobante,
    info: FROZEN_COLUMNS.info,
    linea: FROZEN_COLUMNS.linea,
  })

  // Resize state
  const [resizingColumnId, setResizingColumnId] = useState<string | null>(null)
  const [resizeStartX, setResizeStartX] = useState<number>(0)
  const [resizeStartWidth, setResizeStartWidth] = useState<number>(0)

  // Sort & filter
  const [sortState, setSortState] = useState<SortState | null>(null)
  const [filters, setFilters] = useState<FilterState>({})
  const [filterPanelCol, setFilterPanelCol] = useState<string | null>(null)
  const [globalSearch, setGlobalSearch] = useState('')
  const [currency, setCurrency] = useState<'USD' | 'ARS'>('USD')
  const [comprobanteFilters, setComprobanteFilters] = useState<ComprobanteFilters>({ cliente: [], tipo: [], modalidad: [] })
  const [comprobanteFilterOpen, setComprobanteFilterOpen] = useState(false)

  // Views
  const [savedViews, setSavedViews] = useState<SavedView[]>([])
  const [activeViewId, setActiveViewId] = useState<string | null>(null)
  const [saveViewOpen, setSaveViewOpen] = useState(false)

  // Infinite scroll
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const sentinelRef = useRef<HTMLDivElement>(null)

  // Derived columns (ordered + visible)
  const columnsById = useMemo(
    () => Object.fromEntries(DEFAULT_LINEA_COLUMNS.map((c) => [c.id, c])),
    []
  )
  const orderedVisibleCols = useMemo(
    () =>
      columnOrder
        .filter((id) => columnVisibility[id])
        .map((id) => columnsById[id])
        .filter(Boolean),
    [columnOrder, columnVisibility, columnsById]
  )

  // Comprobante-level filter options
  const comprobanteFilterValues = useMemo(() => ({
    clientes: Array.from(new Set(comprobantes.map((c) => c.cliente.razonSocial))).sort().map((v) => ({ value: v, label: v })),
    tipos: Array.from(new Set(comprobantes.map((c) => c.tipo))).sort().map((v) => ({ value: v, label: tipoComprobanteLabel(v) })),
    modalidades: Array.from(new Set(comprobantes.map((c) => c.modalidadFacturacion))).sort().map((v) => ({ value: v, label: modalidadLabel(v) })),
  }), [comprobantes])

  // Comprobante-level filtering
  const filteredComprobantes = useMemo(() => {
    return comprobantes.filter((c) => {
      if (comprobanteFilters.cliente.length > 0 && !comprobanteFilters.cliente.includes(c.cliente.razonSocial)) return false
      if (comprobanteFilters.tipo.length > 0 && !comprobanteFilters.tipo.includes(c.tipo)) return false
      if (comprobanteFilters.modalidad.length > 0 && !comprobanteFilters.modalidad.includes(c.modalidadFacturacion)) return false
      return true
    })
  }, [comprobantes, comprobanteFilters])

  // All lineas (flat), with comprobante info attached
  const allLineas = useMemo(
    () => filteredComprobantes.flatMap((c) => c.lineas.map((l) => ({ ...l, comprobante: c }))),
    [filteredComprobantes]
  )

  // Filter values for each filterable column
  const filterValues = useMemo(() => {
    const map: Record<string, string[]> = {}
    DEFAULT_LINEA_COLUMNS.filter((c) => c.filterable).forEach((col) => {
      const vals = Array.from(new Set(allLineas.map((l) => getCellValue(l, col.id)).filter(Boolean))).sort()
      map[col.id] = vals
    })
    return map
  }, [allLineas])

  // Filtered + sorted lineas
  const filteredLineas = useMemo(() => {
    let result = allLineas

    // Global search
    if (globalSearch.trim()) {
      const q = globalSearch.toLowerCase()
      result = result.filter(
        (l) =>
          l.concepto.toLowerCase().includes(q) ||
          l.descripcion.toLowerCase().includes(q) ||
          l.comprobante.cliente.razonSocial.toLowerCase().includes(q) ||
          (l.comprobante.nroComprobantesFiscal ?? '').toLowerCase().includes(q)
      )
    }

    // Column filters
    Object.entries(filters).forEach(([colId, vals]) => {
      if (vals.length === 0) return
      result = result.filter((l) => vals.includes(getCellValue(l, colId)))
    })

    // Sort
    if (sortState) {
      const { columnId, direction } = sortState
      result = [...result].sort((a, b) => {
        const va = getSortValue(a, columnId)
        const vb = getSortValue(b, columnId)
        const cmp = typeof va === 'number' && typeof vb === 'number'
          ? va - vb
          : String(va).localeCompare(String(vb), 'es-AR')
        return direction === 'asc' ? cmp : -cmp
      })
    }

    return result
  }, [allLineas, globalSearch, filters, sortState])

  // Comprobante groups for visible lineas
  const visibleComprobanteIds = useMemo(
    () => new Set(filteredLineas.slice(0, visibleCount).map((l) => l.comprobanteId)),
    [filteredLineas, visibleCount]
  )

  // Infinite scroll
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, filteredLineas.length))
        }
      },
      { threshold: 0.1 }
    )
    obs.observe(sentinel)
    return () => obs.disconnect()
  }, [filteredLineas.length])

  // Reset visible count on filter/sort change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
  }, [filteredLineas.length, globalSearch, filters, sortState])

  // Selection helpers
  const visibleLineaIds = useMemo(
    () => new Set(filteredLineas.map((l) => l.id)),
    [filteredLineas]
  )
  const visibleSelected = useMemo(
    () => [...selectedLineaIds].filter((id) => visibleLineaIds.has(id)),
    [selectedLineaIds, visibleLineaIds]
  )
  const allVisibleSelected =
    visibleLineaIds.size > 0 && visibleSelected.length === visibleLineaIds.size
  const someVisibleSelected = visibleSelected.length > 0 && !allVisibleSelected

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedLineaIds((prev) => {
        const next = new Set(prev)
        visibleLineaIds.forEach((id) => next.delete(id))
        return next
      })
    } else {
      setSelectedLineaIds((prev) => {
        const next = new Set(prev)
        visibleLineaIds.forEach((id) => next.add(id))
        return next
      })
    }
  }

  const toggleSelectLinea = (id: string) => {
    setSelectedLineaIds((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  // Calculate sticky left offsets based on frozen widths
  const stickyOffsets = useMemo(() => ({
    checkbox: 0,
    id: frozenWidths.checkbox,
    nroComprobante: frozenWidths.checkbox + frozenWidths.id,
    info: frozenWidths.checkbox + frozenWidths.id + frozenWidths.nroComprobante,
    linea: frozenWidths.checkbox + frozenWidths.id + frozenWidths.nroComprobante + frozenWidths.info,
  }), [frozenWidths])

  // Get column width (with dynamic override support)
  const getColumnWidth = (columnId: string): number => {
    return columnWidths[columnId] ?? columnsById[columnId]?.width ?? 0
  }

  // Get frozen column width
  const getFrozenWidth = (colKey: keyof typeof FROZEN_COLUMNS): number => {
    return frozenWidths[colKey]
  }

  // Column resize handlers
  const handleStartResize = useCallback(
    (e: React.MouseEvent, columnId: string, isFrozen: boolean = false) => {
      e.preventDefault()
      setResizingColumnId(columnId)
      setResizeStartX(e.clientX)
      if (isFrozen) {
        setResizeStartWidth(frozenWidths[columnId as keyof typeof FROZEN_COLUMNS])
      } else {
        setResizeStartWidth(getColumnWidth(columnId))
      }
    },
    [columnWidths, columnsById, frozenWidths]
  )

  // Global mouse move/up handlers for column resizing
  useEffect(() => {
    if (!resizingColumnId) return

    const isFrozenColumn = Object.keys(FROZEN_COLUMNS).includes(resizingColumnId)

    const handleMouseMove = (e: MouseEvent) => {
      const delta = e.clientX - resizeStartX
      const newWidth = Math.max(40, resizeStartWidth + delta) // 40px minimum

      if (isFrozenColumn) {
        setFrozenWidths((prev) => ({
          ...prev,
          [resizingColumnId]: newWidth,
        }))
      } else {
        setColumnWidths((prev) => ({
          ...prev,
          [resizingColumnId]: newWidth,
        }))
      }
    }

    const handleMouseUp = () => {
      setResizingColumnId(null)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [resizingColumnId, resizeStartX, resizeStartWidth])

  // Column actions
  const handleSort = (columnId: string, direction: 'asc' | 'desc') => {
    setSortState((prev) =>
      prev?.columnId === columnId && prev.direction === direction
        ? null
        : { columnId, direction }
    )
  }

  const handleMoveLeft = (idx: number) => {
    if (idx === 0) return
    setColumnOrder((prev) => arrayMove(prev, idx, idx - 1))
  }

  const handleMoveRight = (idx: number) => {
    if (idx === columnOrder.length - 1) return
    setColumnOrder((prev) => arrayMove(prev, idx, idx + 1))
  }

  const handleHideColumn = (colId: string) => {
    setColumnVisibility((prev) => ({ ...prev, [colId]: false }))
  }

  // DnD
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      setColumnOrder((prev) => {
        const oldIdx = prev.indexOf(String(active.id))
        const newIdx = prev.indexOf(String(over.id))
        return arrayMove(prev, oldIdx, newIdx)
      })
    }
  }

  // Bulk actions
  const handleMarkListoParaSap = () => {
    setComprobantes((prev) =>
      prev.map((c) => ({
        ...c,
        lineas: c.lineas.map((l) => {
          if (selectedLineaIds.has(l.id) && (l.estado === 'pendiente' || l.estado === 'no_emitido')) {
            return { ...l, estado: 'listo_para_sap' as const }
          }
          return l
        }),
      }))
    )
    setSelectedLineaIds(new Set())
  }

  const handleEliminar = () => {
    if (!confirm(`¿Eliminár ${selectedLineaIds.size} línea(s) seleccionada(s)?`)) return
    setComprobantes((prev) =>
      prev.map((c) => ({
        ...c,
        lineas: c.lineas.filter((l) => !selectedLineaIds.has(l.id)),
      })).filter((c) => c.lineas.length > 0)
    )
    setSelectedLineaIds(new Set())
  }

  const exportToExcel = (scope: 'todo' | 'seleccionados' | 'filtrados') => {
    let sourceLineas = allLineas
    if (scope === 'seleccionados') {
      sourceLineas = allLineas.filter((l) => selectedLineaIds.has(l.id))
    } else if (scope === 'filtrados') {
      sourceLineas = filteredLineas
    }

    const rows = sourceLineas.map((l) => ({
      'ID Comprobante': l.comprobanteId,
      'Nº Fiscal': l.comprobante.nroComprobantesFiscal ?? '',
      Estado: l.comprobante.estado,
      'Razón Social': l.comprobante.cliente.razonSocial,
      CUIT: l.comprobante.cliente.cuit,
      Tipo: tipoComprobanteLabel(l.comprobante.tipo),
      Período: l.comprobante.periodo,
      Moneda: l.comprobante.moneda,
      Línea: l.numero,
      Concepto: l.concepto,
      Descripción: l.descripcion,
      Cantidad: l.cantidad,
      UM: l.unidadMedida,
      Precio: l.precio,
      'IVA %': l.iva,
      Importe: l.importe,
      'Tipo Energía': tipoEnergiaLabel(l.tipoEnergia),
      'Tipo Suministro': tipoSuministroLabel(l.tipoSuministro),
      Referencia: l.contrato ?? l.activo ?? l.puntosSuministro ?? '',
    }))

    const ws = XLSX.utils.json_to_sheet(rows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Comprobantes')
    XLSX.writeFile(wb, 'comprobantes.xlsx')
  }

  // Views
  const saveView = (name: string) => {
    const existing = savedViews.find((v) => v.nombre === name)
    const newView: SavedView = {
      id: existing?.id ?? crypto.randomUUID(),
      nombre: name,
      columnOrder: [...columnOrder],
      columnVisibility: { ...columnVisibility },
      sortBy: sortState ? { id: sortState.columnId, desc: sortState.direction === 'desc' } : null,
      filters: { ...filters },
    }
    setSavedViews((prev) =>
      existing ? prev.map((v) => (v.id === existing.id ? newView : v)) : [...prev, newView]
    )
    setActiveViewId(newView.id)
    setSaveViewOpen(false)
  }

  const loadView = (view: SavedView) => {
    setColumnOrder(view.columnOrder)
    setColumnVisibility(view.columnVisibility)
    setSortState(view.sortBy ? { columnId: view.sortBy.id, direction: view.sortBy.desc ? 'desc' : 'asc' } : null)
    setFilters(view.filters)
    setActiveViewId(view.id)
  }

  const deleteView = (id: string) => {
    setSavedViews((prev) => prev.filter((v) => v.id !== id))
    if (activeViewId === id) setActiveViewId(null)
  }

  // Comprobante detail
  const detailComprobante = detailComprobanteId
    ? comprobantes.find((c) => c.id === detailComprobanteId) ?? null
    : null

  const handleUpdateLinea = (lineaId: string, changes: Partial<Pick<Linea, 'descripcion' | 'cantidad'>>) => {
    setComprobantes((prev) =>
      prev.map((c) => ({
        ...c,
        lineas: c.lineas.map((l) => (l.id === lineaId ? { ...l, ...changes } : l)),
      }))
    )
  }

  // Totals
  const importeTotal = useMemo(
    () => filteredLineas.reduce((sum, l) => sum + l.importe, 0),
    [filteredLineas]
  )

  const activeFiltersCount = Object.values(filters).filter((v) => v.length > 0).length
  const activeComprobanteFiltersCount = Object.values(comprobanteFilters).filter((v) => v.length > 0).length

  // Visible rows for the table (comprobantes that have at least one visible linea)
  const tableComprobantes = useMemo(
    () => filteredComprobantes.filter((c) => visibleComprobanteIds.has(c.id)),
    [filteredComprobantes, visibleComprobanteIds]
  )

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* ── Toolbar ──────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 px-4 py-2.5 bg-white border-b border-gray-200 flex-wrap">
        {/* Currency tabs */}
        <Tabs value={currency} onValueChange={(v) => setCurrency(v as 'USD' | 'ARS')}>
          <TabsList>
            <TabsTrigger value="USD">USD</TabsTrigger>
            <TabsTrigger value="ARS">ARS</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Search */}
        <div className="relative flex-1 min-w-48 max-w-72">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
          <Input
            placeholder="Buscar comprobantes o clientes..."
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            className="pl-8 h-8 text-xs"
          />
          {globalSearch && (
            <button
              onClick={() => setGlobalSearch('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Active linea filters indicator */}
        {activeFiltersCount > 0 && (
          <Badge variant="default" className="text-xs gap-1">
            <Filter className="h-3 w-3" />
            {activeFiltersCount} filtro{activeFiltersCount > 1 ? 's' : ''}
            <button onClick={() => setFilters({})} className="ml-1 hover:text-white/70">
              <X className="h-3 w-3" />
            </button>
          </Badge>
        )}

        <div className="flex-1" />

        {/* Filtrar comprobantes */}
        <Button
          variant="outline"
          size="sm"
          className={cn('h-8 text-xs gap-1.5', activeComprobanteFiltersCount > 0 && 'border-blue-400 text-blue-700 bg-blue-50')}
          onClick={() => setComprobanteFilterOpen((o) => !o)}
        >
          <Filter className="h-3.5 w-3.5" />
          Filtros
          {activeComprobanteFiltersCount > 0 && (
            <span className="bg-blue-600 text-white rounded-full px-1.5 py-0 text-[10px] font-semibold leading-4">
              {activeComprobanteFiltersCount}
            </span>
          )}
        </Button>

        {/* Columns toggle */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5">
              <LayoutGrid className="h-3.5 w-3.5" />
              Columnas
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel>Visibilidad de columnas</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {DEFAULT_LINEA_COLUMNS.map((col) => (
              <div
                key={col.id}
                className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-50 cursor-pointer"
                onClick={() =>
                  setColumnVisibility((prev) => ({ ...prev, [col.id]: !prev[col.id] }))
                }
              >
                {columnVisibility[col.id] ? (
                  <Eye className="h-3.5 w-3.5 text-blue-600" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5 text-gray-400" />
                )}
                <span className="text-sm text-gray-700">{col.label}</span>
              </div>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Views */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5">
              <Save className="h-3.5 w-3.5" />
              Vistas
              {activeViewId && (
                <span className="bg-blue-100 text-blue-700 rounded-full px-1.5 py-0 text-[10px] font-semibold">
                  {savedViews.find((v) => v.id === activeViewId)?.nombre}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Vistas guardadas</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {savedViews.length === 0 ? (
              <p className="px-2 py-2 text-xs text-gray-400">Sin vistas guardadas</p>
            ) : (
              savedViews.map((v) => (
                <div key={v.id} className="flex items-center group">
                  <button
                    className={cn(
                      'flex-1 text-left px-2 py-1.5 text-sm hover:bg-gray-50 rounded-l',
                      activeViewId === v.id && 'font-semibold text-blue-600'
                    )}
                    onClick={() => loadView(v)}
                  >
                    {v.nombre}
                  </button>
                  <button
                    className="px-2 py-1.5 opacity-0 group-hover:opacity-100 hover:text-red-500"
                    onClick={() => deleteView(v.id)}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setSaveViewOpen(true)}>
              <Save className="mr-2 h-4 w-4" />
              Guardar vista actual
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Export */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5">
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Exportar
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => exportToExcel('todo')}>
              <Download className="mr-2 h-4 w-4" />
              Exportar todo
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => exportToExcel('filtrados')}
              disabled={filteredLineas.length === allLineas.length}
            >
              <Filter className="mr-2 h-4 w-4" />
              Exportar filtrados ({filteredLineas.length})
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => exportToExcel('seleccionados')}
              disabled={selectedLineaIds.size === 0}
            >
              <CheckSquare className="mr-2 h-4 w-4" />
              Exportar seleccionados ({selectedLineaIds.size})
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* ── Bulk actions bar ─────────────────────────────────────────────────── */}
      {selectedLineaIds.size > 0 && (
        <div className="flex items-center gap-3 px-4 py-2 bg-blue-50 border-b border-blue-200">
          <span className="text-sm font-medium text-blue-800">
            {selectedLineaIds.size} línea{selectedLineaIds.size !== 1 ? 's' : ''} seleccionada{selectedLineaIds.size !== 1 ? 's' : ''}
          </span>
          {selectedLineaIds.size !== visibleLineaIds.size && (
            <span className="text-xs text-blue-600">
              ({visibleSelected.length} visibles)
            </span>
          )}
          <div className="flex-1" />
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs border-blue-300 text-blue-700 hover:bg-blue-100"
            onClick={handleMarkListoParaSap}
          >
            <CheckSquare className="h-3.5 w-3.5 mr-1.5" />
            Marcar como listo para SAP
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs border-red-300 text-red-600 hover:bg-red-50"
            onClick={handleEliminar}
          >
            <Trash2 className="h-3.5 w-3.5 mr-1.5" />
            Eliminar
          </Button>
          <button
            className="text-blue-400 hover:text-blue-700 ml-1"
            onClick={() => setSelectedLineaIds(new Set())}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ── Table ────────────────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-auto relative">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <table className="w-full border-separate border-spacing-0 text-xs" style={{ minWidth: '900px' }}>
            {/* STICKY HEADER */}
            <thead className="sticky top-0 z-20">
              <tr>
                {/* Checkbox col */}
                <th className="px-3 py-2 bg-gray-50 border-b border-gray-200 sticky left-0 z-30 relative" style={{ width: getFrozenWidth('checkbox'), minWidth: getFrozenWidth('checkbox') }}>
                  <Checkbox
                    checked={allVisibleSelected}
                    indeterminate={someVisibleSelected}
                    onCheckedChange={toggleSelectAll}
                  />
                  {/* Resize handle for checkbox col */}
                  <div
                    className={cn(
                      'absolute right-0 top-0 bottom-0 w-1 cursor-col-resize z-40',
                      'hover:bg-blue-400 hover:w-1.5 transition-all',
                      resizingColumnId === 'checkbox' && 'bg-blue-500 w-1.5'
                    )}
                    onMouseDown={(e) => handleStartResize(e, 'checkbox', true)}
                  />
                </th>
                {/* ID col */}
                <th className="px-3 py-2 bg-gray-50 border-b border-l border-gray-200 text-left font-medium text-gray-700 whitespace-nowrap sticky z-30 relative" style={{ left: stickyOffsets.id, width: getFrozenWidth('id'), minWidth: getFrozenWidth('id') }}>
                  <div>ID</div>
                  <div
                    className={cn(
                      'absolute right-0 top-0 bottom-0 w-1 cursor-col-resize z-40',
                      'hover:bg-blue-400 hover:w-1.5 transition-all',
                      resizingColumnId === 'id' && 'bg-blue-500 w-1.5'
                    )}
                    onMouseDown={(e) => handleStartResize(e, 'id', true)}
                  />
                </th>
                {/* Nº Comprobante Fiscal col */}
                <th className="px-3 py-2 bg-gray-50 border-b border-l border-gray-200 text-left font-medium text-gray-700 whitespace-nowrap sticky z-30 relative" style={{ left: stickyOffsets.nroComprobante, width: getFrozenWidth('nroComprobante'), minWidth: getFrozenWidth('nroComprobante') }}>
                  <div>Nº Comprobante Fiscal</div>
                  <div
                    className={cn(
                      'absolute right-0 top-0 bottom-0 w-1 cursor-col-resize z-40',
                      'hover:bg-blue-400 hover:w-1.5 transition-all',
                      resizingColumnId === 'nroComprobante' && 'bg-blue-500 w-1.5'
                    )}
                    onMouseDown={(e) => handleStartResize(e, 'nroComprobante', true)}
                  />
                </th>
                {/* Info sticky col */}
                <th className="px-3 py-2 bg-gray-50 border-b border-l border-gray-200 text-left font-medium text-gray-700 whitespace-nowrap sticky z-30 relative" style={{ left: stickyOffsets.info, width: getFrozenWidth('info'), minWidth: getFrozenWidth('info') }}>
                  <div>Info</div>
                  <div
                    className={cn(
                      'absolute right-0 top-0 bottom-0 w-1 cursor-col-resize z-40',
                      'hover:bg-blue-400 hover:w-1.5 transition-all',
                      resizingColumnId === 'info' && 'bg-blue-500 w-1.5'
                    )}
                    onMouseDown={(e) => handleStartResize(e, 'info', true)}
                  />
                </th>
                {/* Línea sticky col */}
                <th className="px-3 py-2 bg-gray-50 border-b border-l border-r border-gray-200 text-right font-medium text-gray-700 whitespace-nowrap sticky z-30 relative" style={{ left: stickyOffsets.linea, width: getFrozenWidth('linea'), minWidth: getFrozenWidth('linea') }}>
                  <div>Línea</div>
                  {/* No resize handle for last frozen column */}
                </th>
                {/* Draggable linea columns */}
                <SortableContext items={columnOrder.filter((id) => columnVisibility[id])} strategy={horizontalListSortingStrategy}>
                  {orderedVisibleCols.map((col, idx) => {
                    const visIdx = orderedVisibleCols.findIndex((c) => c.id === col.id)
                    return (
                      <SortableColHeader
                        key={col.id}
                        col={col}
                        sortState={sortState}
                        onSort={handleSort}
                        onFilter={setFilterPanelCol}
                        onMoveLeft={() => {
                          const globalIdx = columnOrder.indexOf(col.id)
                          handleMoveLeft(globalIdx)
                        }}
                        onMoveRight={() => {
                          const globalIdx = columnOrder.indexOf(col.id)
                          handleMoveRight(globalIdx)
                        }}
                        onHide={() => handleHideColumn(col.id)}
                        canMoveLeft={visIdx > 0}
                        canMoveRight={visIdx < orderedVisibleCols.length - 1}
                        getWidth={getColumnWidth}
                        onStartResize={handleStartResize}
                        isResizing={resizingColumnId === col.id}
                      />
                    )
                  })}
                </SortableContext>
              </tr>
            </thead>

            {/* BODY */}
            <tbody>
              {tableComprobantes.map((comp) => {
                const compLineas = filteredLineas.filter((l) => l.comprobanteId === comp.id)

                return (
                  <React.Fragment key={comp.id}>
                    {/* ── Header row: comprobante info ── */}
                    <tr className="bg-gray-50">
                      {/* Empty checkbox cell */}
                      <td className="px-3 py-1.5 sticky left-0 z-10 bg-gray-50 border-t-2 border-b border-gray-300" style={{ width: getFrozenWidth('checkbox'), minWidth: getFrozenWidth('checkbox') }} />
                      {/* ID */}
                      <td className="px-3 py-1.5 border-l border-gray-200 border-t-2 border-b border-gray-300 sticky z-10 bg-gray-50 font-mono text-gray-700 text-xs font-medium" style={{ left: stickyOffsets.id, width: getFrozenWidth('id'), minWidth: getFrozenWidth('id') }}>
                        <button
                          className="hover:text-blue-600 hover:underline flex items-center gap-1"
                          onClick={() => setDetailComprobanteId(comp.id)}
                        >
                          {comp.id}
                          <ExternalLink className="h-3 w-3 opacity-60" />
                        </button>
                      </td>
                      {/* Nº Fiscal */}
                      <td className="px-3 py-1.5 border-l border-gray-200 border-t-2 border-b border-gray-300 sticky z-10 bg-gray-50 overflow-hidden" style={{ left: stickyOffsets.nroComprobante, width: getFrozenWidth('nroComprobante'), minWidth: getFrozenWidth('nroComprobante'), maxWidth: getFrozenWidth('nroComprobante') }}>
                        {comp.nroComprobantesFiscal ? (
                          <button
                            className="font-mono text-gray-800 font-medium text-xs hover:text-blue-600 hover:underline truncate max-w-full block"
                            onClick={() => setDetailComprobanteId(comp.id)}
                          >
                            {comp.nroComprobantesFiscal}
                          </button>
                        ) : (
                          <span className="text-gray-400 italic text-xs">—</span>
                        )}
                      </td>
                      {/* Info */}
                      <td className="px-3 py-1.5 border-l border-gray-200 border-t-2 border-b border-gray-300 sticky z-10 bg-gray-50 overflow-hidden" style={{ left: stickyOffsets.info, width: getFrozenWidth('info'), minWidth: getFrozenWidth('info'), maxWidth: getFrozenWidth('info') }}>
                        <div className="text-xs text-gray-800 font-medium truncate" title={comp.cliente.razonSocial}>
                          {comp.cliente.razonSocial}
                        </div>
                        <div className="text-[10px] text-gray-500 truncate">
                          {tipoComprobanteLabel(comp.tipo)} · {modalidadLabel(comp.modalidadFacturacion)}
                        </div>
                      </td>
                      {/* Línea — empty in header */}
                      <td className="px-3 py-1.5 border-l border-r border-gray-200 border-t-2 border-b border-gray-300 sticky z-10 bg-gray-50" style={{ left: stickyOffsets.linea, width: getFrozenWidth('linea'), minWidth: getFrozenWidth('linea') }} />
                      {/* Data cols — empty in header */}
                      {orderedVisibleCols.map((col) => (
                        <td
                          key={col.id}
                          className="px-3 py-1.5 border-r border-gray-200 border-t-2 border-b border-gray-300 bg-gray-50"
                          style={{ width: getColumnWidth(col.id) }}
                        />
                      ))}
                    </tr>

                    {/* ── Linea rows ── */}
                    {compLineas.map((linea) => {
                      const isSelected = selectedLineaIds.has(linea.id)
                      return (
                        <tr
                          key={linea.id}
                          className={cn(
                            'group border-b border-gray-100 bg-white hover:bg-blue-50/40 transition-colors',
                            isSelected && 'bg-blue-50 hover:bg-blue-100/60'
                          )}
                        >
                          {/* Checkbox — per linea */}
                          <td className={cn('px-3 py-1.5 sticky left-0 z-10 transition-colors', isSelected ? 'bg-blue-50 group-hover:bg-blue-100' : 'bg-white group-hover:bg-blue-50')} style={{ width: getFrozenWidth('checkbox'), minWidth: getFrozenWidth('checkbox') }}>
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() => toggleSelectLinea(linea.id)}
                            />
                          </td>
                          {/* Empty ID col */}
                          <td className={cn('px-3 py-1.5 border-l border-gray-200 sticky z-10 transition-colors', isSelected ? 'bg-blue-50 group-hover:bg-blue-100' : 'bg-white group-hover:bg-blue-50')} style={{ left: stickyOffsets.id, width: getFrozenWidth('id'), minWidth: getFrozenWidth('id') }} />
                          {/* Empty Nº Fiscal col */}
                          <td className={cn('px-3 py-1.5 border-l border-gray-200 sticky z-10 transition-colors', isSelected ? 'bg-blue-50 group-hover:bg-blue-100' : 'bg-white group-hover:bg-blue-50')} style={{ left: stickyOffsets.nroComprobante, width: getFrozenWidth('nroComprobante'), minWidth: getFrozenWidth('nroComprobante') }} />
                          {/* Empty Info col */}
                          <td className={cn('px-3 py-1.5 border-l border-gray-200 sticky z-10 transition-colors', isSelected ? 'bg-blue-50 group-hover:bg-blue-100' : 'bg-white group-hover:bg-blue-50')} style={{ left: stickyOffsets.info, width: getFrozenWidth('info'), minWidth: getFrozenWidth('info') }} />
                          {/* Línea # */}
                          <td className={cn('px-3 py-1.5 border-l border-r border-gray-200 text-right font-mono text-gray-500 text-xs sticky z-10 transition-colors', isSelected ? 'bg-blue-50 group-hover:bg-blue-100' : 'bg-white group-hover:bg-blue-50')} style={{ left: stickyOffsets.linea, width: getFrozenWidth('linea'), minWidth: getFrozenWidth('linea') }}>
                            {String(linea.numero).padStart(6, '0')}
                          </td>
                          {/* Linea data cols */}
                          {orderedVisibleCols.map((col) => (
                            <td
                              key={col.id}
                              className={cn(
                                'px-3 py-1.5 border-r border-gray-200 text-gray-800',
                                col.align === 'right' && 'text-right font-mono',
                                col.align === 'center' && 'text-center'
                              )}
                              style={{ width: getColumnWidth(col.id), minWidth: getColumnWidth(col.id) }}
                            >
                              <LineaCellValue linea={linea} columnId={col.id} moneda={comp.moneda} />
                            </td>
                          ))}
                        </tr>
                      )
                    })}
                  </React.Fragment>
                )
              })}

              {/* Empty state */}
              {tableComprobantes.length === 0 && (
                <tr>
                  <td colSpan={5 + orderedVisibleCols.length} className="text-center py-16 text-gray-400">
                    <Search className="h-8 w-8 mx-auto mb-2 opacity-40" />
                    <p className="text-sm">Sin resultados para los filtros aplicados</p>
                  </td>
                </tr>
              )}
            </tbody>

            {/* FOOTER: totals row */}
            {filteredLineas.length > 0 && (
              <tfoot className="sticky bottom-0 z-20">
                <tr className="bg-gray-100 border-t-2 border-gray-300 font-semibold text-xs">
                  <td className="px-3 py-2 sticky left-0 z-10 bg-gray-100" style={{ width: getFrozenWidth('checkbox'), minWidth: getFrozenWidth('checkbox') }} />
                  <td className="px-3 py-2 border-l border-gray-300 sticky z-10 bg-gray-100 text-gray-500" style={{ left: stickyOffsets.id, width: getFrozenWidth('id'), minWidth: getFrozenWidth('id') }}>
                    {filteredLineas.length} líneas
                  </td>
                  <td className="px-3 py-2 border-l border-gray-300 sticky z-10 bg-gray-100" style={{ left: stickyOffsets.nroComprobante, width: getFrozenWidth('nroComprobante'), minWidth: getFrozenWidth('nroComprobante') }} />
                  <td className="px-3 py-2 border-l border-gray-300 sticky z-10 bg-gray-100" style={{ left: stickyOffsets.info, width: getFrozenWidth('info'), minWidth: getFrozenWidth('info') }} />
                  <td className="px-3 py-2 border-l border-r border-gray-300 sticky z-10 bg-gray-100" style={{ left: stickyOffsets.linea, width: getFrozenWidth('linea'), minWidth: getFrozenWidth('linea') }} />
                  {orderedVisibleCols.map((col) => (
                    <td
                      key={col.id}
                      className={cn(
                        'px-3 py-2 border-r border-gray-300',
                        col.id === 'importe' && 'text-right font-mono text-gray-900'
                      )}
                      style={{ width: getColumnWidth(col.id) }}
                    >
                      {col.id === 'importe' ? formatCurrency(importeTotal) : ''}
                    </td>
                  ))}
                </tr>
              </tfoot>
            )}
          </table>
        </DndContext>

        {/* Infinite scroll sentinel */}
        {filteredLineas.length > visibleCount && (
          <div ref={sentinelRef} className="flex items-center justify-center py-4 text-xs text-gray-400">
            Cargando más...
          </div>
        )}
      </div>

      {/* ── Status bar ───────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-4 px-4 py-1.5 bg-white border-t border-gray-200 text-xs text-gray-500">
        <span>
          <strong className="text-gray-800">{filteredLineas.length}</strong> líneas
          {filteredLineas.length !== allLineas.length && (
            <span className="text-blue-600"> (filtradas de {allLineas.length})</span>
          )}
        </span>
        <span>•</span>
        <span>
          <strong className="text-gray-800">{filteredComprobantes.filter((c) => visibleComprobanteIds.has(c.id)).length}</strong>{' '}
          comprobantes
        </span>
        {selectedLineaIds.size > 0 && (
          <>
            <span>•</span>
            <span className="text-blue-600">
              <strong>{selectedLineaIds.size}</strong> seleccionadas
            </span>
          </>
        )}
        {sortState && (
          <>
            <span>•</span>
            <span className="flex items-center gap-1">
              Ordenado por{' '}
              <strong className="text-gray-700">
                {columnsById[sortState.columnId]?.label}
              </strong>{' '}
              {sortState.direction === 'asc' ? '↑' : '↓'}
              <button
                className="text-gray-400 hover:text-red-500"
                onClick={() => setSortState(null)}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          </>
        )}
        <div className="flex-1" />
        <span className="font-mono">
          Total importe: <strong className="text-gray-800">USD {formatCurrency(importeTotal)}</strong>
        </span>
      </div>

      {/* ── Detail side panel ────────────────────────────────────────────────── */}
      {detailComprobante && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/20"
            onClick={() => setDetailComprobanteId(null)}
          />
          <ComprobanteDetailPanel
            comprobante={detailComprobante}
            onClose={() => setDetailComprobanteId(null)}
            onUpdateLinea={handleUpdateLinea}
          />
        </>
      )}

      {/* ── Comprobante filter panel ─────────────────────────────────────────── */}
      {comprobanteFilterOpen && (
        <ComprobanteFilterPanel
          values={comprobanteFilterValues}
          selected={comprobanteFilters}
          onApply={setComprobanteFilters}
          onClose={() => setComprobanteFilterOpen(false)}
        />
      )}

      {/* ── Filter panel ─────────────────────────────────────────────────────── */}
      {filterPanelCol && (
        <FilterPanel
          columnId={filterPanelCol}
          columnLabel={columnsById[filterPanelCol]?.label ?? filterPanelCol}
          allValues={filterValues[filterPanelCol] ?? []}
          selected={filters[filterPanelCol] ?? []}
          onApply={(vals) => setFilters((prev) => ({ ...prev, [filterPanelCol!]: vals }))}
          onClose={() => setFilterPanelCol(null)}
        />
      )}

      {/* ── Save view dialog ──────────────────────────────────────────────────── */}
      <SaveViewDialog
        open={saveViewOpen}
        onSave={saveView}
        onClose={() => setSaveViewOpen(false)}
        existing={savedViews}
      />
    </div>
  )
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function LineaCellValue({
  linea,
  columnId,
  moneda,
}: {
  linea: Linea & { comprobante: Comprobante }
  columnId: string
  moneda: string
}) {
  switch (columnId) {
    case 'linea':
      return <span className="font-mono text-gray-500">{String(linea.numero).padStart(6, '0')}</span>
    case 'concepto':
      return <span className="font-medium">{linea.concepto}</span>
    case 'descripcion':
      return <span className="text-gray-600 truncate block max-w-[200px]" title={linea.descripcion}>{linea.descripcion}</span>
    case 'cantidad':
      return <span className="font-mono">{linea.cantidad.toLocaleString('es-AR', { minimumFractionDigits: 3 })}</span>
    case 'unidadMedida':
      return <span className="text-gray-600">{linea.unidadMedida}</span>
    case 'precio':
      return (
        <span className="font-mono">
          <span className="text-gray-400 text-[10px] mr-0.5">{moneda}</span>
          {linea.precio.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
        </span>
      )
    case 'iva':
      return <span>{linea.iva}%</span>
    case 'importe':
      return (
        <span className="font-mono font-semibold">
          <span className="text-gray-400 text-[10px] mr-0.5">{moneda}</span>
          {formatCurrency(linea.importe)}
        </span>
      )
    case 'tipoEnergia':
      return (
        <Badge
          variant={linea.tipoEnergia === 'renovable' ? 'success' : 'warning'}
          className="text-[10px] px-1.5 py-0"
        >
          {tipoEnergiaLabel(linea.tipoEnergia)}
        </Badge>
      )
    case 'tipoSuministro':
      return (
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
          {tipoSuministroLabel(linea.tipoSuministro)}
        </Badge>
      )
    case 'estado':
      return <EstadoBadge estado={linea.estado} />
    case 'contrato':
      return linea.contrato
        ? <span className="font-mono text-gray-600 text-[11px]">{linea.contrato}</span>
        : <span className="text-gray-300">—</span>
    case 'activo':
      return linea.activo
        ? <span className="font-mono text-gray-600 text-[11px]">{linea.activo}</span>
        : <span className="text-gray-300">—</span>
    case 'puntosSuministro':
      return linea.puntosSuministro
        ? <span className="font-mono text-gray-600 text-[11px]">{linea.puntosSuministro}</span>
        : <span className="text-gray-300">—</span>
    default:
      return null
  }
}

function getCellValue(linea: Linea & { comprobante: Comprobante }, columnId: string): string {
  switch (columnId) {
    case 'estado': return estadoLabel(linea.estado)
    case 'concepto': return linea.concepto
    case 'unidadMedida': return linea.unidadMedida
    case 'iva': return `${linea.iva}%`
    case 'tipoEnergia': return tipoEnergiaLabel(linea.tipoEnergia)
    case 'tipoSuministro': return tipoSuministroLabel(linea.tipoSuministro)
    case 'contrato': return linea.contrato ?? ''
    case 'activo': return linea.activo ?? ''
    case 'puntosSuministro': return linea.puntosSuministro ?? ''
    default: return ''
  }
}

function getSortValue(linea: Linea & { comprobante: Comprobante }, columnId: string): string | number {
  switch (columnId) {
    case 'linea': return linea.numero
    case 'concepto': return linea.concepto
    case 'cantidad': return linea.cantidad
    case 'precio': return linea.precio
    case 'importe': return linea.importe
    default: return ''
  }
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-gray-500">{label}</p>
      <p className="font-medium text-gray-800">{value}</p>
    </div>
  )
}
