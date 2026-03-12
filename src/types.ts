export type EstadoComprobante =
  | 'pendiente'
  | 'listo_para_sap'
  | 'emitido'
  | 'no_emitido'
  | 'procesando'
  | 'error_en_sap'

export type TipoComprobante = 'factura' | 'nota_debito' | 'nota_credito'

export type TipoEnergia = 'renovable' | 'termica'
export type TipoSuministro = 'potencia' | 'energia'
export type ModalidadFacturacion = 'contrato' | 'activo' | 'puntos_suministro'

export type ActivoRenovable = 'PE CASA' | 'PS El Quemado' | 'Grupo Generador'
export type ActivoTermica =
  | 'CT Manantiales Behr'
  | 'C La Plata'
  | 'CG Tucumán'
  | 'C Loma Campana'
  | 'C Dock Sud'
export type Activo = ActivoRenovable | ActivoTermica

export interface Cliente {
  razonSocial: string
  cuit: string
}

export interface Linea {
  id: string
  comprobanteId: string
  estado: EstadoComprobante
  numero: number // 10, 20, 30...
  concepto: string
  descripcion: string
  cantidad: number
  unidadMedida: string
  precio: number
  iva: number // porcentaje
  importe: number
  tipoEnergia: TipoEnergia
  tipoSuministro: TipoSuministro
  modalidadFacturacion: ModalidadFacturacion
  contrato?: string
  activo?: Activo
  puntosSuministro?: string
}

export interface Comprobante {
  id: string
  nroComprobantesFiscal?: string // solo si fue procesado por SAP
  estado: EstadoComprobante
  cliente: Cliente
  tipo: TipoComprobante
  totalGeneral: number
  subtotal: number
  moneda: string
  // Detalle expandido
  sociedad?: string
  fechaEmision?: string // solo si fue procesado por SAP
  fechaVencimiento?: string // solo si fue procesado por SAP
  periodo: string // "Mes YYYY"
  modalidadFacturacion: ModalidadFacturacion
  plazoPago?: string
  lineas: Linea[]
}

export interface ColumnConfig {
  id: string
  label: string
  visible: boolean
  width: number
  sortable: boolean
  filterable: boolean
  align?: 'left' | 'right' | 'center'
  showTotal?: boolean
}

export interface SavedView {
  id: string
  nombre: string
  columnOrder: string[]
  columnVisibility: Record<string, boolean>
  sortBy: { id: string; desc: boolean } | null
  filters: Record<string, string[]>
}

export type SortDirection = 'asc' | 'desc' | null

export interface SortState {
  columnId: string
  direction: SortDirection
}

export interface FilterState {
  [columnId: string]: string[]
}

export interface BulkAction {
  id: string
  label: string
  icon?: React.ReactNode
  variant?: 'default' | 'destructive'
}
