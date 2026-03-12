# Stable Versions Reference

This directory contains documented snapshots of stable component states. Use these as reference points if issues arise during development.

## Version Index

### v1 (2026-03-12) — Tooltip & Narrow Column Fix
**Location**: `.stable-versions/v1-2026-03-12/`

**Key Changes**:
- ✅ Fixed tooltip display for narrow columns (e.g., "Unidad de Medida")
- ✅ Restructured `ColumnHeader.tsx` to wrap entire header cell with `<Tooltip>` trigger
- ✅ Updated column label from "UM" to "Unidad de Medida" (60px width, tooltip-driven)
- ✅ Per-linea selection checkboxes (not comprobante-level)
- ✅ Comprobante group separators (2px gray top borders)

**Files**:
- `SNAPSHOT.md` — Full documentation of current stable state
- `ColumnHeader.tsx.stable` — Component file (Tooltip wrapper at outer div level)
- `ComprobantesTable.tsx.stable` — Main table component
- `tooltip.tsx.stable` — Radix UI tooltip wrapper

**How to Use**:
1. If changes break narrow column tooltips → check `ColumnHeader.tsx.stable`
2. If borders/selection breaks → check `ComprobantesTable.tsx.stable`
3. Refer to `SNAPSHOT.md` for architecture and sticky offset details

### v2 (2026-03-12) — Column Resize via Draggable Separators
**Location**: `.stable-versions/v2-2026-03-12/`

**Key Changes**:
- ✅ Resize handles on all column headers (frozen + draggable), positioned at right edge of `th`
- ✅ `frozenWidths` state drives frozen column widths dynamically
- ✅ `stickyOffsets` useMemo recalculates `left` positions when frozen widths change
- ✅ `columnWidths` state drives draggable column widths
- ✅ Global `mousemove`/`mouseup` listeners for drag — branching on frozen vs. regular columns
- ✅ Minimum width enforced at 40px
- ✅ Overflow fix: `overflow-hidden` + `maxWidth` on Info and Nº Comprobante Fiscal cells
- ✅ `truncate` on content inside resizable frozen cells

**Files**:
- `SNAPSHOT.md` — Architecture, state shape, restore instructions
- `ComprobantesTable.tsx.stable` — Main table with resize logic
- `ColumnHeader.tsx.stable` — Header component (handle removed; lives at th level)

**How to Use**:
1. If resize breaks → check `SNAPSHOT.md` for handle placement and state shape
2. If frozen column positions drift → verify `stickyOffsets` useMemo dependencies
3. If content overflows after shrink → verify `overflow-hidden` + `maxWidth` on td

---

## Quick Reference: Critical Code Locations

### Tooltip Issue (Narrow Columns)
**File**: `ColumnHeader.tsx`
**Key Pattern**: `<Tooltip>` wrapper on outer `<div>`, not just label `<span>`
```tsx
<Tooltip>
  <TooltipTrigger asChild>
    <div className="...">
      {/* entire header cell is trigger */}
    </div>
  </TooltipTrigger>
  <TooltipContent>{label}</TooltipContent>
</Tooltip>
```

### Border Separators (Comprobante Groups)
**File**: `ComprobantesTable.tsx` (tbody section)
**Key Pattern**: `border-t-2 border-gray-200` on first linea of each comprobante

### Column Offsets (Sticky Columns)
**File**: `ComprobantesTable.tsx` (sticky cell definitions)
```
Checkbox:  left-0
ID:        left-[40px]
Nº Fiscal: left-[128px]
```

---

## When to Create a New Version
- After completing a major feature refinement
- Before attempting significant refactoring
- When the component has been verified as stable across multiple sessions
- Create by copying current files to `.stable-versions/vN-YYYY-MM-DD/` and updating this index

## How to Restore from a Version
1. Compare current code with `v1-2026-03-12/*.stable` files
2. Manually copy changes back, or if major breakage:
   ```bash
   cp .stable-versions/v1-2026-03-12/ColumnHeader.tsx.stable src/components/ColumnHeader.tsx
   cp .stable-versions/v1-2026-03-12/ComprobantesTable.tsx.stable src/components/ComprobantesTable.tsx
   ```
3. Test in dev environment with `npm run dev`

---

**Last Updated**: 2026-03-12 (v2)
