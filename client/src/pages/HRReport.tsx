import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, FileSpreadsheet, Printer, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import * as XLSX from 'xlsx';

interface Worker {
  id: number;
  code?: string;
  firstName: string;
  lastName: string;
  nationalId: string;
  cnssNumber: string;
  jobRole: string;
  dailyRate: number;
  hireDate: string;
}

interface AttendanceRecord {
  id: number;
  workerId: number;
  date: string;
  present: boolean;
  extraHours: number;
}

interface DailyData {
  J: number; // Jours (0 or 1)
  H: number; // Heures supplémentaires
}

const JOB_ROLES_FR: Record<string, string> = {
  "mason": "Maçon",
  "steel_fixer": "Ferrailleur",
  "carpenter": "Boiseur",
  "plumber": "Plombier",
  "electrician": "Électricien",
  "painter": "Peintre",
  "laborer": "Ouvrier",
  "driver": "Chauffeur",
  "foreman": "Chef de Chantier"
};

export default function HRReport() {
  const { toast } = useToast();
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  
  // Report settings
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState((currentDate.getMonth() + 1).toString());
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear().toString());
  const [selectedPeriod, setSelectedPeriod] = useState<"1-15" | "16-30">("1-15");
  const [chantier, setChantier] = useState("Chantier Principal");
  const [pointeur, setPointeur] = useState("Mohamed");
  const [entreprise, setEntreprise] = useState("Entreprise de Construction");

  // Calculate period dates
  const getPeriodDates = () => {
    const year = parseInt(selectedYear);
    const month = parseInt(selectedMonth) - 1;
    
    if (selectedPeriod === "1-15") {
      return {
        start: new Date(year, month, 1),
        end: new Date(year, month, 15),
        days: Array.from({ length: 15 }, (_, i) => i + 1)
      };
    } else {
      const lastDay = new Date(year, month + 1, 0).getDate();
      return {
        start: new Date(year, month, 16),
        end: new Date(year, month, lastDay),
        days: Array.from({ length: lastDay - 15 }, (_, i) => i + 16)
      };
    }
  };

  const period = getPeriodDates();

  // Load data from parent component (would come from props in real app)
  useEffect(() => {
    // This would normally come from props or context
    // For now, we'll get it from localStorage or parent
    const storedWorkers = localStorage.getItem('hr_workers');
    const storedAttendance = localStorage.getItem('hr_attendance');
    
    if (storedWorkers) setWorkers(JSON.parse(storedWorkers));
    if (storedAttendance) setAttendanceRecords(JSON.parse(storedAttendance));
  }, []);

  // Get daily data for a worker on a specific day
  const getDailyData = (workerId: number, day: number): DailyData => {
    const year = parseInt(selectedYear);
    const month = parseInt(selectedMonth) - 1;
    const dateStr = new Date(year, month, day).toISOString().split('T')[0];
    
    const record = attendanceRecords.find(r => 
      r.workerId === workerId && r.date === dateStr
    );

    if (!record || !record.present) {
      return { J: 0, H: 0 };
    }

    return {
      J: 1, // Present = 1 day
      H: record.extraHours
    };
  };

  // Calculate totals for a worker
  const calculateWorkerTotals = (workerId: number) => {
    let totalDays = 0;
    let totalHours = 0;

    period.days.forEach(day => {
      const daily = getDailyData(workerId, day);
      totalDays += daily.J;
      totalHours += daily.H;
    });

    return { totalDays, totalHours };
  };

  // Calculate salary for worker
  const calculateSalary = (worker: Worker) => {
    const { totalDays, totalHours } = calculateWorkerTotals(worker.id);
    const hourlyRate = worker.dailyRate / 9;
    const baseSalary = totalDays * worker.dailyRate;
    const overtimePay = totalHours * hourlyRate;
    const totalSalary = baseSalary + overtimePay;

    return {
      totalDays,
      totalHours,
      hourlyRate: hourlyRate.toFixed(2),
      totalSalary: totalSalary.toFixed(2)
    };
  };

  // Export to Excel
  const exportToExcel = () => {
    const periodStr = selectedPeriod === "1-15" ? "1ère" : "2ème";
    const monthName = new Date(parseInt(selectedYear), parseInt(selectedMonth) - 1).toLocaleDateString('fr-FR', { month: 'long' });
    
    // Create header rows
    const headerData = [
      [`Pointage ${periodStr} quinzaine - ${monthName} ${selectedYear}`],
      [`Entreprise: ${entreprise}`],
      [`Chantier: ${chantier}`],
      [`Pointeur: ${pointeur}`],
      [] // Empty row
    ];

    // Create column headers
    const columnHeaders = [
      'Code',
      'Nom Prénom',
      'CIN',
      'CNSS',
      'Fonction',
      'Date Embauche',
      ...period.days.flatMap(day => [`J${day}`, `H${day}`]),
      'Total J',
      'Total H',
      'Prix J',
      'Prix H',
      'Salaire 15j',
      'Signature'
    ];

    // Create data rows
    const dataRows = workers.map(worker => {
      const totals = calculateSalary(worker);
      const dailyData: (number | string)[] = [];
      
      period.days.forEach(day => {
        const daily = getDailyData(worker.id, day);
        dailyData.push(daily.J, daily.H);
      });

      return [
        worker.code || worker.id,
        `${worker.firstName} ${worker.lastName}`,
        worker.nationalId,
        worker.cnssNumber,
        JOB_ROLES_FR[worker.jobRole] || worker.jobRole,
        new Date(worker.hireDate).toLocaleDateString('fr-FR'),
        ...dailyData,
        totals.totalDays,
        totals.totalHours,
        worker.dailyRate,
        totals.hourlyRate,
        totals.totalSalary,
        ''
      ];
    });

    // Calculate totals row
    const totalRow = ['', 'TOTAL', '', '', '', ''];
    period.days.forEach(day => {
      const dayTotal = workers.reduce((sum, w) => sum + getDailyData(w.id, day).J, 0);
      const hourTotal = workers.reduce((sum, w) => sum + getDailyData(w.id, day).H, 0);
      totalRow.push(dayTotal.toString(), hourTotal.toString());
    });
    
    const grandTotalDays = workers.reduce((sum, w) => sum + calculateWorkerTotals(w.id).totalDays, 0);
    const grandTotalHours = workers.reduce((sum, w) => sum + calculateWorkerTotals(w.id).totalHours, 0);
    const grandTotalSalary = workers.reduce((sum, w) => sum + parseFloat(calculateSalary(w).totalSalary), 0);
    
    totalRow.push(
      grandTotalDays.toString(),
      grandTotalHours.toString(),
      '',
      '',
      grandTotalSalary.toFixed(2),
      ''
    );

    // Combine all data
    const wsData = [
      ...headerData,
      columnHeaders,
      ...dataRows,
      totalRow
    ];

    // Create workbook
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(wsData);

    // Set column widths
    ws['!cols'] = [
      { wch: 8 },  // Code
      { wch: 25 }, // Nom
      { wch: 12 }, // CIN
      { wch: 12 }, // CNSS
      { wch: 15 }, // Fonction
      { wch: 12 }, // Date
      ...period.days.flatMap(() => [{ wch: 4 }, { wch: 4 }]), // J/H columns
      { wch: 8 },  // Total J
      { wch: 8 },  // Total H
      { wch: 8 },  // Prix J
      { wch: 8 },  // Prix H
      { wch: 12 }, // Salaire
      { wch: 15 }  // Signature
    ];

    XLSX.utils.book_append_sheet(wb, ws, `Pointage ${periodStr}`);
    XLSX.writeFile(wb, `Pointage_${periodStr}_quinzaine_${monthName}_${selectedYear}.xlsx`);

    toast({
      title: "Exporté",
      description: "Fichier Excel téléchargé avec succès"
    });
  };

  // Print function
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header with Back Button */}
      <div className="flex items-center gap-4 no-print">
        <Link href="/hr">
          <Button variant="outline" size="icon" className="h-10 w-10">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Rapport de Pointage</h1>
          <p className="text-muted-foreground">Format Officiel - Export PDF/Excel</p>
        </div>
      </div>

      {/* Header Controls */}
      <Card className="no-print border-2 border-indigo-200 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-950 dark:to-blue-950">
          <CardTitle className="text-xl text-indigo-900 dark:text-indigo-100">Paramètres du Rapport</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div>
              <Label>Mois</Label>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }, (_, i) => (
                    <SelectItem key={i + 1} value={(i + 1).toString()}>
                      {new Date(2000, i).toLocaleDateString('fr-FR', { month: 'long' })}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Année</Label>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 5 }, (_, i) => {
                    const year = currentDate.getFullYear() - 2 + i;
                    return (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Période</Label>
              <Select value={selectedPeriod} onValueChange={(val: "1-15" | "16-30") => setSelectedPeriod(val)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1-15">1ère quinzaine (1-15)</SelectItem>
                  <SelectItem value="16-30">2ème quinzaine (16-30)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Entreprise</Label>
              <Input value={entreprise} onChange={(e) => setEntreprise(e.target.value)} />
            </div>
            <div>
              <Label>Chantier</Label>
              <Input value={chantier} onChange={(e) => setChantier(e.target.value)} />
            </div>
            <div>
              <Label>Pointeur</Label>
              <Input value={pointeur} onChange={(e) => setPointeur(e.target.value)} />
            </div>
          </div>

          <div className="flex gap-2 mt-4">
            <Button onClick={exportToExcel} className="bg-green-600 hover:bg-green-700">
              <FileSpreadsheet className="mr-2 h-4 w-4" />
              Exporter Excel
            </Button>
            <Button onClick={handlePrint} variant="outline">
              <Printer className="mr-2 h-4 w-4" />
              Imprimer PDF
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Report Table - Printable */}
      <Card className="print-section border-2 border-gray-300 shadow-xl">
        <CardHeader className="text-center border-b-4 border-indigo-600 bg-gradient-to-r from-indigo-100 to-blue-100 dark:from-indigo-900 dark:to-blue-900">
          <div className="space-y-3">
            <CardTitle className="text-3xl font-bold text-indigo-900 dark:text-indigo-100">
              Pointage {selectedPeriod === "1-15" ? "1ère" : "2ème"} quinzaine - {
                new Date(parseInt(selectedYear), parseInt(selectedMonth) - 1).toLocaleDateString('fr-FR', { 
                  month: 'long' 
                }).charAt(0).toUpperCase() + 
                new Date(parseInt(selectedYear), parseInt(selectedMonth) - 1).toLocaleDateString('fr-FR', { 
                  month: 'long' 
                }).slice(1)
              } {selectedYear}
            </CardTitle>
            <div className="text-sm space-y-1 bg-white/50 dark:bg-black/20 p-3 rounded-lg inline-block">
              <p><strong className="text-indigo-700 dark:text-indigo-300">Entreprise:</strong> {entreprise}</p>
              <p><strong className="text-indigo-700 dark:text-indigo-300">Chantier:</strong> {chantier}</p>
              <p><strong className="text-indigo-700 dark:text-indigo-300">Pointeur:</strong> {pointeur}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <style>{`
              @media print {
                .no-print { display: none !important; }
                .print-section { 
                  box-shadow: none !important; 
                  border: none !important;
                  page-break-after: always;
                }
                table { font-size: 9pt; }
                th, td { padding: 2px 4px !important; }
              }
              .report-table th { 
                background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%) !important;
                color: white !important;
                font-weight: bold;
                border: 2px solid #3730a3;
                padding: 8px 4px;
                font-size: 11px;
                text-align: center;
                text-shadow: 0 1px 2px rgba(0,0,0,0.2);
              }
              .report-table td { 
                border: 1px solid #cbd5e1;
                padding: 6px 4px;
                font-size: 11px;
                text-align: center;
              }
              .report-table tbody tr:nth-child(even) {
                background: #f8fafc;
              }
              .report-table tbody tr:hover {
                background: #e0e7ff;
              }
              .report-table .worker-name { 
                text-align: left;
                font-weight: 600;
                color: #1e293b;
              }
              .report-table .total-row {
                background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%) !important;
                font-weight: bold;
                color: #78350f !important;
                border-top: 3px solid #b45309 !important;
              }
              .report-table .cell-present {
                background: #dcfce7 !important;
                color: #166534;
                font-weight: 600;
              }
              .report-table .cell-overtime {
                background: #dbeafe !important;
                color: #1e40af;
                font-weight: 600;
              }
            `}</style>
            
            <Table className="report-table border-collapse">
              <TableHeader>
                <TableRow>
                  <TableHead rowSpan={2}>Code</TableHead>
                  <TableHead rowSpan={2}>Nom Prénom</TableHead>
                  <TableHead rowSpan={2}>CIN</TableHead>
                  <TableHead rowSpan={2}>CNSS</TableHead>
                  <TableHead rowSpan={2}>Fonction</TableHead>
                  <TableHead rowSpan={2}>Date<br/>Embauche</TableHead>
                  {period.days.map(day => (
                    <TableHead key={day} colSpan={2} className="text-center">
                      {day}
                    </TableHead>
                  ))}
                  <TableHead rowSpan={2}>Total<br/>J</TableHead>
                  <TableHead rowSpan={2}>Total<br/>H</TableHead>
                  <TableHead rowSpan={2}>Prix<br/>J</TableHead>
                  <TableHead rowSpan={2}>Prix<br/>H</TableHead>
                  <TableHead rowSpan={2}>Salaire<br/>15j</TableHead>
                  <TableHead rowSpan={2}>Signature</TableHead>
                </TableRow>
                <TableRow>
                  {period.days.map(day => (
                    <>
                      <TableHead key={`${day}-j`}>J</TableHead>
                      <TableHead key={`${day}-h`}>H</TableHead>
                    </>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {workers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6 + (period.days.length * 2) + 7} className="text-center py-8">
                      Aucun ouvrier. Ajoutez des ouvriers dans l'onglet Workers.
                    </TableCell>
                  </TableRow>
                ) : (
                  <>
                    {workers.map(worker => {
                      const totals = calculateSalary(worker);
                      return (
                        <TableRow key={worker.id}>
                          <TableCell>{worker.code || worker.id}</TableCell>
                          <TableCell className="worker-name">
                            {worker.firstName} {worker.lastName}
                          </TableCell>
                          <TableCell>{worker.nationalId}</TableCell>
                          <TableCell>{worker.cnssNumber}</TableCell>
                          <TableCell>{JOB_ROLES_FR[worker.jobRole] || worker.jobRole}</TableCell>
                          <TableCell>
                            {new Date(worker.hireDate).toLocaleDateString('fr-FR')}
                          </TableCell>
                          {period.days.map(day => {
                            const daily = getDailyData(worker.id, day);
                            return (
                              <>
                                <TableCell key={`${day}-j`} className={daily.J === 1 ? 'cell-present' : ''}>
                                  {daily.J || ''}
                                </TableCell>
                                <TableCell key={`${day}-h`} className={daily.H > 0 ? 'cell-overtime' : ''}>
                                  {daily.H || ''}
                                </TableCell>
                              </>
                            );
                          })}
                          <TableCell className="font-semibold">{totals.totalDays}</TableCell>
                          <TableCell className="font-semibold">{totals.totalHours}</TableCell>
                          <TableCell>{worker.dailyRate}</TableCell>
                          <TableCell>{totals.hourlyRate}</TableCell>
                          <TableCell className="font-bold">{totals.totalSalary}</TableCell>
                          <TableCell></TableCell>
                        </TableRow>
                      );
                    })}
                    
                    {/* Total Row */}
                    <TableRow className="total-row">
                      <TableCell colSpan={6} className="font-bold">TOTAL</TableCell>
                      {period.days.map(day => {
                        const dayTotal = workers.reduce((sum, w) => sum + getDailyData(w.id, day).J, 0);
                        const hourTotal = workers.reduce((sum, w) => sum + getDailyData(w.id, day).H, 0);
                        return (
                          <>
                            <TableCell key={`${day}-j-total`} className="font-bold">{dayTotal || ''}</TableCell>
                            <TableCell key={`${day}-h-total`} className="font-bold">{hourTotal || ''}</TableCell>
                          </>
                        );
                      })}
                      <TableCell className="font-bold">
                        {workers.reduce((sum, w) => sum + calculateWorkerTotals(w.id).totalDays, 0)}
                      </TableCell>
                      <TableCell className="font-bold">
                        {workers.reduce((sum, w) => sum + calculateWorkerTotals(w.id).totalHours, 0)}
                      </TableCell>
                      <TableCell></TableCell>
                      <TableCell></TableCell>
                      <TableCell className="font-bold text-lg">
                        {workers.reduce((sum, w) => sum + parseFloat(calculateSalary(w).totalSalary), 0).toFixed(2)}
                      </TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                  </>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
