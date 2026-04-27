import * as XLSX from "xlsx"
import type { WorkerSummary } from "./types"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

/**
 * Generate Excel file for a single worker's monthly summary
 */
export function generateWorkerExcel(
  summary: WorkerSummary,
  year: number,
  month: number
): void {
  const monthName = format(new Date(year, month, 1), "MMMM yyyy", { locale: fr })
  
  // Create workbook and worksheet
  const wb = XLSX.utils.book_new()
  
  // Prepare data for the worksheet
  const wsData: (string | number)[][] = [
    // Header
    [`Facture - ${summary.workerName}`],
    [`Mois: ${monthName}`],
    [], // Empty row
    ["Service", "Quantité", "Prix Unitaire (DH)", "Total (DH)"],
  ]

  // Add service rows
  summary.services.forEach((service) => {
    wsData.push([
      service.serviceName,
      service.totalQuantity,
      service.pricePerUnit,
      service.total,
    ])
  })

  // Add total row
  wsData.push([])
  wsData.push(["", "", "TOTAL:", summary.grandTotal])

  // Create worksheet
  const ws = XLSX.utils.aoa_to_sheet(wsData)

  // Set column widths
  ws["!cols"] = [
    { wch: 20 }, // Service name
    { wch: 12 }, // Quantity
    { wch: 18 }, // Price per unit
    { wch: 15 }, // Total
  ]

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(wb, ws, "Facture")

  // Generate filename and download
  const filename = `facture_${summary.workerName.replace(/\s+/g, "_")}_${monthName.replace(/\s+/g, "_")}.xlsx`
  XLSX.writeFile(wb, filename)
}

/**
 * Generate Excel file with all workers' monthly summaries
 */
export function generateAllWorkersExcel(
  summaries: WorkerSummary[],
  year: number,
  month: number
): void {
  const monthName = format(new Date(year, month, 1), "MMMM yyyy", { locale: fr })
  
  // Create workbook
  const wb = XLSX.utils.book_new()

  // Create a worksheet for each worker
  summaries.forEach((summary) => {
    const wsData: (string | number)[][] = [
      [`Facture - ${summary.workerName}`],
      [`Mois: ${monthName}`],
      [],
      ["Service", "Quantité", "Prix Unitaire (DH)", "Total (DH)"],
    ]

    summary.services.forEach((service) => {
      wsData.push([
        service.serviceName,
        service.totalQuantity,
        service.pricePerUnit,
        service.total,
      ])
    })

    wsData.push([])
    wsData.push(["", "", "TOTAL:", summary.grandTotal])

    const ws = XLSX.utils.aoa_to_sheet(wsData)
    ws["!cols"] = [
      { wch: 20 },
      { wch: 12 },
      { wch: 18 },
      { wch: 15 },
    ]

    // Use worker name as sheet name (max 31 chars for Excel)
    const sheetName = summary.workerName.slice(0, 31)
    XLSX.utils.book_append_sheet(wb, ws, sheetName)
  })

  // Generate filename and download
  const filename = `factures_tous_${monthName.replace(/\s+/g, "_")}.xlsx`
  XLSX.writeFile(wb, filename)
}
