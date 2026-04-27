"use client"

import { useState } from "react"
import { useData } from "@/lib/data-context"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Plus, Pencil, Trash2, User } from "lucide-react"
import type { Worker } from "@/lib/types"

export default function WorkersPage() {
  const { workers, addWorker, updateWorker, deleteWorker } = useData()
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingWorker, setEditingWorker] = useState<Worker | null>(null)
  const [deletingWorker, setDeletingWorker] = useState<Worker | null>(null)
  const [newName, setNewName] = useState("")

  const handleAddWorker = () => {
    if (newName.trim()) {
      addWorker(newName.trim())
      setNewName("")
      setIsAddDialogOpen(false)
    }
  }

  const handleUpdateWorker = () => {
    if (editingWorker && newName.trim()) {
      updateWorker(editingWorker.id, newName.trim())
      setNewName("")
      setEditingWorker(null)
    }
  }

  const handleDeleteWorker = () => {
    if (deletingWorker) {
      deleteWorker(deletingWorker.id)
      setDeletingWorker(null)
    }
  }

  const openEditDialog = (worker: Worker) => {
    setNewName(worker.name)
    setEditingWorker(worker)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Travailleurs"
        description="Gérer les femmes de ménage"
      >
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Ajouter
        </Button>
      </PageHeader>

      {workers.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <User className="h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium text-foreground">
              Aucun travailleur
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Commencez par ajouter des travailleurs
            </p>
            <Button className="mt-4" onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Ajouter un travailleur
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workers.map((worker) => (
            <Card key={worker.id}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-lg font-medium">
                  {worker.name}
                </CardTitle>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openEditDialog(worker)}
                  >
                    <Pencil className="h-4 w-4" />
                    <span className="sr-only">Modifier</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setDeletingWorker(worker)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                    <span className="sr-only">Supprimer</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <User className="h-4 w-4" />
                  <span>Travailleur</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajouter un travailleur</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input
              placeholder="Nom du travailleur"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddWorker()}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleAddWorker} disabled={!newName.trim()}>
              Ajouter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={editingWorker !== null}
        onOpenChange={(open) => !open && setEditingWorker(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier le travailleur</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input
              placeholder="Nom du travailleur"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleUpdateWorker()}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingWorker(null)}>
              Annuler
            </Button>
            <Button onClick={handleUpdateWorker} disabled={!newName.trim()}>
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={deletingWorker !== null}
        onOpenChange={(open) => !open && setDeletingWorker(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer le travailleur ?</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer{" "}
              <span className="font-medium">{deletingWorker?.name}</span> ? Cette
              action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteWorker}>
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
