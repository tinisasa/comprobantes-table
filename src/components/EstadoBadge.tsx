import { Badge } from './ui/badge'
import type { EstadoComprobante } from '@/types'

const config: Record<EstadoComprobante, { label: string; variant: 'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'info' | 'outline' }> = {
  pendiente: { label: 'Pendiente', variant: 'secondary' },
  listo_para_sap: { label: 'Listo para SAP', variant: 'info' },
  emitido: { label: 'Emitido', variant: 'success' },
  no_emitido: { label: 'No emitido', variant: 'outline' },
  procesando: { label: 'Procesando', variant: 'warning' },
  error_en_sap: { label: 'Error en SAP', variant: 'destructive' },
}

export function EstadoBadge({ estado }: { estado: EstadoComprobante }) {
  const { label, variant } = config[estado]
  return <Badge variant={variant}>{label}</Badge>
}
