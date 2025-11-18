import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Download, FileSpreadsheet, Calendar, Filter } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import * as XLSX from 'xlsx';

export default function MonthlyReport() {
  const { toast } = useToast();
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState((currentDate.getMonth() + 1).toString());
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear().toString());
  const [selectedChantier, setSelectedChantier] = useState<string>("all");

  // Fetch timesheets
  const { data: timesheets = [], isLoading } = useQuery<any[]>({
    queryKey: [`/api/hr/timesheets?month=${selectedMonth}&year=${selectedYear}${selectedChantier !== 'all' ? `&chantierId=${selectedChantier}` : ''}`],
  });

  // Fetch chantiers
  const { data: chantiers = [] } = useQuery<any[]>({
    queryKey: ['/api/hr/chantiers'],
  });

  const months = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
  ];

  const years = Array.from({ length: 5 }, (_, i) => currentDate.getFullYear() - 2 + i);

  const totals = {
    days: timesheets.reduce((sum, ts) => sum + parseFloat(ts.totalDays || 0), 0),
    hours: timesheets.reduce((sum, ts) => sum + parseFloat(ts.totalHours || 0), 0),
    amount: timesheets.reduce((sum, ts) => sum + parseFloat(ts.totalAmount || 0), 0),
  };

  const exportToExcel = () => {
    const data = timesheets.map(ts => ({
      'Nom': `${ts.worker?.firstName} ${ts.worker?.lastName}`,
      'CIN': ts.worker?.nationalId || '-',
      'Fonction': ts.worker?.jobPosition?.name || '-',
      'Jours Travaillés': parseFloat(ts.totalDays || 0).toFixed(2),
      'Heures Travaillées': parseFloat(ts.totalHours || 0).toFixed(2),
      'Taux Horaire (MAD)': parseFloat(ts.worker?.hourlyRate || 0).toFixed(2),
      'Montant Total (MAD)': parseFloat(ts.totalAmount || 0).toFixed(2),
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Rapport");

    // Auto-size columns
    const maxWidth = data.reduce((w, r) => Math.max(w, JSON.stringify(r).length), 10);
    worksheet['!cols'] = [{ wch: maxWidth }];

    XLSX.writeFile(workbook, `rapport_pointage_${months[parseInt(selectedMonth) - 1]}_${selectedYear}.xlsx`);

    toast({
      title: "Export réussi",
      description: "Le rapport a été téléchargé avec succès",
    });
  };

  return (
    <div className="container mx-auto py-8" data-testid="monthly-report">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Rapport Mensuel de Pointage</h1>
        <p className="text-muted-foreground">
          Consultez et exportez les rapports de pointage
        </p>
      </div>

      <div className="grid gap-6 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtres
            </CardTitle>
            <CardDescription>Sélectionnez la période et le chantier</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="month">Mois</Label>
                <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                  <SelectTrigger id="month">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {months.map((month, index) => (
                      <SelectItem key={index + 1} value={(index + 1).toString()}>
                        {month}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="year">Année</Label>
                <Select value={selectedYear} onValueChange={setSelectedYear}>
                  <SelectTrigger id="year">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((year) => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="chantier">Chantier</Label>
                <Select value={selectedChantier} onValueChange={setSelectedChantier}>
                  <SelectTrigger id="chantier">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les chantiers</SelectItem>
                    {chantiers.map((chantier: any) => (
                      <SelectItem key={chantier.id} value={chantier.id.toString()}>
                        {chantier.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button onClick={exportToExcel} className="w-full" disabled={timesheets.length === 0}>
                  <Download className="mr-2 h-4 w-4" />
                  Exporter Excel
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Jours</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totals.days.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">
                {timesheets.length} travailleur(s)
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Heures</CardTitle>
              <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totals.hours.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">
                Heures travaillées
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Montant Total</CardTitle>
              <span className="text-xs text-muted-foreground">MAD</span>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {totals.amount.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground">
                Montant total à payer
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Détails du Rapport</CardTitle>
            <CardDescription>
              {months[parseInt(selectedMonth) - 1]} {selectedYear}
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
                    <TableHead>Travailleur</TableHead>
                    <TableHead>CIN</TableHead>
                    <TableHead>Fonction</TableHead>
                    <TableHead className="text-right">Jours</TableHead>
                    <TableHead className="text-right">Heures</TableHead>
                    <TableHead className="text-right">Taux/h</TableHead>
                    <TableHead className="text-right">Montant</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {timesheets.map((timesheet: any) => (
                    <TableRow key={timesheet.id}>
                      <TableCell className="font-medium">
                        {timesheet.worker?.firstName} {timesheet.worker?.lastName}
                      </TableCell>
                      <TableCell>{timesheet.worker?.nationalId || '-'}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {timesheet.worker?.jobPosition?.name || 'N/A'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {parseFloat(timesheet.totalDays || 0).toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        {parseFloat(timesheet.totalHours || 0).toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        {parseFloat(timesheet.worker?.hourlyRate || 0).toFixed(2)} MAD
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {parseFloat(timesheet.totalAmount || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} MAD
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
