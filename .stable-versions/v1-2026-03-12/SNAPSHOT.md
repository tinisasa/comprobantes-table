# Stable Version Snapshot: v1 (2026-03-12)

## Overview
This is a documented stable version of the ComprobantesTable component system. Use this as a reference if future changes cause issues.

## Key Features (Current Stable State)

### ✅ Completed Refinements
1. **Per-Linea Selection** — Each linea row has an individual checkbox; selection is per-linea, not per-comprobante
2. **Comprobante Group Separators** — 2px gray top borders separate comprobante groups for visual clarity
3. **Narrow Column Tooltips** — Columns like "Unidad de Medida" (60px width) display full labels via tooltip when hovering anywhere in the column header cell
4. **Sticky Columns** — Checkbox, ID, Nº Fiscal columns remain sticky on horizontal scroll
5. **Dynamic Column Visibility & Ordering** — Users can show/hide/reorder columns via dropdown menu on each column header
6. **Filtering & Sorting** — Columns support sortable and filterable operations
7. **Bulk Actions** — Select multiple lineas and perform bulk actions (download, delete, mark as paid, etc.)
8. **Search** — Global search across comprobantes and lineas
9. **Excel Export** — Export selected or filtered lineas to Excel

### 📋 Critical Components

#### **ColumnHeader.tsx**
- **Key Change**: `<Tooltip>` wrapper moved from label `<span>` to entire outer `<div>`
- This makes the tooltip trigger on the full header cell area, not just the label text
- Solves the "narrow column tooltip not showing" issue for columns like "UM" (60px width)

**Critical Code Structure**:
```tsx
<Tooltip>
  <TooltipTrigger asChild>
    <div className={cn('relative flex items-center w-full group overflow-hidden', className)}>
      {/* Sort indicator */}
      {sortDirection && <SortIcon className="..." />}
      {/* Label */}
      <span className={cn('truncate font-medium text-gray-700 text-xs flex-1', ...)}>
        {label}
      </span>
      {/* Gradient + menu button (hover-only) */}
      <div className="absolute right-0 top-0 bottom-0 flex items-center opacity-0 group-hover:opacity-100 ...">
        ...DropdownMenu...
      </div>
    </div>
  </TooltipTrigger>
  <TooltipContent side="bottom">{label}</TooltipContent>
</Tooltip>
```

#### **ComprobantesTable.tsx**
- Main table component with all state management (selection, filters, sorts, column visibility/ordering)
- Table uses `border-separate border-spacing-0` layout (borders on `<td>`, not `<tr>`)
- Sticky columns with explicit `left-[Xpx]` offsets
- Per-linea selection via `selectedLineaIds` Set
- Column config includes: `unidadMedida` with label "Unidad de Medida" (60px width)

**Key State**:
- `selectedLineaIds`: Set<string> — tracks selected linea IDs
- `sortState`: { columnId, direction } — current sort
- `filterState`: Map<string, FilterConfig> — active filters per column
- `columnOrder`: string[] — ordered column IDs (user-reorderable)
- `columnVisibility`: Map<string, boolean> — visibility per column

### 🎨 UI/UX Details

#### Column Header Behavior
- **Hover State**: Menu button (three dots) appears on hover with gradient fade-in
- **Dropdown Menu**: Sort (asc/desc), Filter, Move Left/Right, Hide Column options
- **Tooltip**: Full label shown when hovering anywhere in the header cell
- **Sort Indicator**: Blue arrow (up/down) shown when column is actively sorted

#### Table Row Behavior
- **Selection**: Click checkbox in Linea Nº column to select individual lineas
- **Multi-Select**: Ctrl+Click (or Cmd+Click on Mac) to select multiple lineas
- **Comprobante Grouping**: Each group of lineas under a comprobante is visually separated by a 2px gray top border on the first linea
- **Sticky Behavior**: Left-side columns (Checkbox, ID, Nº Fiscal) remain visible when scrolling right

#### Empty State
- Message: "No hay comprobantes." (aligned to center of table)
- colSpan spans all columns

### 📐 Sticky Column Offsets
```
Checkbox:  left-0        (width: 40px)
ID:        left-[40px]   (width: 88px)
Nº Fiscal: left-[128px]  (width: 136px)
[Data columns start at 264px]
```

## Files Changed
1. **src/components/ColumnHeader.tsx** — Tooltip wrapper restructuring
2. **src/components/ComprobantesTable.tsx** — Column label update (UM → Unidad de Medida), border-top styling for comprobantes

## How to Reference This Version

If future changes break the component:
1. Compare current code with files in `.stable-versions/v1-2026-03-12/`
2. Specifically check:
   - ColumnHeader.tsx — Tooltip wrapper structure (critical)
   - ComprobantesTable.tsx — Column config, table borders, sticky offsets
3. Restore from snapshot if needed, or use as reference to manually revert specific changes

## Browser Compatibility
- Tested on Chrome, Firefox, Safari
- Sticky columns with `left-[Xpx]` work correctly in all modern browsers
- Tooltip behavior verified in Vite hot-reload environment

## Notes for Future Refactoring
- Do NOT move the `<Tooltip>` wrapper in ColumnHeader — it's positioned exactly where it needs to be for the hover/tooltip behavior to work on narrow columns
- When updating column widths, update both the width property in columnConfig AND the sticky `left-[Xpx]` offsets in the table cells
- The `border-separate border-spacing-0` layout requires borders to be on `<td>` cells, not `<tr>` rows
- Selection state is per-linea (not per-comprobante) — keep it that way unless there's a specific reason to change to comprobante-level selection

---

**Created**: 2026-03-12
**Reference**: Use when testing, refactoring, or troubleshooting the ComprobantesTable component system
