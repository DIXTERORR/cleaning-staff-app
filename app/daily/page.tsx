"use client"

import { useState, useEffect, useMemo } from "react"
import { useData } from "@/lib/data-context"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { calculateTaskTotal } from "@/lib/calculations"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { CalendarIcon, Save, AlertCircle, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import type { TaskEntry } from "@/lib/types"

export default function DailyEntryPage() {
  const { workers, services, saveDailyTask, fetchTaskForDateAndWorker } = useData()
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>("")
  const [entries, setEntries] = useState<Record<string, TaskEntry>>({})
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved" | "error">("idle")

  // Load existing task data when date or worker changes
  useEffect(() => {
    if (!selectedWorkerId || !selectedDate) {
      setEntries({})
      return
    }

    const loadTask = async () => {
      setIsLoading(true)
      const dateStr = format(selectedDate, "yyyy-MM-dd")
      
      // Initialize all services with 0 quantity
      const initialEntries: Record<string, TaskEntry> = {}
      services.forEach((service) => {
        initialEntries[service.id] = {
          quantity: 0,
          customPrice: service.isAutre ? 0 : undefined,
        }
      })

      // Try to fetch existing task from database
      const existingTask = await fetchTaskForDateAndWorker(dateStr, selectedWorkerId)
      
      if (existingTask && existingTask.entries) {
        // Override with existing data
        Object.entries(existingTask.entries).forEach(([serviceId, entry]) => {
          if (initialEntries[serviceId]) {
            initialEntries[serviceId] = entry
          }
        })
      }

      setEntries(initialEntries)
      setSaveStatus("idle")
      setIsLoading(false)
    }

    loadTask()
  }, [selectedWorkerId, selectedDate, services, fetchTaskForDateAndWorker])

  // Calculate daily total
  const dailyTotal = useMemo(() => {
    let total = 0
    Object.entries(entries).forEach(([serviceId, entry]) => {
      total += calculateTaskTotal(
        serviceId,
        entry.quantity,
        services,
        entry.customPrice
      )
    })
    return total
  }, [entries, services])

  const updateQuantity = (serviceId: string, quantity: number) => {
    setEntries((prev) => ({
      ...prev,
      [serviceId]: {
        ...prev[serviceId],
        quantity: Math.max(0, quantity),
      },
    }))
    setSaveStatus("idle")
  }

  const updateCustomPrice = (serviceId: string, customPrice: number) => {
    setEntries((prev) => ({
      ...prev,
      [serviceId]: {
        ...prev[serviceId],
        customPrice: Math.max(0, customPrice),
      },
    }))
    setSaveStatus("idle")
  }

  const handleSave = async () => {
    if (!selectedWorkerId || !selectedDate) return

    setIsSaving(true)
    
    // Filter entries with quantity > 0
    const filteredEntries: Record<string, TaskEntry> = {}
    Object.entries(entries).forEach(([serviceId, entry]) => {
      if (entry.quantity > 0) {
        filteredEntries[serviceId] = entry
      }
    })

    try {
      await saveDailyTask({
        date: format(selectedDate, "yyyy-MM-dd"),
        workerId: selectedWorkerId,
        entries: filteredEntries,
      })
      setSaveStatus("saved")
    } catch {
      setSaveStatus("error")
    } finally {
      setIsSaving(false)
    }
  }

  const selectedWorker = workers.find((w) => w.id === selectedWorkerId)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Saisie Quotidienne"
        description="Enregistrer les tâches effectuées par jour"
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
        {/* Date Picker */}
        <div className="space-y-2">
          <Label>Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal sm:w-[240px]",
                  !selectedDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {selectedDate ? (
                  format(selectedDate, "PPP", { locale: fr })
                ) : (
                  <span>Choisir une date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Worker Selector */}
        <div className="space-y-2">
          <Label>Travailleur</Label>
          <Select value={selectedWorkerId} onValueChange={setSelectedWorkerId}>
            <SelectTrigger className="w-full sm:w-[240px]">
              <SelectValue placeholder="Sélectionner un travailleur" />
            </SelectTrigger>
            <SelectContent>
              {workers.map((worker) => (
                <SelectItem key={worker.id} value={worker.id}>
                  {worker.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {workers.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium text-foreground">
              Aucun travailleur
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Ajoutez des travailleurs avant de saisir les tâches
            </p>
          </CardContent>
        </Card>
      ) : !selectedWorkerId ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium text-foreground">
              Sélectionnez un travailleur
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Choisissez un travailleur pour saisir ses tâches
            </p>
          </CardContent>
        </Card>
      ) : isLoading ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="text-muted-foreground">Chargement...</div>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-base sm:text-lg">
                  Tâches de {selectedWorker?.name} -{" "}
                  {format(selectedDate, "d MMMM yyyy", { locale: fr })}
                </span>
                <div className="flex items-center gap-2">
                  {saveStatus === "saved" && (
                    <span className="flex items-center gap-1 text-sm text-green-600">
                      <Check className="h-4 w-4" />
                      Enregistré
                    </span>
                  )}
                  <Button onClick={handleSave} disabled={isSaving} className="w-full sm:w-auto">
                    <Save className="mr-2 h-4 w-4" />
                    {isSaving ? "Enregistrement..." : "Enregistrer"}
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {services.map((service) => {
                  const entry = entries[service.id] || { quantity: 0 }
                  const quantity = entry.quantity || 0
                  const customPrice = entry.customPrice || 0
                  const total = calculateTaskTotal(
                    service.id,
                    quantity,
                    services,
                    entry.customPrice
                  )

                  return (
                    <div
                      key={service.id}
                      className={cn(
                        "flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between",
                        service.isAutre && "border-dashed border-primary/50 bg-primary/5"
                      )}
                    >
                      <div className="flex-1">
                        <h4 className="font-medium text-foreground">
                          {service.name}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {service.isAutre
                            ? "Prix personnalisé"
                            : `${service.defaultPrice} DH / unité`}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-4">
                        {/* Custom Price for "Autre" */}
                        {service.isAutre && (
                          <div className="space-y-1">
                            <Label className="text-xs">Prix (DH)</Label>
                            <Input
                              type="number"
                              className="w-24"
                              value={customPrice || ""}
                              onChange={(e) =>
                                updateCustomPrice(
                                  service.id,
                                  parseFloat(e.target.value) || 0
                                )
                              }
                              min={0}
                            />
                          </div>
                        )}

                        {/* Quantity */}
                        <div className="space-y-1">
                          <Label className="text-xs">Quantité</Label>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() =>
                                updateQuantity(service.id, quantity - 1)
                              }
                            >
                              -
                            </Button>
                            <Input
                              type="number"
                              className="w-16 text-center"
                              value={quantity || ""}
                              onChange={(e) =>
                                updateQuantity(
                                  service.id,
                                  parseInt(e.target.value) || 0
                                )
                              }
                              min={0}
                            />
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() =>
                                updateQuantity(service.id, quantity + 1)
                              }
                            >
                              +
                            </Button>
                          </div>
                        </div>

                        {/* Total */}
                        <div className="min-w-[80px] text-right">
                          <Label className="text-xs">Total</Label>
                          <p className="text-lg font-semibold text-foreground">
                            {total} DH
                          </p>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Daily Total */}
          <Card className="bg-primary text-primary-foreground">
            <CardContent className="flex items-center justify-between py-6">
              <span className="text-lg font-medium">Total du jour</span>
              <span className="text-2xl font-bold">{dailyTotal} DH</span>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
