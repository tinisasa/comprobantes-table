export function formatCurrency(value: number): string {
  return value.toLocaleString('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export function formatDate(dateStr: string): string {
  return dateStr
}

export function tipoComprobanteLabel(tipo: string): string {
  const map: Record<string, string> = {
    factura: 'Factura',
    nota_debito: 'Nota de Débito',
    nota_credito: 'Nota de Crédito',
  }
  return map[tipo] ?? tipo
}

export function tipoEnergiaLabel(tipo: string): string {
  const map: Record<string, string> = {
    renovable: 'Renovable',
    termica: 'Térmica',
  }
  return map[tipo] ?? tipo
}

export function tipoSuministroLabel(tipo: string): string {
  const map: Record<string, string> = {
    potencia: 'Potencia',
    energia: 'Energía',
  }
  return map[tipo] ?? tipo
}

export function estadoLabel(estado: string): string {
  const map: Record<string, string> = {
    pendiente: 'Pendiente',
    listo_para_sap: 'Listo para SAP',
    emitido: 'Emitido',
    no_emitido: 'No emitido',
    procesando: 'Procesando',
    error_en_sap: 'Error en SAP',
  }
  return map[estado] ?? estado
}

export function modalidadLabel(modalidad: string): string {
  const map: Record<string, string> = {
    contrato: 'Contrato',
    activo: 'Activo',
    puntos_suministro: 'Puntos de Suministro',
  }
  return map[modalidad] ?? modalidad
}
