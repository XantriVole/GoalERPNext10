import { useState, useEffect } from "react";
import { useLocation, useRoute, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function WorkerForm() {
  const [, params] = useRoute("/hr/pointage/workers/edit/:id");
  const workerId = params?.id;
  const isEdit = !!workerId;
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    address: '',
    jobPositionId: '',
    nationalId: '',
    cnssNumber: '',
    hireDate: '',
    dailyRate: '',
    hourlyRate: '',
    emergencyContact: '',
    emergencyPhone: '',
    notes: '',
    isActive: true,
  });

  // Fetch worker if editing
  const { data: worker } = useQuery<any>({
    queryKey: [`/api/hr/workers/${workerId}`],
    enabled: isEdit,
  });

  // Fetch job positions
  const { data: jobPositions = [] } = useQuery<any[]>({
    queryKey: ['/api/hr/job-positions'],
  });

  // Update form when worker data loads
  useEffect(() => {
    if (worker) {
      setFormData({
        firstName: worker.firstName || '',
        lastName: worker.lastName || '',
        phone: worker.phone || '',
        email: worker.email || '',
        address: worker.address || '',
        jobPositionId: worker.jobPositionId?.toString() || '',
        nationalId: worker.nationalId || '',
        cnssNumber: worker.cnssNumber || '',
        hireDate: worker.hireDate ? new Date(worker.hireDate).toISOString().split('T')[0] : '',
        dailyRate: worker.dailyRate || '',
        hourlyRate: worker.hourlyRate || '',
        emergencyContact: worker.emergencyContact || '',
        emergencyPhone: worker.emergencyPhone || '',
        notes: worker.notes || '',
        isActive: worker.isActive !== false,
      });
    }
  }, [worker]);

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      const url = isEdit ? `/api/hr/workers/${workerId}` : '/api/hr/workers';
      const method = isEdit ? 'PUT' : 'POST';
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to save worker');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hr/workers'] });
      toast({
        title: "Succès",
        description: isEdit ? "Travailleur modifié avec succès" : "Travailleur ajouté avec succès",
      });
      navigate('/hr/pointage/workers');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const data: any = {
      ...formData,
      jobPositionId: formData.jobPositionId ? parseInt(formData.jobPositionId) : null,
      dailyRate: formData.dailyRate ? parseFloat(formData.dailyRate) : null,
      hourlyRate: formData.hourlyRate ? parseFloat(formData.hourlyRate) : null,
      hireDate: formData.hireDate || null,
    };
    
    saveMutation.mutate(data);
  };

  return (
    <div className="container mx-auto py-8" data-testid="worker-form">
      <div className="mb-6">
        <Link href="/hr/pointage/workers">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour à la liste
          </Button>
        </Link>
        <h1 className="text-3xl font-bold mt-2">
          {isEdit ? 'Modifier' : 'Ajouter'} un Travailleur
        </h1>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Informations du Travailleur</CardTitle>
            <CardDescription>
              Remplissez tous les champs obligatoires (*)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">Prénom *</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Nom *</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nationalId">CIN</Label>
                <Input
                  id="nationalId"
                  value={formData.nationalId}
                  onChange={(e) => setFormData({ ...formData, nationalId: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cnssNumber">Numéro CNSS</Label>
                <Input
                  id="cnssNumber"
                  value={formData.cnssNumber}
                  onChange={(e) => setFormData({ ...formData, cnssNumber: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Téléphone</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Adresse</Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                rows={2}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="jobPositionId">Fonction *</Label>
                <Select 
                  value={formData.jobPositionId} 
                  onValueChange={(value) => setFormData({ ...formData, jobPositionId: value })}
                >
                  <SelectTrigger id="jobPositionId">
                    <SelectValue placeholder="Sélectionnez une fonction" />
                  </SelectTrigger>
                  <SelectContent>
                    {jobPositions.map((position: any) => (
                      <SelectItem key={position.id} value={position.id.toString()}>
                        {position.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="hireDate">Date d'Embauche</Label>
                <Input
                  id="hireDate"
                  type="date"
                  value={formData.hireDate}
                  onChange={(e) => setFormData({ ...formData, hireDate: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dailyRate">Taux Journalier (MAD)</Label>
                <Input
                  id="dailyRate"
                  type="number"
                  step="0.01"
                  value={formData.dailyRate}
                  onChange={(e) => setFormData({ ...formData, dailyRate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hourlyRate">Taux Horaire (MAD)</Label>
                <Input
                  id="hourlyRate"
                  type="number"
                  step="0.01"
                  value={formData.hourlyRate}
                  onChange={(e) => setFormData({ ...formData, hourlyRate: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="emergencyContact">Contact d'Urgence</Label>
                <Input
                  id="emergencyContact"
                  value={formData.emergencyContact}
                  onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emergencyPhone">Téléphone d'Urgence</Label>
                <Input
                  id="emergencyPhone"
                  type="tel"
                  value={formData.emergencyPhone}
                  onChange={(e) => setFormData({ ...formData, emergencyPhone: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 flex justify-end gap-4">
          <Link href="/hr/pointage/workers">
            <Button type="button" variant="outline">
              Annuler
            </Button>
          </Link>
          <Button type="submit" disabled={saveMutation.isPending}>
            <Save className="mr-2 h-4 w-4" />
            {saveMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </div>
      </form>
    </div>
  );
}
