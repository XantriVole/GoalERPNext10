import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Save, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function DailyEntry() {
  const [, navigate] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const month = parseInt(searchParams.get('month') || '1');
  const year = parseInt(searchParams.get('year') || new Date().getFullYear().toString());
  const chantierId = searchParams.get('chantier');
  const pointeurId = searchParams.get('pointeur');

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [dailyData, setDailyData] = useState<Record<number, Record<number, string>>>({});

  // Fetch workers for this chantier
  const { data: workers = [], isLoading } = useQuery<any[]>({
    queryKey: ['/api/hr/workers'],
  });

  const daysInMonth = new Date(year, month, 0).getDate();

  const saveTimesheetsMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/hr/timesheets/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to save timesheets');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hr/timesheets'] });
      toast({
        title: "Succès",
        description: "Pointages enregistrés avec succès",
      });
      navigate(`/hr/pointage/overview?month=${month}&year=${year}&chantier=${chantierId}&pointeur=${pointeurId}`);
    },
  });

  const handleHoursChange = (workerId: number, day: number, value: string) => {
    setDailyData(prev => ({
      ...prev,
      [workerId]: {
        ...prev[workerId],
        [day]: value
      }
    }));
  };

  const handleSave = () => {
    const timesheets = Object.entries(dailyData).map(([workerId, days]) => {
      const dayData: any = { workerId: parseInt(workerId), month, year, chantierId: parseInt(chantierId!), pointeurId: parseInt(pointeurId!) };
      let totalHours = 0;
      let totalDays = 0;
      
      for (let day = 1; day <= daysInMonth; day++) {
        const hours = parseFloat(days[day] || '0');
        dayData[`day${day}`] = hours;
        totalHours += hours;
        if (hours > 0) totalDays++;
      }
      
      // Find worker hourly rate
      const worker = workers.find(w => w.id === parseInt(workerId));
      const hourlyRate = parseFloat(worker?.hourlyRate || '0');
      
      dayData.totalHours = totalHours;
      dayData.totalDays = totalDays;
      dayData.totalAmount = totalHours * hourlyRate;
      
      return dayData;
    }).filter(ts => ts.totalHours > 0);

    saveTimesheetsMutation.mutate({ timesheets });
  };

  const months = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
  ];

  return (
    <div className="container mx-auto py-8" data-testid="daily-entry">
      <div className="mb-6">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>
        <h1 className="text-3xl font-bold mt-2">
          Saisie du Pointage Quotidien
        </h1>
        <p className="text-muted-foreground">
          {months[month - 1]} {year}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Heures Quotidiennes</CardTitle>
          <CardDescription>
            Saisissez les heures travaillées pour chaque employé et jour du mois
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Chargement...</div>
          ) : workers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Aucun employé trouvé
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="sticky left-0 bg-background z-10">Employé</TableHead>
                      <TableHead className="sticky left-0 bg-background z-10 pl-40">Fonction</TableHead>
                      {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => (
                        <TableHead key={day} className="text-center min-w-[60px]">
                          {day}
                        </TableHead>
                      ))}
                      <TableHead className="text-center font-semibold">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {workers.map((worker: any) => {
                      const workerTotal = Object.values(dailyData[worker.id] || {})
                        .reduce((sum, h) => sum + parseFloat(h as string || '0'), 0);
                      
                      return (
                        <TableRow key={worker.id}>
                          <TableCell className="sticky left-0 bg-background font-medium">
                            {worker.firstName} {worker.lastName}
                          </TableCell>
                          <TableCell className="sticky left-0 bg-background pl-40 text-sm text-muted-foreground">
                            {worker.jobPosition?.name || 'N/A'}
                          </TableCell>
                          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => (
                            <TableCell key={day}>
                              <Input
                                type="number"
                                step="0.5"
                                min="0"
                                max="24"
                                className="w-14 text-center p-1"
                                value={dailyData[worker.id]?.[day] || ''}
                                onChange={(e) => handleHoursChange(worker.id, day, e.target.value)}
                                placeholder="0"
                              />
                            </TableCell>
                          ))}
                          <TableCell className="text-center font-semibold">
                            {workerTotal.toFixed(1)}h
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              <div className="mt-6 flex justify-between">
                <Button variant="outline" onClick={() => navigate(-1)}>
                  Annuler
                </Button>
                <Button onClick={handleSave} disabled={saveTimesheetsMutation.isPending}>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  {saveTimesheetsMutation.isPending ? 'Enregistrement...' : 'Valider et Enregistrer'}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
