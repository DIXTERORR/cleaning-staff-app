"use client"

import { useMemo } from "react"
import { format, startOfMonth, endOfMonth, subYears, addYears } from "date-fns"
import { fr } from "date-fns/locale"
import { CalendarIcon, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import type { Worker } from "@/lib/types"

export interface FilterState {
  month: number | null
  year: number
  startDate: string
  endDate: string
  workerIds: string[]
}

interface FiltersProps {
  workers: Worker[]
  filters: FilterState
  onFiltersChange: (filters: FilterState) => void
}

const MONTHS = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
]

export function Filters({ workers, filters, onFiltersChange }: FiltersProps) {
  const currentYear = new Date().getFullYear()
  
  const yearOptions = useMemo(() => {
    const years: number[] = []
    for (let y = currentYear - 2; y <= currentYear + 1; y++) {
      years.push(y)
    }
    return years
  }, [currentYear])

  const handleMonthChange = (value: string) => {
    if (value === "all") {
      onFiltersChange({ ...filters, month: null })
    } else {
      onFiltersChange({ ...filters, month: parseInt(value) })
    }
  }

  const handleYearChange = (value: string) => {
    onFiltersChange({ ...filters, year: parseInt(value) })
  }

  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFiltersChange({ ...filters, startDate: e.target.value })
  }

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFiltersChange({ ...filters, endDate: e.target.value })
  }

  const handleWorkerToggle = (workerId: string) => {
    const newWorkerIds = filters.workerIds.includes(workerId)
      ? filters.workerIds.filter((id) => id !== workerId)
      : [...filters.workerIds, workerId]
    onFiltersChange({ ...filters, workerIds: newWorkerIds })
  }

  const handleSelectAllWorkers = () => {
    if (filters.workerIds.length === workers.length) {
      onFiltersChange({ ...filters, workerIds: [] })
    } else {
      onFiltersChange({ ...filters, workerIds: workers.map((w) => w.id) })
    }
  }

  const handleClearDates = () => {
    onFiltersChange({ ...filters, startDate: "", endDate: "" })
  }

  const hasDateRange = filters.startDate || filters.endDate

  return (
    <div className="space-y-4 rounded-lg border border-border bg-card p-3 sm:p-4">
      <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-end sm:gap-4">
        {/* Month Filter */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="month-filter" className="text-sm text-muted-foreground">
            Mois
          </Label>
          <Select
            value={filters.month !== null ? filters.month.toString() : "all"}
            onValueChange={handleMonthChange}
          >
            <SelectTrigger id="month-filter" className="w-[160px]">
              <SelectValue placeholder="Tous les mois" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les mois</SelectItem>
              {MONTHS.map((month, index) => (
                <SelectItem key={index} value={index.toString()}>
                  {month}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Year Filter */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="year-filter" className="text-sm text-muted-foreground">
            Année
          </Label>
          <Select value={filters.year.toString()} onValueChange={handleYearChange}>
            <SelectTrigger id="year-filter" className="w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {yearOptions.map((year) => (
                <SelectItem key={year} value={year.toString()}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Date Range */}
        <div className="flex items-end gap-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="start-date" className="text-sm text-muted-foreground">
              Du
            </Label>
            <div className="relative">
              <CalendarIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="start-date"
                type="date"
                value={filters.startDate}
                onChange={handleStartDateChange}
                className="w-[160px] pl-9"
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="end-date" className="text-sm text-muted-foreground">
              Au
            </Label>
            <div className="relative">
              <CalendarIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="end-date"
                type="date"
                value={filters.endDate}
                onChange={handleEndDateChange}
                className="w-[160px] pl-9"
              />
            </div>
          </div>
          {hasDateRange && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClearDates}
              className="h-9 w-9"
              title="Effacer les dates"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Worker Filter */}
      {workers.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm text-muted-foreground">Travailleurs</Label>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSelectAllWorkers}
              className="h-auto px-2 py-1 text-xs"
            >
              {filters.workerIds.length === workers.length
                ? "Désélectionner tout"
                : "Sélectionner tout"}
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {workers.map((worker) => {
              const isSelected = filters.workerIds.includes(worker.id)
              return (
                <Badge
                  key={worker.id}
                  variant={isSelected ? "default" : "outline"}
                  className="cursor-pointer transition-colors hover:bg-primary/80"
                  onClick={() => handleWorkerToggle(worker.id)}
                >
                  {worker.name}
                  {isSelected && <X className="ml-1 h-3 w-3" />}
                </Badge>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export function getDefaultFilters(): FilterState {
  const now = new Date()
  return {
    month: now.getMonth(),
    year: now.getFullYear(),
    startDate: "",
    endDate: "",
    workerIds: [],
  }
}

export function getDateRangeFromFilters(filters: FilterState): { start: string; end: string } {
  // If custom date range is set, use it
  if (filters.startDate && filters.endDate) {
    return { start: filters.startDate, end: filters.endDate }
  }

  // Otherwise, use month/year
  if (filters.month !== null) {
    const date = new Date(filters.year, filters.month, 1)
    const start = format(startOfMonth(date), "yyyy-MM-dd")
    const end = format(endOfMonth(date), "yyyy-MM-dd")
    return { start, end }
  }

  // If no month selected, use entire year
  const startOfYear = `${filters.year}-01-01`
  const endOfYear = `${filters.year}-12-31`
  return { start: startOfYear, end: endOfYear }
}
