"use client"

import { useState, useMemo, useEffect } from "react"
import { useData } from "@/lib/data-context"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Filters, getDefaultFilters, getDateRangeFromFilters, type FilterState } from "@/components/summary/filters"
import { WorkerSummary } from "@/components/summary/worker-summary"
import { calculateDailyTotal } from "@/lib/calculations"
import { generateWorkerExcel, generateAllWorkersExcel } from "@/lib/excel-export"
import { Download, FileSpreadsheet, Users } from "lucide-react"
import type { DailyTask, Worker, Service } from "@/lib/types"

interface DailyTotal {
  date: string
  total: number
  tasks: DailyTask
}

interface WorkerData {
  worker: Worker
  dailyTotals: DailyTotal[]
  grandTotal: number
}

// Group tasks by worker and calculate daily totals
function groupTasksByWorker(
  tasks: DailyTask[],
  workers: Worker[],
  services: Service[],
  filterWorkerIds: string[]
): WorkerData[] {
  const workersToShow = filterWorkerIds.length > 0
    ? workers.filter((w) => filterWorkerIds.includes(w.id))
    : workers

  return workersToShow.map((worker) => {
    const workerTasks = tasks
      .filter((t) => t.workerId === worker.id)
      .sort((a, b) => a.date.localeCompare(b.date))

    const dailyTotals: DailyTotal[] = workerTasks.map((task) => ({
      date: task.date,
      total: calculateDailyTotal(task, services),
      tasks: task,
    }))

    const grandTotal = dailyTotals.reduce((sum, d) => sum + d.total, 0)

    return {
      worker,
      dailyTotals,
      grandTotal,
    }
  })
}

export default function SummaryPage() {
  const { workers, services, tasks, fetchTasksForDateRange } = useData()
  const [filters, setFilters] = useState<FilterState>(getDefaultFilters)
  const [isLoading, setIsLoading] = useState(false)

  // Get date range from filters
  const dateRange = useMemo(
    () => getDateRangeFromFilters(filters),
    [filters]
  )

  // Fetch tasks when date range changes
  useEffect(() => {
    const loadTasks = async () => {
      setIsLoading(true)
      await fetchTasksForDateRange(dateRange.start, dateRange.end)
      setIsLoading(false)
    }
    loadTasks()
  }, [dateRange.start, dateRange.end, fetchTasksForDateRange])

  // Get filtered tasks based on date range (from already fetched tasks)
  const filteredTasks = useMemo(
    () => tasks.filter((t) => t.date >= dateRange.start && t.date <= dateRange.end),
    [tasks, dateRange]
  )

  // Group tasks by worker with daily totals
  const workerData = useMemo(
    () => groupTasksByWorker(filteredTasks, workers, services, filters.workerIds),
    [filteredTasks, workers, services, filters.workerIds]
  )

  // Calculate grand total across all displayed workers
  const grandTotal = useMemo(
    () => workerData.reduce((sum, wd) => sum + wd.grandTotal, 0),
    [workerData]
  )

  // Check if there's any data to display
  const hasData = workerData.some((wd) => wd.grandTotal > 0)

  const handleExportSingle = (workerId: string) => {
    const data = workerData.find((wd) => wd.worker.id === workerId)
    if (!data) return

    // Build worker summary for export
    const summary = buildWorkerSummaryForExport(data, services)
    const [year, month] = [filters.year, filters.month ?? 0]
    generateWorkerExcel(summary, year, month)
  }

  const handleExportAll = () => {
    if (!hasData) return

    const summaries = workerData
      .filter((wd) => wd.grandTotal > 0)
      .map((data) => buildWorkerSummaryForExport(data, services))

    const [year, month] = [filters.year, filters.month ?? 0]
    generateAllWorkersExcel(summaries, year, month)
  }

  // Build period label for display
  const periodLabel = useMemo(() => {
    if (filters.startDate && filters.endDate) {
      return `${filters.startDate} au ${filters.endDate}`
    }
    if (filters.month !== null) {
      const months = [
        "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
        "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
      ]
      return `${months[filters.month]} ${filters.year}`
    }
    return `Année ${filters.year}`
  }, [filters])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Résumé Mensuel"
        description="Voir le résumé des tâches par période et exporter les factures"
      >
        <Button onClick={handleExportAll} disabled={!hasData}>
          <Download className="mr-2 h-4 w-4" />
          Exporter tout
        </Button>
      </PageHeader>

      {/* Filters */}
      <Filters
        workers={workers}
        filters={filters}
        onFiltersChange={setFilters}
      />

      {isLoading ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="text-muted-foreground">Chargement des données...</div>
          </CardContent>
        </Card>
      ) : workers.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium text-foreground">
              Aucun travailleur
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Ajoutez des travailleurs pour voir le résumé
            </p>
          </CardContent>
        </Card>
      ) : !hasData ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileSpreadsheet className="h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium text-foreground">
              Aucune donnée
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Aucune tâche enregistrée pour la période sélectionnée
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Worker Summaries with Daily Breakdown */}
          <div className="grid gap-6">
            {workerData.map((data) => (
              <WorkerSummary
                key={data.worker.id}
                workerId={data.worker.id}
                workerName={data.worker.name}
                dailyTotals={data.dailyTotals}
                grandTotal={data.grandTotal}
                services={services}
                onExport={() => handleExportSingle(data.worker.id)}
              />
            ))}
          </div>

          {/* Grand Total */}
          <Card className="bg-primary text-primary-foreground">
            <CardContent className="flex items-center justify-between py-6">
              <div>
                <p className="text-sm opacity-80">Total pour {periodLabel}</p>
                <p className="text-lg font-medium">
                  {filters.workerIds.length > 0
                    ? `${filters.workerIds.length} travailleur${filters.workerIds.length !== 1 ? "s" : ""} sélectionné${filters.workerIds.length !== 1 ? "s" : ""}`
                    : "Tous les travailleurs"}
                </p>
              </div>
              <span className="text-3xl font-bold">{grandTotal} DH</span>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

// Helper function to build worker summary in the format expected by Excel export
function buildWorkerSummaryForExport(data: WorkerData, services: Service[]) {
  // Aggregate services data from daily tasks
  const serviceAggregates = new Map<
    string,
    { quantity: number; totalAmount: number; customPriceSum: number; customPriceCount: number }
  >()

  services.forEach((service) => {
    serviceAggregates.set(service.id, {
      quantity: 0,
      totalAmount: 0,
      customPriceSum: 0,
      customPriceCount: 0,
    })
  })

  data.dailyTotals.forEach(({ tasks }) => {
    Object.entries(tasks.entries).forEach(([serviceId, entry]) => {
      const existing = serviceAggregates.get(serviceId)
      if (existing) {
        const service = services.find((s) => s.id === serviceId)
        const price = service?.isAutre && entry.customPrice !== undefined
          ? entry.customPrice
          : service?.defaultPrice || 0

        existing.quantity += entry.quantity
        existing.totalAmount += entry.quantity * price

        if (service?.isAutre && entry.customPrice !== undefined && entry.quantity > 0) {
          existing.customPriceSum += entry.customPrice
          existing.customPriceCount += 1
        }
      }
    })
  })

  const serviceSummaries = services.map((service) => {
    const aggregate = serviceAggregates.get(service.id) || {
      quantity: 0,
      totalAmount: 0,
      customPriceSum: 0,
      customPriceCount: 0,
    }

    let pricePerUnit = service.defaultPrice
    if (service.isAutre && aggregate.customPriceCount > 0) {
      pricePerUnit = Math.round(aggregate.customPriceSum / aggregate.customPriceCount)
    }

    return {
      serviceId: service.id,
      serviceName: service.name,
      totalQuantity: aggregate.quantity,
      pricePerUnit,
      total: aggregate.totalAmount,
    }
  })

  return {
    workerId: data.worker.id,
    workerName: data.worker.name,
    services: serviceSummaries,
    grandTotal: data.grandTotal,
  }
}
