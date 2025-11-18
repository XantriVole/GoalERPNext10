import { useState } from "react";
import { useLocation, useRoute, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Save, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function PointageDetail() {
  const [, params] = useRoute("/hr/pointage/detail/:id");
  const timesheetId = params?.id;
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [dailyHours, setDailyHours] = useState<Record<number, string>>({});

  // Fetch timesheet detail
  const { data: timesheet, isLoading } = useQuery<any>({
    queryKey: [`/api/hr/timesheets/${timesheetId}`],
    enabled: !!timesheetId,
  });

  // Initialize daily hours when data loads
  useState(() => {
    if (timesheet) {
      const hours: Record<number, string> = {};
      for (let day = 1; day <= 31; day++) {
        const dayKey = `day${day}` as keyof typeof timesheet;
        hours[day] = timesheet[dayKey] || '0';
      }
      setDailyHours(hours);
    }
  }, [timesheet]);

  const updateTimesheetMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch(`/api/hr/timesheets/${timesheetId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update timesheet');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/hr/timesheets/${timesheetId}`] });
      toast({
        title: "Succès",
        description: "Pointage mis à jour avec succès",
      });
    },
  });

  const handleDayChange = (day: number, value: string) => {
    setDailyHours(prev => ({ ...prev, [day]: value }));
  };

  const handleSave = () => {
    const data: any = {};
    for (let day = 1; day <= 31; day++) {
      data[`day${day}`] = parseFloat(dailyHours[day] || '0');
    }
    
    // Calculate totals
    const totalHours = Object.values(dailyHours).reduce((sum, h) => sum + parseFloat(h || '0'), 0);
    const totalDays = Object.values(dailyHours).filter(h => parseFloat(h || '0') > 0).length;
    const hourlyRate = parseFloat(timesheet?.worker?.hourlyRate || '0');
    
    data.totalHours = totalHours;
    data.totalDays = totalDays;
    data.totalAmount = totalHours * hourlyRate;

    updateTimesheetMutation.mutate(data);
  };

  if (isLoading) {
    return <div className="container mx-auto py-8">Chargement...</div>;
  }

  if (!timesheet) {
    return <div className="container mx-auto py-8">Pointage introuvable</div>;
  }

  const months = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
  ];

  const daysInMonth = new Date(timesheet.year, timesheet.month, 0).getDate();

  const totalHours = Object.values(dailyHours).reduce((sum, h) => sum + parseFloat(h || '0'), 0);
  const totalDays = Object.values(dailyHours).filter(h => parseFloat(h || '0') > 0).length;
  const hourlyRate = parseFloat(timesheet.worker?.hourlyRate || '0');
  const totalAmount = totalHours * hourlyRate;

  return (
    <div className="container mx-auto py-8" data-testid="pointage-detail">
      <div className="mb-6">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>
        <h1 className="text-3xl font-bold mt-2">
          Détail du Pointage - {timesheet.worker?.firstName} {timesheet.worker?.lastName}
        </h1>
        <p className="text-muted-foreground">
          {months[timesheet.month - 1]} {timesheet.year}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Fonction</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{timesheet.worker?.jobPosition?.name || 'N/A'}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Taux Horaire</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{hourlyRate.toFixed(2)} MAD</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Heures</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{totalHours.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Montant Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{totalAmount.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} MAD</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Heures Quotidiennes
          </CardTitle>
          <CardDescription>
            Saisissez les heures travaillées pour chaque jour du mois
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => (
              <div key={day} className="space-y-1">
                <Label htmlFor={`day-${day}`} className="text-xs">
                  Jour {day}
                </Label>
                <Input
                  id={`day-${day}`}
                  type="number"
                  step="0.5"
                  min="0"
                  max="24"
                  value={dailyHours[day] || '0'}
                  onChange={(e) => handleDayChange(day, e.target.value)}
                  className="text-center"
                />
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-between items-center">
            <div className="text-sm text-muted-foreground">
              Jours travaillés: <span className="font-semibold">{totalDays}</span>
            </div>
            <Button onClick={handleSave} disabled={updateTimesheetMutation.isPending}>
              <Save className="mr-2 h-4 w-4" />
              {updateTimesheetMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
