"use client"

import type { Service, DailyTask } from "@/lib/types"

interface DailyItemProps {
  task: DailyTask
  services: Service[]
}

export function DailyItem({ task, services }: DailyItemProps) {
  // Get entries with quantity > 0
  const serviceEntries = Object.entries(task.entries).filter(
    ([, entry]) => entry.quantity > 0
  )

  if (serviceEntries.length === 0) {
    return (
      <p className="py-2 text-sm text-muted-foreground">Aucun service ce jour</p>
    )
  }

  return (
    <div className="rounded-md bg-muted/50 p-3">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-muted-foreground">
            <th className="pb-2 font-medium">Service</th>
            <th className="pb-2 text-right font-medium">Qté</th>
            <th className="pb-2 text-right font-medium">Prix</th>
            <th className="pb-2 text-right font-medium">Total</th>
          </tr>
        </thead>
        <tbody>
          {serviceEntries.map(([serviceId, entry]) => {
            const service = services.find((s) => s.id === serviceId)
            if (!service) return null

            const price = service.isAutre && entry.customPrice !== undefined
              ? entry.customPrice
              : service.defaultPrice
            const total = entry.quantity * price

            return (
              <tr key={serviceId} className="border-b border-border/50 last:border-0">
                <td className="py-2 font-medium">{service.name}</td>
                <td className="py-2 text-right">{entry.quantity}</td>
                <td className="py-2 text-right">{price} DH</td>
                <td className="py-2 text-right font-semibold">{total} DH</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
