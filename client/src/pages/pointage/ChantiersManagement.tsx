import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, Edit, Trash2, Building2 } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";

export default function ChantiersManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingChantier, setEditingChantier] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    location: '',
    description: '',
    isActive: true,
  });

  // Fetch chantiers
  const { data: chantiers = [], isLoading } = useQuery<any[]>({
    queryKey: ['/api/hr/chantiers'],
  });

  // Create/Update mutation
  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      const url = editingChantier ? `/api/hr/chantiers/${editingChantier.id}` : '/api/hr/chantiers';
      const method = editingChantier ? 'PUT' : 'POST';
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to save chantier');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hr/chantiers'] });
      setIsDialogOpen(false);
      setEditingChantier(null);
      resetForm();
      toast({
        title: "Succès",
        description: editingChantier ? "Chantier modifié avec succès" : "Chantier créé avec succès",
      });
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/hr/chantiers/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete chantier');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hr/chantiers'] });
      toast({
        title: "Succès",
        description: "Chantier supprimé avec succès",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      location: '',
      description: '',
      isActive: true,
    });
  };

  const handleEdit = (chantier: any) => {
    setEditingChantier(chantier);
    setFormData({
      name: chantier.name,
      code: chantier.code || '',
      location: chantier.location || '',
      description: chantier.description || '',
      isActive: chantier.isActive,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate(formData);
  };

  return (
    <div className="container mx-auto py-8" data-testid="chantiers-management">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Link href="/hr/pointage/entry">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
          </Link>
          <h1 className="text-3xl font-bold mt-2">Gestion des Chantiers</h1>
          <p className="text-muted-foreground">
            Gérez les informations des chantiers
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            setEditingChantier(null);
            resetForm();
          }
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nouveau Chantier
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>
                  {editingChantier ? 'Modifier' : 'Ajouter'} un Chantier
                </DialogTitle>
                <DialogDescription>
                  Remplissez les informations du chantier
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nom *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="code">Code</Label>
                  <Input
                    id="code"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Emplacement</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Liste des Chantiers
          </CardTitle>
          <CardDescription>
            Tous les chantiers enregistrés dans le système
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Chargement...</div>
          ) : chantiers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Aucun chantier enregistré
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Emplacement</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {chantiers.map((chantier: any) => (
                  <TableRow key={chantier.id}>
                    <TableCell className="font-medium">{chantier.name}</TableCell>
                    <TableCell>{chantier.code || '-'}</TableCell>
                    <TableCell>{chantier.location || '-'}</TableCell>
                    <TableCell className="max-w-xs truncate">{chantier.description || '-'}</TableCell>
                    <TableCell>
                      <Badge variant={chantier.isActive ? "default" : "secondary"}>
                        {chantier.isActive ? 'Actif' : 'Inactif'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex justify-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(chantier)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => deleteMutation.mutate(chantier.id)}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
