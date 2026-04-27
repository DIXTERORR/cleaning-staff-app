"use client"

import { useMemo } from "react"
import { useData } from "@/lib/data-context"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { calculateAllWorkersSummaries } from "@/lib/calculations"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { Users, Wrench, CalendarDays, TrendingUp, ArrowRight } from "lucide-react"
import Link from "next/link"

export default function DashboardPage() {
  const { workers, services, getTasksForMonth, tasks } = useData()

  // Current month stats
  const now = new Date()
  const currentMonthTasks = useMemo(
    () => getTasksForMonth(now.getFullYear(), now.getMonth()),
    [getTasksForMonth]
  )

  const currentMonthSummaries = useMemo(
    () => calculateAllWorkersSummaries(workers, currentMonthTasks, services),
    [workers, currentMonthTasks, services]
  )

  const currentMonthTotal = useMemo(
    () => currentMonthSummaries.reduce((sum, s) => sum + s.grandTotal, 0),
    [currentMonthSummaries]
  )

  // Count unique days with entries this month
  const daysWithEntries = useMemo(() => {
    const uniqueDates = new Set(currentMonthTasks.map((t) => t.date))
    return uniqueDates.size
  }, [currentMonthTasks])

  // Top worker this month
  const topWorker = useMemo(() => {
    if (currentMonthSummaries.length === 0) return null
    return currentMonthSummaries.reduce((top, current) =>
      current.grandTotal > top.grandTotal ? current : top
    )
  }, [currentMonthSummaries])

  const stats = [
    {
      title: "Travailleurs",
      value: workers.length,
      icon: Users,
      href: "/workers",
      description: "Travailleurs enregistrés",
    },
    {
      title: "Services",
      value: services.length,
      icon: Wrench,
      href: "/services",
      description: "Types de services",
    },
    {
      title: "Jours saisis",
      value: daysWithEntries,
      icon: CalendarDays,
      href: "/daily",
      description: `Ce mois (${format(now, "MMMM", { locale: fr })})`,
    },
    {
      title: "Total du mois",
      value: `${currentMonthTotal} DH`,
      icon: TrendingUp,
      href: "/summary",
      description: format(now, "MMMM yyyy", { locale: fr }),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tableau de bord"
        description={`Aperçu de ${format(now, "MMMM yyyy", { locale: fr })}`}
      />

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.title} href={stat.href}>
            <Card className="transition-colors hover:bg-muted/50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Actions rapides</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Link href="/daily">
              <Button variant="outline" className="w-full justify-between">
                Saisir les tâches du jour
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/summary">
              <Button variant="outline" className="w-full justify-between">
                Voir le résumé mensuel
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/workers">
              <Button variant="outline" className="w-full justify-between">
                Gérer les travailleurs
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Top Worker Card */}
        <Card>
          <CardHeader>
            <CardTitle>Meilleur travailleur ce mois</CardTitle>
          </CardHeader>
          <CardContent>
            {topWorker && topWorker.grandTotal > 0 ? (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {topWorker.workerName}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {topWorker.services.filter((s) => s.totalQuantity > 0).length}{" "}
                    services effectués
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-foreground">
                    {topWorker.grandTotal} DH
                  </p>
                  <p className="text-sm text-muted-foreground">Total gagné</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <Users className="h-8 w-8 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">
                  Aucune donnée pour ce mois
                </p>
                <Link href="/daily">
                  <Button variant="link" size="sm" className="mt-2">
                    Commencer la saisie
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Workers Summary */}
      {currentMonthSummaries.filter((s) => s.grandTotal > 0).length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Résumé des travailleurs</CardTitle>
            <Link href="/summary">
              <Button variant="ghost" size="sm">
                Voir tout
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {currentMonthSummaries
                .filter((s) => s.grandTotal > 0)
                .sort((a, b) => b.grandTotal - a.grandTotal)
                .slice(0, 5)
                .map((summary) => (
                  <div
                    key={summary.workerId}
                    className="flex items-center justify-between border-b border-border pb-4 last:border-0 last:pb-0"
                  >
                    <div>
                      <p className="font-medium text-foreground">{summary.workerName}</p>
                      <p className="text-sm text-muted-foreground">
                        {summary.services.filter((s) => s.totalQuantity > 0).length}{" "}
                        services
                      </p>
                    </div>
                    <p className="text-lg font-semibold text-foreground">
                      {summary.grandTotal} DH
                    </p>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
