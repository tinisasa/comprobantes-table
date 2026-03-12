import React, { useState } from 'react'
import { X, AlertCircle, Pencil, Check } from 'lucide-react'
import type { Comprobante, Linea } from '@/types'
import { EstadoBadge } from './EstadoBadge'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { formatCurrency, formatDate } from '@/lib/format'

interface ComprobanteDetailPanelProps {
  comprobante: Comprobante
  onClose: () => void
  onUpdateLinea: (lineaId: string, changes: Partial<Pick<Linea, 'descripcion' | 'cantidad'>>) => void
}

export function ComprobanteDetailPanel({ comprobante, onClose, onUpdateLinea }: ComprobanteDetailPanelProps) {
  const [editingLineaId, setEditingLineaId] = useState<string | null>(null)
  const [editValues, setEditValues] = useState<{ descripcion: string; cantidad: string }>({ descripcion: '', cantidad: '' })

  const startEdit = (linea: Linea) => {
    setEditingLineaId(linea.id)
    setEditValues({ descripcion: linea.descripcion, cantidad: String(linea.cantidad) })
  }

  const saveEdit = (lineaId: string) => {
    onUpdateLinea(lineaId, {
      descripcion: editValues.descripcion,
      cantidad: parseFloat(editValues.cantidad) || 0,
    })
    setEditingLineaId(null)
  }

  const tipoLabel: Record<string, string> = {
    factura: 'Factura',
    nota_debito: 'Nota de Débito',
    nota_credito: 'Nota de Crédito',
  }
  const modalidadLabel: Record<string, string> = {
    contrato: 'Contrato',
    activo: 'Activo',
    puntos_suministro: 'Puntos de Suministro',
  }

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-[700px] bg-white shadow-2xl flex flex-col border-l border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Comprobante</p>
            <h2 className="text-lg font-semibold text-gray-900">
              {comprobante.nroComprobantesFiscal ?? comprobante.id}
            </h2>
          </div>
          <EstadoBadge estado={comprobante.estado} />
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* General info */}
        <section>
          <h3 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">Información general</h3>
          <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
            <Field label="ID interno" value={comprobante.id} />
            <Field label="Nº Comprobante Fiscal" value={comprobante.nroComprobantesFiscal ?? '—'} />
            <Field label="Tipo" value={tipoLabel[comprobante.tipo] ?? comprobante.tipo} />
            <Field label="Período" value={comprobante.periodo} />
            <Field label="Moneda" value={comprobante.moneda} />
            <Field label="Plazo de pago" value={comprobante.plazoPago ?? '—'} />
            {comprobante.sociedad && <Field label="Sociedad" value={comprobante.sociedad} />}
            <Field label="Modalidad" value={modalidadLabel[comprobante.modalidadFacturacion]} />
            {comprobante.fechaEmision && <Field label="Fecha de emisión" value={comprobante.fechaEmision} />}
            {comprobante.fechaVencimiento && <Field label="Fecha de vencimiento" value={comprobante.fechaVencimiento} />}
          </div>
        </section>

        {/* Cliente */}
        <section>
          <h3 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">Cliente</h3>
          <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
            <Field label="Razón social" value={comprobante.cliente.razonSocial} isLink />
            <Field label="CUIT" value={comprobante.cliente.cuit} />
          </div>
        </section>

        {/* Totales */}
        <section>
          <h3 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">Totales</h3>
          <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
            <Field
              label="Subtotal"
              value={`${comprobante.moneda} ${formatCurrency(comprobante.subtotal)}`}
            />
            <Field
              label="Total general"
              value={comprobante.totalGeneral ? `${comprobante.moneda} ${formatCurrency(comprobante.totalGeneral)}` : '—'}
            />
          </div>
          <p className="mt-2 text-xs text-amber-600 flex items-center gap-1">
            <AlertCircle className="h-3 w-3" />
            El IVA no está incluido en el subtotal. Se calcula en SAP.
          </p>
        </section>

        {/* Líneas */}
        <section>
          <h3 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
            Líneas ({comprobante.lineas.length})
          </h3>
          <p className="text-xs text-gray-500 mb-3">
            Podés editar la <strong>Descripción</strong> y la <strong>Cantidad</strong>. Para modificar el Precio,
            hacelo desde el Detalle de Contrato.
          </p>
          {comprobante.lineas.length === 0 ? (
            <p className="text-sm text-gray-400 italic">Sin líneas</p>
          ) : (
            <div className="overflow-x-auto border border-gray-200 rounded-lg">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-3 py-2 text-left font-medium text-gray-600 whitespace-nowrap">Línea</th>
                    <th className="px-3 py-2 text-left font-medium text-gray-600 whitespace-nowrap">Concepto</th>
                    <th className="px-3 py-2 text-left font-medium text-gray-600 whitespace-nowrap min-w-[160px]">Descripción</th>
                    <th className="px-3 py-2 text-right font-medium text-gray-600 whitespace-nowrap">Cantidad</th>
                    <th className="px-3 py-2 text-left font-medium text-gray-600 whitespace-nowrap">UM</th>
                    <th className="px-3 py-2 text-right font-medium text-gray-600 whitespace-nowrap">Precio</th>
                    <th className="px-3 py-2 text-right font-medium text-gray-600 whitespace-nowrap">IVA %</th>
                    <th className="px-3 py-2 text-right font-medium text-gray-600 whitespace-nowrap">Importe</th>
                    <th className="px-3 py-2 text-center font-medium text-gray-600 w-10"></th>
                  </tr>
                </thead>
                <tbody>
                  {comprobante.lineas.map((linea, idx) => {
                    const isEditing = editingLineaId === linea.id
                    return (
                      <tr
                        key={linea.id}
                        className={`border-b border-gray-100 last:border-0 ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'} ${isEditing ? 'bg-blue-50' : ''}`}
                      >
                        <td className="px-3 py-2 font-mono text-gray-500 whitespace-nowrap">
                          {String(linea.numero).padStart(6, '0')}
                        </td>
                        <td className="px-3 py-2 font-medium text-gray-700 whitespace-nowrap">
                          {linea.concepto}
                        </td>
                        <td className="px-3 py-2">
                          {isEditing ? (
                            <Input
                              value={editValues.descripcion}
                              onChange={(e) => setEditValues((v) => ({ ...v, descripcion: e.target.value }))}
                              className="h-7 text-xs min-w-[140px]"
                            />
                          ) : (
                            <span className="text-gray-700">{linea.descripcion}</span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-right font-mono">
                          {isEditing ? (
                            <div className="flex flex-col items-end gap-1">
                              <Input
                                type="number"
                                value={editValues.cantidad}
                                onChange={(e) => setEditValues((v) => ({ ...v, cantidad: e.target.value }))}
                                className="h-7 text-xs w-24 text-right"
                              />
                              <span className="text-amber-600 text-[10px] leading-tight max-w-[120px] text-right">
                                No afecta el consumo en contratos ni dashboards.
                              </span>
                            </div>
                          ) : (
                            <span>{linea.cantidad.toLocaleString('es-AR', { minimumFractionDigits: 3 })}</span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-gray-600">{linea.unidadMedida}</td>
                        <td className="px-3 py-2 text-right font-mono text-gray-700">
                          <span className="text-gray-400 text-[10px] mr-0.5">{comprobante.moneda}</span>
                          {linea.precio.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="px-3 py-2 text-right text-gray-700">{linea.iva}%</td>
                        <td className="px-3 py-2 text-right font-mono font-semibold text-gray-900">
                          <span className="text-gray-400 text-[10px] mr-0.5">{comprobante.moneda}</span>
                          {formatCurrency(linea.importe)}
                        </td>
                        <td className="px-2 py-2 text-center">
                          {isEditing ? (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 text-green-600"
                              onClick={() => saveEdit(linea.id)}
                            >
                              <Check className="h-3 w-3" />
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 text-gray-400 hover:text-gray-700"
                              onClick={() => startEdit(linea)}
                            >
                              <Pencil className="h-3 w-3" />
                            </Button>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-gray-50 border-t-2 border-gray-200 font-semibold">
                    <td colSpan={7} className="px-3 py-2 text-right text-gray-600">Total</td>
                    <td className="px-3 py-2 text-right font-mono text-gray-900">
                      <span className="text-gray-400 text-[10px] mr-0.5">{comprobante.moneda}</span>
                      {formatCurrency(comprobante.lineas.reduce((s, l) => s + l.importe, 0))}
                    </td>
                    <td />
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

function Field({ label, value, isLink }: { label: string; value: string; isLink?: boolean }) {
  return (
    <div>
      <p className="text-xs text-gray-500 mb-0.5">{label}</p>
      {isLink ? (
        <a href="#" className="text-blue-600 hover:underline font-medium">{value}</a>
      ) : (
        <p className="text-gray-900 font-medium">{value}</p>
      )}
    </div>
  )
}
