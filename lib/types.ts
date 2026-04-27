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
}

export interface TaskEntry {
  serviceId: string
  quantity: number
  customPrice?: number // Only used for "Autre" service
}

export interface DailyTask {
  date: string // Format: YYYY-MM-DD
  workerId: string
  services: TaskEntry[]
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
