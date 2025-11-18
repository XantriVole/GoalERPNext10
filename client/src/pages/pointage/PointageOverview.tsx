import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, Eye, Calendar, Users } from "lucide-react";

export default function PointageOverview() {
  const [, navigate] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const month = searchParams.get('month') || '1';
  const year = searchParams.get('year') || new Date().getFullYear().toString();
  const chantierId = searchParams.get('chantier');
  const pointeurId = searchParams.get('pointeur');

  // Fetch timesheet data
  const { data: timesheets = [], isLoading } = useQuery<any[]>({
    queryKey: [`/api/hr/timesheets?month=${month}&year=${year}&chantierId=${chantierId}`],
  });

  const months = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
  ];

  const totalHours = timesheets.reduce((sum, ts) => sum + parseFloat(ts.totalHours || 0), 0);
  const totalAmount = timesheets.reduce((sum, ts) => sum + parseFloat(ts.totalAmount || 0), 0);
  const totalDays = timesheets.reduce((sum, ts) => sum + parseFloat(ts.totalDays || 0), 0);

  return (
    <div className="container mx-auto py-8" data-testid="pointage-overview">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Link href="/hr/pointage/entry">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
            </Link>
          </div>
          <h1 className="text-3xl font-bold">
            Aperçu du Pointage - {months[parseInt(month) - 1]} {year}
          </h1>
        </div>
        <Link href={`/hr/pointage/daily-entry?month=${month}&year=${year}&chantier=${chantierId}&pointeur=${pointeurId}`}>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nouveau Pointage
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Jours</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalDays.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Heures</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalHours.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Montant Total</CardTitle>
            <span className="text-sm text-muted-foreground">MAD</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAmount.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Liste des Employés</CardTitle>
          <CardDescription>
            Employés avec pointage pour {months[parseInt(month) - 1]} {year}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Chargement...</div>
          ) : timesheets.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Aucun pointage trouvé pour cette période
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employé</TableHead>
                  <TableHead>Fonction</TableHead>
                  <TableHead className="text-right">Jours</TableHead>
                  <TableHead className="text-right">Heures</TableHead>
                  <TableHead className="text-right">Taux</TableHead>
                  <TableHead className="text-right">Montant</TableHead>
                  <TableHead className="text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {timesheets.map((timesheet: any) => (
                  <TableRow key={timesheet.id}>
                    <TableCell className="font-medium">
                      {timesheet.worker?.firstName} {timesheet.worker?.lastName}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {timesheet.worker?.jobPosition?.name || 'N/A'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">{parseFloat(timesheet.totalDays || 0).toFixed(2)}</TableCell>
                    <TableCell className="text-right">{parseFloat(timesheet.totalHours || 0).toFixed(2)}</TableCell>
                    <TableCell className="text-right">
                      {parseFloat(timesheet.worker?.hourlyRate || 0).toFixed(2)} MAD
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      {parseFloat(timesheet.totalAmount || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} MAD
                    </TableCell>
                    <TableCell className="text-center">
                      <Link href={`/hr/pointage/detail/${timesheet.id}`}>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4 mr-2" />
                          Détail
                        </Button>
                      </Link>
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
