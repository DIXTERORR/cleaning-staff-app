import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .order("sort_order", { ascending: true })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Map database fields to frontend format
  const mappedData = data.map((service) => ({
    id: service.id,
    name: service.name,
    defaultPrice: Number(service.default_price),
    isAutre: service.is_autre,
    sortOrder: service.sort_order,
  }))

  return NextResponse.json(mappedData)
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const body = await request.json()

  // Get max sort order
  const { data: existing } = await supabase
    .from("services")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)

  const nextSortOrder = existing && existing.length > 0 ? existing[0].sort_order + 1 : 0

  const { data, error } = await supabase
    .from("services")
    .insert({
      name: body.name,
      default_price: body.defaultPrice,
      is_autre: body.isAutre || false,
      sort_order: nextSortOrder,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({
    id: data.id,
    name: data.name,
    defaultPrice: Number(data.default_price),
    isAutre: data.is_autre,
    sortOrder: data.sort_order,
  })
}

export async function PUT(request: Request) {
  const supabase = await createClient()
  const body = await request.json()

  const { data, error } = await supabase
    .from("services")
    .update({
      name: body.name,
      default_price: body.defaultPrice,
      is_autre: body.isAutre,
    })
    .eq("id", body.id)
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({
    id: data.id,
    name: data.name,
    defaultPrice: Number(data.default_price),
    isAutre: data.is_autre,
    sortOrder: data.sort_order,
  })
}

export async function DELETE(request: Request) {
  const supabase = await createClient()
  const { searchParams } = new URL(request.url)
  const id = searchParams.get("id")

  if (!id) {
    return NextResponse.json({ error: "ID is required" }, { status: 400 })
  }

  const { error } = await supabase
    .from("services")
    .delete()
    .eq("id", id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
