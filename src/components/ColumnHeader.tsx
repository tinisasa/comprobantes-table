import React from 'react'
import { ArrowUpDown, ArrowUp, ArrowDown, MoreHorizontal, EyeOff, Filter, ChevronLeft, ChevronRight } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu'
import { Button } from './ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip'
import { cn } from '@/lib/utils'
import type { SortDirection } from '@/types'

interface ColumnHeaderProps {
  label: string
  columnId: string
  sortDirection: SortDirection
  onSort: (columnId: string, direction: 'asc' | 'desc') => void
  onFilter: (columnId: string) => void
  onMoveLeft?: () => void
  onMoveRight?: () => void
  onHide?: () => void
  canMoveLeft?: boolean
  canMoveRight?: boolean
  align?: 'left' | 'right' | 'center'
  className?: string
  onStartResize?: (e: React.MouseEvent, columnId: string) => void
  isResizing?: boolean
}

export function ColumnHeader({
  label,
  columnId,
  sortDirection,
  onSort,
  onFilter,
  onMoveLeft,
  onMoveRight,
  onHide,
  canMoveLeft,
  canMoveRight,
  align = 'left',
  className,
  onStartResize,
  isResizing,
}: ColumnHeaderProps) {
  const SortIcon =
    sortDirection === 'asc'
      ? ArrowUp
      : sortDirection === 'desc'
        ? ArrowDown
        : ArrowUpDown

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className={cn('relative flex items-center w-full group overflow-hidden', className)}>
          {/* Sort indicator — always visible when active */}
          {sortDirection && (
            <SortIcon className="h-3 w-3 flex-shrink-0 text-blue-600 mr-1" />
          )}

          {/* Label */}
          <span
            className={cn(
              'truncate font-medium text-gray-700 text-xs flex-1',
              align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left',
            )}
          >
            {label}
          </span>

          {/* Gradient mask + action button — hover only */}
          <div className="absolute right-0 top-0 bottom-0 flex items-center opacity-0 group-hover:opacity-100 transition-opacity duration-150">
            {/* Gradient fade */}
            <div className="w-6 h-full bg-gradient-to-r from-transparent to-gray-50 pointer-events-none" />
            {/* Menu button on solid bg */}
            <div className="bg-gray-50 flex items-center">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-5 w-5 flex-shrink-0 rounded focus:opacity-100"
                  >
                    <MoreHorizontal className="h-3.5 w-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48">
                  <DropdownMenuLabel>Columna: {label}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => onSort(columnId, 'asc')}>
                    <ArrowUp className="mr-2 h-4 w-4" />
                    Ordenar ascendente
                    {sortDirection === 'asc' && (
                      <span className="ml-auto text-blue-600">✓</span>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onSort(columnId, 'desc')}>
                    <ArrowDown className="mr-2 h-4 w-4" />
                    Ordenar descendente
                    {sortDirection === 'desc' && (
                      <span className="ml-auto text-blue-600">✓</span>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => onFilter(columnId)}>
                    <Filter className="mr-2 h-4 w-4" />
                    Filtrar por valores...
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  {canMoveLeft && (
                    <DropdownMenuItem onClick={onMoveLeft}>
                      <ChevronLeft className="mr-2 h-4 w-4" />
                      Mover a la izquierda
                    </DropdownMenuItem>
                  )}
                  {canMoveRight && (
                    <DropdownMenuItem onClick={onMoveRight}>
                      <ChevronRight className="mr-2 h-4 w-4" />
                      Mover a la derecha
                    </DropdownMenuItem>
                  )}
                  {(canMoveLeft || canMoveRight) && <DropdownMenuSeparator />}
                  <DropdownMenuItem onClick={onHide} className="text-gray-500">
                    <EyeOff className="mr-2 h-4 w-4" />
                    Ocultar columna
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  )
}
