import type { Worker, Service, DailyTask, WorkerSummary } from "./types"

/**
 * Calculate the total for a single task entry
 */
export function calculateTaskTotal(
  serviceId: string,
  quantity: number,
  services: Service[],
  customPrice?: number
): number {
  const service = services.find((s) => s.id === serviceId)
  if (!service) return 0

  // For "Autre" service, use custom price
  if (service.isAutre && customPrice !== undefined) {
    return quantity * customPrice
  }

  return quantity * service.defaultPrice
}

/**
 * Calculate daily total for a worker using new entries format
 */
export function calculateDailyTotal(
  task: DailyTask,
  services: Service[]
): number {
  let total = 0
  for (const [serviceId, entry] of Object.entries(task.entries)) {
    total += calculateTaskTotal(serviceId, entry.quantity, services, entry.customPrice)
  }
  return total
}

/**
 * Calculate monthly summary for a specific worker
 */
export function calculateWorkerMonthlySummary(
  worker: Worker,
  monthTasks: DailyTask[],
  services: Service[]
): WorkerSummary {
  const workerTasks = monthTasks.filter((t) => t.workerId === worker.id)

  // Aggregate services data
  const serviceAggregates = new Map<
    string,
    { quantity: number; totalAmount: number; customPriceSum: number; customPriceCount: number }
  >()

  // Initialize all services
  services.forEach((service) => {
    serviceAggregates.set(service.id, {
      quantity: 0,
      totalAmount: 0,
      customPriceSum: 0,
      customPriceCount: 0,
    })
  })

  // Aggregate task data using new entries format
  workerTasks.forEach((task) => {
    for (const [serviceId, entry] of Object.entries(task.entries)) {
      const existing = serviceAggregates.get(serviceId)
      if (existing) {
        const service = services.find((s) => s.id === serviceId)
        const price = service?.isAutre && entry.customPrice !== undefined
          ? entry.customPrice
          : service?.defaultPrice || 0
        
        existing.quantity += entry.quantity
        existing.totalAmount += entry.quantity * price

        // Track custom prices for Autre to calculate average
        if (service?.isAutre && entry.customPrice !== undefined && entry.quantity > 0) {
          existing.customPriceSum += entry.customPrice
          existing.customPriceCount += 1
        }
      }
    }
  })

  // Build summary
  const serviceSummaries = services.map((service) => {
    const aggregate = serviceAggregates.get(service.id) || {
      quantity: 0,
      totalAmount: 0,
      customPriceSum: 0,
      customPriceCount: 0,
    }

    // For Autre, calculate average price if there were entries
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

  const grandTotal = serviceSummaries.reduce((sum, s) => sum + s.total, 0)

  return {
    workerId: worker.id,
    workerName: worker.name,
    services: serviceSummaries,
    grandTotal,
  }
}

/**
 * Calculate monthly summaries for all workers
 */
export function calculateAllWorkersSummaries(
  workers: Worker[],
  monthTasks: DailyTask[],
  services: Service[]
): WorkerSummary[] {
  return workers.map((worker) =>
    calculateWorkerMonthlySummary(worker, monthTasks, services)
  )
}
