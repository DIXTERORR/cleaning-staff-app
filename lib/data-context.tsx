"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import type { Worker, Service, DailyTask } from "./types"

// Default services based on the requirements
const defaultServices: Service[] = [
  { id: "1", name: "Chambre D", defaultPrice: 50 },
  { id: "2", name: "Chambre M", defaultPrice: 45 },
  { id: "3", name: "Chambre C", defaultPrice: 40 },
  { id: "4", name: "Reception", defaultPrice: 60 },
  { id: "5", name: "Couloir", defaultPrice: 30 },
  { id: "autre", name: "Autre", defaultPrice: 0, isAutre: true },
]

interface DataContextType {
  // Workers
  workers: Worker[]
  addWorker: (name: string) => void
  updateWorker: (id: string, name: string) => void
  deleteWorker: (id: string) => void

  // Services
  services: Service[]
  addService: (name: string, defaultPrice: number) => void
  updateService: (id: string, name: string, defaultPrice: number) => void
  deleteService: (id: string) => void

  // Daily Tasks
  tasks: DailyTask[]
  saveDailyTask: (task: DailyTask) => void
  getDailyTask: (date: string, workerId: string) => DailyTask | undefined
  getTasksForMonth: (year: number, month: number) => DailyTask[]
  getTasksInDateRange: (startDate: string, endDate: string) => DailyTask[]
}

const DataContext = createContext<DataContextType | undefined>(undefined)

// LocalStorage keys
const WORKERS_KEY = "cleaning-app-workers"
const SERVICES_KEY = "cleaning-app-services"
const TASKS_KEY = "cleaning-app-tasks"

export function DataProvider({ children }: { children: ReactNode }) {
  const [workers, setWorkers] = useState<Worker[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [tasks, setTasks] = useState<DailyTask[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  // Load data from localStorage on mount
  useEffect(() => {
    const savedWorkers = localStorage.getItem(WORKERS_KEY)
    const savedServices = localStorage.getItem(SERVICES_KEY)
    const savedTasks = localStorage.getItem(TASKS_KEY)

    setWorkers(savedWorkers ? JSON.parse(savedWorkers) : [])
    setServices(savedServices ? JSON.parse(savedServices) : defaultServices)
    setTasks(savedTasks ? JSON.parse(savedTasks) : [])
    setIsLoaded(true)
  }, [])

  // Save workers to localStorage
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(WORKERS_KEY, JSON.stringify(workers))
    }
  }, [workers, isLoaded])

  // Save services to localStorage
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(SERVICES_KEY, JSON.stringify(services))
    }
  }, [services, isLoaded])

  // Save tasks to localStorage
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(TASKS_KEY, JSON.stringify(tasks))
    }
  }, [tasks, isLoaded])

  // Workers CRUD
  const addWorker = (name: string) => {
    const newWorker: Worker = {
      id: crypto.randomUUID(),
      name,
    }
    setWorkers((prev) => [...prev, newWorker])
  }

  const updateWorker = (id: string, name: string) => {
    setWorkers((prev) =>
      prev.map((w) => (w.id === id ? { ...w, name } : w))
    )
  }

  const deleteWorker = (id: string) => {
    setWorkers((prev) => prev.filter((w) => w.id !== id))
  }

  // Services CRUD
  const addService = (name: string, defaultPrice: number) => {
    const newService: Service = {
      id: crypto.randomUUID(),
      name,
      defaultPrice,
    }
    // Insert before "Autre" service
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

  const updateService = (id: string, name: string, defaultPrice: number) => {
    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, name, defaultPrice } : s))
    )
  }

  const deleteService = (id: string) => {
    // Prevent deleting "Autre" service
    const service = services.find((s) => s.id === id)
    if (service?.isAutre) return
    setServices((prev) => prev.filter((s) => s.id !== id))
  }

  // Tasks operations
  const saveDailyTask = (task: DailyTask) => {
    setTasks((prev) => {
      const existingIndex = prev.findIndex(
        (t) => t.date === task.date && t.workerId === task.workerId
      )
      if (existingIndex !== -1) {
        const updated = [...prev]
        updated[existingIndex] = task
        return updated
      }
      return [...prev, task]
    })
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

  if (!isLoaded) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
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
