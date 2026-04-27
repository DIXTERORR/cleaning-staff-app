import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const supabase = await createClient()
  const { searchParams } = new URL(request.url)
  
  const startDate = searchParams.get("startDate")
  const endDate = searchParams.get("endDate")
  const date = searchParams.get("date")
  const workerId = searchParams.get("workerId")

  let query = supabase
    .from("daily_tasks")
    .select(`
      id,
      date,
      worker_id,
      task_entries (
        id,
        service_id,
        quantity,
        custom_price
      )
    `)

  // Filter by specific date and worker (for daily entry page)
  if (date && workerId) {
    query = query.eq("date", date).eq("worker_id", workerId)
  } 
  // Filter by date range (for summary page)
  else if (startDate && endDate) {
    query = query.gte("date", startDate).lte("date", endDate)
  }

  const { data, error } = await query.order("date", { ascending: true })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Map to frontend format
  const mappedData = data.map((task) => ({
    id: task.id,
    date: task.date,
    workerId: task.worker_id,
    entries: task.task_entries.reduce((acc: Record<string, { quantity: number; customPrice?: number }>, entry: { service_id: string; quantity: number; custom_price: number | null }) => {
      acc[entry.service_id] = {
        quantity: entry.quantity,
        customPrice: entry.custom_price ? Number(entry.custom_price) : undefined,
      }
      return acc
    }, {}),
  }))

  return NextResponse.json(mappedData)
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const body = await request.json()

  // Check if a task already exists for this date/worker
  const { data: existing } = await supabase
    .from("daily_tasks")
    .select("id")
    .eq("date", body.date)
    .eq("worker_id", body.workerId)
    .single()

  let taskId: string

  if (existing) {
    // Update existing task - delete old entries
    taskId = existing.id
    await supabase
      .from("task_entries")
      .delete()
      .eq("daily_task_id", taskId)
    
    await supabase
      .from("daily_tasks")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", taskId)
  } else {
    // Create new task
    const { data: newTask, error: taskError } = await supabase
      .from("daily_tasks")
      .insert({
        date: body.date,
        worker_id: body.workerId,
      })
      .select()
      .single()

    if (taskError) {
      return NextResponse.json({ error: taskError.message }, { status: 500 })
    }
    taskId = newTask.id
  }

  // Insert new entries
  const entries = Object.entries(body.entries).map(([serviceId, entry]) => ({
    daily_task_id: taskId,
    service_id: serviceId,
    quantity: (entry as { quantity: number; customPrice?: number }).quantity,
    custom_price: (entry as { quantity: number; customPrice?: number }).customPrice || null,
  }))

  if (entries.length > 0) {
    const { error: entriesError } = await supabase
      .from("task_entries")
      .insert(entries)

    if (entriesError) {
      return NextResponse.json({ error: entriesError.message }, { status: 500 })
    }
  }

  return NextResponse.json({ 
    id: taskId,
    date: body.date,
    workerId: body.workerId,
    entries: body.entries,
  })
}
