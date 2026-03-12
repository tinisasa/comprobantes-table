# Snapshot v2 — 2026-03-12

## Summary
Column width resizing via draggable separators. All frozen and draggable columns are resizable. Content clips correctly when columns are shrunk.

## Key Features
- Resize handles on all column headers (right edge, `cursor-col-resize`)
- Frozen column widths driven by `frozenWidths` state (checkbox, id, nroComprobante, info, linea)
- Draggable column widths driven by `columnWidths` state
- `stickyOffsets` useMemo recalculates frozen column `left` positions dynamically as widths change
- Global `mousemove`/`mouseup` listeners handle drag in `useEffect` keyed on `resizingColumnId`
- Minimum column width: 40px
- Overflow fix: `overflow-hidden` + `maxWidth` on Info and Nº Comprobante Fiscal `td` cells

## Architecture

### State
```typescript
const [columnWidths, setColumnWidths] = useState<Record<string, number>>(
  Object.fromEntries(DEFAULT_LINEA_COLUMNS.map((c) => [c.id, c.width]))
)
const [frozenWidths, setFrozenWidths] = useState<Record<keyof typeof FROZEN_COLUMNS, number>>({
  checkbox: 40, id: 112, nroComprobante: 160, info: 200, linea: 56,
})
const [resizingColumnId, setResizingColumnId] = useState<string | null>(null)
const [resizeStartX, setResizeStartX] = useState<number>(0)
const [resizeStartWidth, setResizeStartWidth] = useState<number>(0)
```

### Sticky Offsets
```typescript
const stickyOffsets = useMemo(() => ({
  checkbox: 0,
  id: frozenWidths.checkbox,
  nroComprobante: frozenWidths.checkbox + frozenWidths.id,
  info: frozenWidths.checkbox + frozenWidths.id + frozenWidths.nroComprobante,
  linea: frozenWidths.checkbox + frozenWidths.id + frozenWidths.nroComprobante + frozenWidths.info,
}), [frozenWidths])
```

### Resize Handle (th level)
```tsx
<div
  className={cn('absolute right-0 top-0 bottom-0 w-1 cursor-col-resize z-40',
    'hover:bg-blue-400 hover:w-1.5 transition-all',
    isResizing && 'bg-blue-500 w-1.5'
  )}
  onMouseDown={(e) => handleStartResize(e, columnId, isFrozen)}
/>
```

### Overflow Fix (frozen content cells)
```tsx
<td
  className="... overflow-hidden"
  style={{ width: getFrozenWidth('info'), minWidth: getFrozenWidth('info'), maxWidth: getFrozenWidth('info') }}
>
  <div className="truncate">...</div>
</td>
```

## Restore
```bash
cp .stable-versions/v2-2026-03-12/ComprobantesTable.tsx.stable src/components/ComprobantesTable.tsx
cp .stable-versions/v2-2026-03-12/ColumnHeader.tsx.stable src/components/ColumnHeader.tsx
```
