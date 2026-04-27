"use client"

import { format, parseISO } from "date-fns"
import { fr } from "date-fns/locale"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { DailyItem } from "./daily-item"
import type { Service, DailyTask } from "@/lib/types"

interface DailyTotal {
  date: string
  total: number
  tasks: DailyTask
}

interface DailyListProps {
  dailyTotals: DailyTotal[]
  services: Service[]
}

export function DailyList({ dailyTotals, services }: DailyListProps) {
  if (dailyTotals.length === 0) {
    return (
      <p className="py-4 text-center text-sm text-muted-foreground">
        Aucune tâche pour cette période
      </p>
    )
  }

  return (
    <Accordion type="multiple" className="w-full">
      {dailyTotals.map((daily) => {
        const formattedDate = format(parseISO(daily.date), "EEEE d MMMM yyyy", {
          locale: fr,
        })
        
        return (
          <AccordionItem key={daily.date} value={daily.date}>
            <AccordionTrigger className="hover:no-underline">
              <div className="flex w-full items-center justify-between pr-4">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm text-muted-foreground">
                    {daily.date}
                  </span>
                  <span className="capitalize">{formattedDate}</span>
                </div>
                <span className="font-semibold text-primary">{daily.total} DH</span>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <DailyItem task={daily.tasks} services={services} />
            </AccordionContent>
          </AccordionItem>
        )
      })}
    </Accordion>
  )
}
