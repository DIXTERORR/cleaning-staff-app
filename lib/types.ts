// Type definitions for the cleaning staff management app

export interface Worker {
  id: string
  name: string
}

export interface Service {
  id: string
  name: string
  defaultPrice: number
  isAutre?: boolean // Special flag for "Autre" service with custom pricing
  sortOrder?: number
}

// Entry for a single service within a daily task
export interface TaskEntry {
  quantity: number
  customPrice?: number // Only used for "Autre" service
}

// Daily task with entries keyed by service ID
export interface DailyTask {
  id: string
  date: string // Format: YYYY-MM-DD
  workerId: string
  entries: Record<string, TaskEntry>
}

export interface WorkerSummary {
  workerId: string
  workerName: string
  services: {
    serviceId: string
    serviceName: string
    totalQuantity: number
    pricePerUnit: number
    total: number
  }[]
  grandTotal: number
}
