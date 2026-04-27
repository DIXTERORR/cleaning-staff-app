"use client"

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react"
import type { Worker, Service, DailyTask } from "./types"

interface DataContextType {
  // Workers
  workers: Worker[]
  addWorker: (name: string) => Promise<void>
  updateWorker: (id: string, name: string) => Promise<void>
  deleteWorker: (id: string) => Promise<void>

  // Services
  services: Service[]
  addService: (name: string, defaultPrice: number, isAutre?: boolean) => Promise<void>
  updateService: (id: string, name: string, defaultPrice: number, isAutre?: boolean) => Promise<void>
  deleteService: (id: string) => Promise<void>

  // Daily Tasks
  tasks: DailyTask[]
  saveDailyTask: (task: Omit<DailyTask, "id"> & { id?: string }) => Promise<void>
  getDailyTask: (date: string, workerId: string) => DailyTask | undefined
  getTasksForMonth: (year: number, month: number) => DailyTask[]
  getTasksInDateRange: (startDate: string, endDate: string) => DailyTask[]
  fetchTasksForDateRange: (startDate: string, endDate: string) => Promise<void>
  fetchTaskForDateAndWorker: (date: string, workerId: string) => Promise<DailyTask | null>

  // Loading state
  isLoading: boolean
}

const DataContext = createContext<DataContextType | undefined>(undefined)

export function DataProvider({ children }: { children: ReactNode }) {
  const [workers, setWorkers] = useState<Worker[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [tasks, setTasks] = useState<DailyTask[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Fetch initial data (workers and services)
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      try {
        const [workersRes, servicesRes] = await Promise.all([
          fetch("/api/workers"),
          fetch("/api/services"),
        ])

        if (workersRes.ok) {
          const workersData = await workersRes.json()
          setWorkers(workersData)
        }

        if (servicesRes.ok) {
          const servicesData = await servicesRes.json()
          setServices(servicesData)
        }
      } catch (error) {
        console.error("Failed to fetch initial data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  // Workers CRUD
  const addWorker = async (name: string) => {
    const res = await fetch("/api/workers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    })
    if (res.ok) {
      const newWorker = await res.json()
      setWorkers((prev) => [...prev, newWorker])
    }
  }

  const updateWorker = async (id: string, name: string) => {
    const res = await fetch("/api/workers", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, name }),
    })
    if (res.ok) {
      setWorkers((prev) => prev.map((w) => (w.id === id ? { ...w, name } : w)))
    }
  }

  const deleteWorker = async (id: string) => {
    const res = await fetch(`/api/workers?id=${id}`, { method: "DELETE" })
    if (res.ok) {
      setWorkers((prev) => prev.filter((w) => w.id !== id))
    }
  }

  // Services CRUD
  const addService = async (name: string, defaultPrice: number, isAutre = false) => {
    const res = await fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, defaultPrice, isAutre }),
    })
    if (res.ok) {
      const newService = await res.json()
      // Insert before "Autre" service if it exists
      setServices((prev) => {
        const autreIndex = prev.findIndex((s) => s.isAutre)
        if (autreIndex === -1) {
          return [...prev, newService]
        }
        const newServices = [...prev]
        newServices.splice(autreIndex, 0, newService)
        return newServices
      })
    }
  }

  const updateService = async (id: string, name: string, defaultPrice: number, isAutre = false) => {
    const res = await fetch("/api/services", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, name, defaultPrice, isAutre }),
    })
    if (res.ok) {
      setServices((prev) =>
        prev.map((s) => (s.id === id ? { ...s, name, defaultPrice, isAutre } : s))
      )
    }
  }

  const deleteService = async (id: string) => {
    // Prevent deleting "Autre" service
    const service = services.find((s) => s.id === id)
    if (service?.isAutre) return

    const res = await fetch(`/api/services?id=${id}`, { method: "DELETE" })
    if (res.ok) {
      setServices((prev) => prev.filter((s) => s.id !== id))
    }
  }

  // Tasks operations
  const saveDailyTask = async (task: Omit<DailyTask, "id"> & { id?: string }) => {
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task),
    })
    if (res.ok) {
      const savedTask = await res.json()
      setTasks((prev) => {
        const existingIndex = prev.findIndex(
          (t) => t.date === task.date && t.workerId === task.workerId
        )
        if (existingIndex >= 0) {
          const updated = [...prev]
          updated[existingIndex] = savedTask
          return updated
        }
        return [...prev, savedTask]
      })
    }
  }

  const getDailyTask = (date: string, workerId: string) => {
    return tasks.find((t) => t.date === date && t.workerId === workerId)
  }

  const getTasksForMonth = (year: number, month: number) => {
    const startDate = `${year}-${String(month + 1).padStart(2, "0")}-01`
    const endDate = `${year}-${String(month + 1).padStart(2, "0")}-31`
    return tasks.filter((t) => t.date >= startDate && t.date <= endDate)
  }

  const getTasksInDateRange = (startDate: string, endDate: string) => {
    return tasks.filter((t) => t.date >= startDate && t.date <= endDate)
  }

  const fetchTasksForDateRange = useCallback(async (startDate: string, endDate: string) => {
    const res = await fetch(`/api/tasks?startDate=${startDate}&endDate=${endDate}`)
    if (res.ok) {
      const fetchedTasks = await res.json()
      setTasks(fetchedTasks)
    }
  }, [])

  const fetchTaskForDateAndWorker = useCallback(async (date: string, workerId: string): Promise<DailyTask | null> => {
    const res = await fetch(`/api/tasks?date=${date}&workerId=${workerId}`)
    if (res.ok) {
      const fetchedTasks = await res.json()
      if (fetchedTasks.length > 0) {
        const task = fetchedTasks[0]
        // Update local state
        setTasks((prev) => {
          const existingIndex = prev.findIndex(
            (t) => t.date === date && t.workerId === workerId
          )
          if (existingIndex >= 0) {
            const updated = [...prev]
            updated[existingIndex] = task
            return updated
          }
          return [...prev, task]
        })
        return task
      }
    }
    return null
  }, [])

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-muted-foreground">Chargement...</div>
      </div>
    )
  }

  return (
    <DataContext.Provider
      value={{
        workers,
        addWorker,
        updateWorker,
        deleteWorker,
        services,
        addService,
        updateService,
        deleteService,
        tasks,
        saveDailyTask,
        getDailyTask,
        getTasksForMonth,
        getTasksInDateRange,
        fetchTasksForDateRange,
        fetchTaskForDateAndWorker,
        isLoading,
      }}
    >
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const context = useContext(DataContext)
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider")
  }
  return context
}
