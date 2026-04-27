"use client"

import { useState } from "react"
import { useData } from "@/lib/data-context"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import { Plus, Pencil, Trash2, Wrench, Star } from "lucide-react"
import type { Service } from "@/lib/types"

export default function ServicesPage() {
  const { services, addService, updateService, deleteService } = useData()
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingService, setEditingService] = useState<Service | null>(null)
  const [deletingService, setDeletingService] = useState<Service | null>(null)
  const [newName, setNewName] = useState("")
  const [newPrice, setNewPrice] = useState("")

  const handleAddService = () => {
    if (newName.trim() && newPrice) {
      addService(newName.trim(), parseFloat(newPrice))
      setNewName("")
      setNewPrice("")
      setIsAddDialogOpen(false)
    }
  }

  const handleUpdateService = () => {
    if (editingService && newName.trim() && newPrice) {
      updateService(editingService.id, newName.trim(), parseFloat(newPrice))
      setNewName("")
      setNewPrice("")
      setEditingService(null)
    }
  }

  const handleDeleteService = () => {
    if (deletingService) {
      deleteService(deletingService.id)
      setDeletingService(null)
    }
  }

  const openEditDialog = (service: Service) => {
    setNewName(service.name)
    setNewPrice(service.defaultPrice.toString())
    setEditingService(service)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Services"
        description="Gérer les types de services avec leurs prix"
      >
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Ajouter
        </Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <Card
            key={service.id}
            className={service.isAutre ? "border-dashed border-primary/50" : ""}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg font-medium">
                  {service.name}
                </CardTitle>
                {service.isAutre && (
                  <Star className="h-4 w-4 text-primary" />
                )}
              </div>
              {!service.isAutre && (
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openEditDialog(service)}
                  >
                    <Pencil className="h-4 w-4" />
                    <span className="sr-only">Modifier</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setDeletingService(service)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                    <span className="sr-only">Supprimer</span>
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Wrench className="h-4 w-4" />
                  <span>Service</span>
                </div>
                <div className="text-lg font-semibold text-foreground">
                  {service.isAutre ? (
                    <span className="text-sm text-muted-foreground">
                      Prix variable
                    </span>
                  ) : (
                    <span>{service.defaultPrice} DH</span>
                  )}
                </div>
              </div>
              {service.isAutre && (
                <p className="mt-2 text-xs text-muted-foreground">
                  Le prix est saisi manuellement lors de la saisie quotidienne
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajouter un service</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nom du service</Label>
              <Input
                id="name"
                placeholder="Ex: Chambre D"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">Prix par défaut (DH)</Label>
              <Input
                id="price"
                type="number"
                placeholder="Ex: 50"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              Annuler
            </Button>
            <Button
              onClick={handleAddService}
              disabled={!newName.trim() || !newPrice}
            >
              Ajouter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={editingService !== null}
        onOpenChange={(open) => !open && setEditingService(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier le service</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Nom du service</Label>
              <Input
                id="edit-name"
                placeholder="Ex: Chambre D"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-price">Prix par défaut (DH)</Label>
              <Input
                id="edit-price"
                type="number"
                placeholder="Ex: 50"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingService(null)}>
              Annuler
            </Button>
            <Button
              onClick={handleUpdateService}
              disabled={!newName.trim() || !newPrice}
            >
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={deletingService !== null}
        onOpenChange={(open) => !open && setDeletingService(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer le service ?</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer{" "}
              <span className="font-medium">{deletingService?.name}</span> ? Cette
              action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteService}>
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
