"use client"

import { Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DailyList } from "./daily-list"
import type { Service, DailyTask } from "@/lib/types"

interface DailyTotal {
  date: string
  total: number
  tasks: DailyTask
}

interface WorkerSummaryProps {
  workerId: string
  workerName: string
  dailyTotals: DailyTotal[]
  grandTotal: number
  services: Service[]
  onExport: () => void
}

export function WorkerSummary({
  workerId,
  workerName,
  dailyTotals,
  grandTotal,
  services,
  onExport,
}: WorkerSummaryProps) {
  if (grandTotal === 0) return null

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="text-xl">{workerName}</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            {dailyTotals.length} jour{dailyTotals.length !== 1 ? "s" : ""} travaillé{dailyTotals.length !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-2xl font-bold text-primary">{grandTotal} DH</span>
          <Button variant="outline" size="sm" onClick={onExport}>
            <Download className="mr-2 h-4 w-4" />
            Exporter
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <DailyList dailyTotals={dailyTotals} services={services} />
      </CardContent>
    </Card>
  )
}
