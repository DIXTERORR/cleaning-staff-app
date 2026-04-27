"use client"

import { useState, useMemo } from "react"
import { useData } from "@/lib/data-context"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { calculateAllWorkersSummaries } from "@/lib/calculations"
import { generateWorkerExcel, generateAllWorkersExcel } from "@/lib/excel-export"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { Download, FileSpreadsheet, Users } from "lucide-react"

// Generate list of months for the selector
function getMonthOptions() {
  const options = []
  const now = new Date()
  
  // Current month and 11 previous months
  for (let i = 0; i < 12; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
    options.push({
      value: `${date.getFullYear()}-${date.getMonth()}`,
      label: format(date, "MMMM yyyy", { locale: fr }),
      year: date.getFullYear(),
      month: date.getMonth(),
    })
  }
  
  return options
}

export default function SummaryPage() {
  const { workers, services, getTasksForMonth } = useData()
  const monthOptions = useMemo(() => getMonthOptions(), [])
  const [selectedMonth, setSelectedMonth] = useState(monthOptions[0].value)

  // Parse selected month
  const [year, month] = useMemo(() => {
    const [y, m] = selectedMonth.split("-").map(Number)
    return [y, m]
  }, [selectedMonth])

  // Get tasks for the selected month
  const monthTasks = useMemo(
    () => getTasksForMonth(year, month),
    [getTasksForMonth, year, month]
  )

  // Calculate summaries for all workers
  const summaries = useMemo(
    () => calculateAllWorkersSummaries(workers, monthTasks, services),
    [workers, monthTasks, services]
  )

  // Calculate grand total across all workers
  const grandTotal = useMemo(
    () => summaries.reduce((sum, s) => sum + s.grandTotal, 0),
    [summaries]
  )

  const handleExportSingle = (workerId: string) => {
    const summary = summaries.find((s) => s.workerId === workerId)
    if (summary) {
      generateWorkerExcel(summary, year, month)
    }
  }

  const handleExportAll = () => {
    if (summaries.length > 0) {
      generateAllWorkersExcel(summaries, year, month)
    }
  }

  const selectedMonthLabel = monthOptions.find(
    (o) => o.value === selectedMonth
  )?.label

  return (
    <div className="space-y-6">
      <PageHeader
        title="Résumé Mensuel"
        description="Voir le résumé des tâches par mois et exporter les factures"
      >
        <Button
          onClick={handleExportAll}
          disabled={summaries.length === 0 || grandTotal === 0}
        >
          <Download className="mr-2 h-4 w-4" />
          Exporter tout
        </Button>
      </PageHeader>

      {/* Month Selector */}
      <div className="flex items-center gap-4">
        <Select value={selectedMonth} onValueChange={setSelectedMonth}>
          <SelectTrigger className="w-[240px]">
            <SelectValue placeholder="Sélectionner un mois" />
          </SelectTrigger>
          <SelectContent>
            {monthOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {workers.length === 0 ? (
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
      ) : summaries.every((s) => s.grandTotal === 0) ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileSpreadsheet className="h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium text-foreground">
              Aucune donnée
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Aucune tâche enregistrée pour {selectedMonthLabel}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Worker Summaries */}
          <div className="grid gap-6">
            {summaries.map((summary) => {
              // Only show workers with data
              if (summary.grandTotal === 0) return null

              return (
                <Card key={summary.workerId}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0">
                    <CardTitle className="text-xl">{summary.workerName}</CardTitle>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleExportSingle(summary.workerId)}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Exporter Excel
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Service</TableHead>
                          <TableHead className="text-right">Quantité</TableHead>
                          <TableHead className="text-right">Prix unitaire</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {summary.services
                          .filter((s) => s.totalQuantity > 0)
                          .map((service) => (
                            <TableRow key={service.serviceId}>
                              <TableCell className="font-medium">
                                {service.serviceName}
                              </TableCell>
                              <TableCell className="text-right">
                                {service.totalQuantity}
                              </TableCell>
                              <TableCell className="text-right">
                                {service.pricePerUnit} DH
                              </TableCell>
                              <TableCell className="text-right font-medium">
                                {service.total} DH
                              </TableCell>
                            </TableRow>
                          ))}
                        <TableRow className="bg-muted/50 font-bold">
                          <TableCell colSpan={3}>Total</TableCell>
                          <TableCell className="text-right">
                            {summary.grandTotal} DH
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Grand Total */}
          <Card className="bg-primary text-primary-foreground">
            <CardContent className="flex items-center justify-between py-6">
              <div>
                <p className="text-sm opacity-80">Total pour {selectedMonthLabel}</p>
                <p className="text-lg font-medium">Tous les travailleurs</p>
              </div>
              <span className="text-3xl font-bold">{grandTotal} DH</span>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
