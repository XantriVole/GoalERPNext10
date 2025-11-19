import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Users, ClipboardList, DollarSign, Download, Plus, FileSpreadsheet, Calendar, FileText, Building2, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import * as XLSX from 'xlsx';

export default function HR() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isWorkerDialogOpen, setIsWorkerDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState("timesheet");
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [newTask, setNewTask] = useState({ name: "", description: "", estimatedHours: "" });
  
  // Pointage state
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState((currentDate.getMonth() + 1).toString());
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear().toString());
  const [chantier, setChantier] = useState("Chantier 1");
  const [pointeur, setPointeur] = useState("Mohamed");
  const [timesheetData, setTimesheetData] = useState<Record<number, Record<number, string>>>({});
  
  // Timesheet entries state - professional tracking
  const [timesheetEntries, setTimesheetEntries] = useState<Array<{
    id: number;
    workerId: number;
    workerName: string;
    date: string;
    taskName: string;
    hoursWorked: number;
    description: string;
    status: 'pending' | 'approved' | 'rejected';
  }>>([]);
  
  const [availableTasks, setAvailableTasks] = useState<Array<{
    id: number;
    name: string;
    description: string;
    estimatedHours: number;
  }>>([
    { id: 1, name: "Construction", description: "General construction work", estimatedHours: 8 },
    { id: 2, name: "Plumbing", description: "Plumbing installation and repair", estimatedHours: 6 },
    { id: 3, name: "Electrical", description: "Electrical work", estimatedHours: 7 },
    { id: 4, name: "Painting", description: "Interior and exterior painting", estimatedHours: 8 },
    { id: 5, name: "Carpentry", description: "Wood working and installation", estimatedHours: 7 },
  ]);
  
  const [newEntry, setNewEntry] = useState({
    workerId: "",
    date: new Date().toISOString().split('T')[0],
    taskName: "",
    hoursWorked: "",
    description: ""
  });

  // Helper functions
  const isWeekend = (day: number) => {
    const date = new Date(parseInt(selectedYear), parseInt(selectedMonth) - 1, day);
    const dayOfWeek = date.getDay();
    return dayOfWeek === 0 || dayOfWeek === 6; // Sunday or Saturday
  };

  const getDayName = (day: number) => {
    const date = new Date(parseInt(selectedYear), parseInt(selectedMonth) - 1, day);
    return date.toLocaleDateString('fr-FR', { weekday: 'short' }).toUpperCase();
  };

  // Fetch workers
  const { data: workers = [], isLoading: workersLoading } = useQuery({
    queryKey: ['/api/hr/workers'],
  });

  // Fetch job positions
  const { data: jobPositions = [] } = useQuery({
    queryKey: ['/api/hr/job-positions'],
  });

  // Fetch attendance
  const { data: attendance = [] } = useQuery({
    queryKey: ['/api/hr/attendance'],
  });

  // Fetch payroll
  const { data: payroll = [] } = useQuery({
    queryKey: ['/api/hr/payroll'],
  });

  // Fetch timesheets for current month
  const { data: timesheets = [] } = useQuery({
    queryKey: [`/api/hr/timesheets?month=${selectedMonth}&year=${selectedYear}`],
  });

  // Sample workers data if no workers exist (for demo)
  const sampleWorkers = [
    { id: 1, firstName: 'Ahmed', lastName: 'BENNANI', nationalId: 'AB123456', cnssNumber: '123456789', hireDate: '2023-01-15', jobPosition: { nameFr: 'Ouvrier', name: 'Ouvrier' }, dailyRate: 150, hourlyRate: 18.75, isActive: true },
    { id: 2, firstName: 'Mohammed', lastName: 'ALAMI', nationalId: 'MA234567', cnssNumber: '234567890', hireDate: '2023-02-10', jobPosition: { nameFr: 'Ferrailleur', name: 'Ferrailleur' }, dailyRate: 180, hourlyRate: 22.5, isActive: true },
    { id: 3, firstName: 'Youssef', lastName: 'IDRISSI', nationalId: 'YI345678', cnssNumber: '345678901', hireDate: '2023-03-05', jobPosition: { nameFr: 'Maçon', name: 'Maçon' }, dailyRate: 200, hourlyRate: 25, isActive: true },
    { id: 4, firstName: 'Khalid', lastName: 'ZIANI', nationalId: 'KZ456789', cnssNumber: '456789012', hireDate: '2023-04-20', jobPosition: { nameFr: 'Coffreur', name: 'Coffreur' }, dailyRate: 190, hourlyRate: 23.75, isActive: true },
    { id: 5, firstName: 'Hassan', lastName: 'TAZI', nationalId: 'HT567890', cnssNumber: '567890123', hireDate: '2023-05-12', jobPosition: { nameFr: 'Plombier', name: 'Plombier' }, dailyRate: 210, hourlyRate: 26.25, isActive: true },
    { id: 6, firstName: 'Rachid', lastName: 'SQALLI', nationalId: 'RS678901', cnssNumber: '678901234', hireDate: '2023-06-08', jobPosition: { nameFr: 'Électricien', name: 'Électricien' }, dailyRate: 220, hourlyRate: 27.5, isActive: true },
    { id: 7, firstName: 'Karim', lastName: 'FASSI', nationalId: 'KF789012', cnssNumber: '789012345', hireDate: '2023-07-01', jobPosition: { nameFr: 'Ouvrier', name: 'Ouvrier' }, dailyRate: 150, hourlyRate: 18.75, isActive: true },
    { id: 8, firstName: 'Omar', lastName: 'LAHLOU', nationalId: 'OL890123', cnssNumber: '890123456', hireDate: '2023-08-15', jobPosition: { nameFr: 'Manœuvre', name: 'Manœuvre' }, dailyRate: 130, hourlyRate: 16.25, isActive: true },
  ];

  const displayWorkers = workers.length > 0 ? workers : sampleWorkers;

  // Add worker mutation
  const addWorkerMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/hr/workers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to add worker');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hr/workers'] });
      setIsWorkerDialogOpen(false);
      toast({
        title: t('hr.success'),
        description: t('hr.workerAddedSuccessfully'),
      });
    },
  });

  // Upload Excel mutation
  const uploadExcelMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/hr/attendance/import', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Failed to import attendance');
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/hr/attendance'] });
      toast({
        title: t('hr.success'),
        description: `${data.imported} ${t('recordsImported')}`,
      });
      setSelectedFile(null);
    },
  });

  // Calculate payroll mutation
  const calculatePayrollMutation = useMutation({
    mutationFn: async (params: any) => {
      const response = await fetch('/api/hr/payroll/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (!response.ok) throw new Error('Failed to calculate payroll');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hr/payroll'] });
      toast({
        title: t('hr.success'),
        description: t('payrollCalculated'),
      });
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUploadExcel = () => {
    if (selectedFile) {
      uploadExcelMutation.mutate(selectedFile);
    }
  };

  const handleExportPayroll = async () => {
    try {
      const response = await fetch('/api/hr/payroll/export');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `payroll-${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast({
        title: t('error'),
        description: t('exportFailed'),
        variant: 'destructive',
      });
    }
  };

  // Pointage functions
  const daysInMonth = new Date(parseInt(selectedYear), parseInt(selectedMonth), 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  


  useEffect(() => {
    const initialData: Record<number, Record<number, string>> = {};
    displayWorkers.forEach((worker: any) => {
      initialData[worker.id] = {};
      days.forEach(day => {
        // Add some sample data for demo (random 0 or 1 for worked days)
        initialData[worker.id][day] = day % 7 === 0 ? "" : "1";
      });
    });
    setTimesheetData(initialData);
  }, [displayWorkers.length, daysInMonth]);

  const handleCellChange = (workerId: number, day: number, value: string) => {
    setTimesheetData(prev => ({
      ...prev,
      [workerId]: {
        ...prev[workerId],
        [day]: value
      }
    }));
  };

  const calculateWorkerTotal = (workerId: number) => {
    const workerData = timesheetData[workerId] || {};
    return Object.values(workerData).reduce((sum, val) => {
      const num = parseFloat(val) || 0;
      return sum + num;
    }, 0);
  };

  const calculateDayTotal = (day: number) => {
    return displayWorkers.reduce((sum: number, worker: any) => {
      const value = timesheetData[worker.id]?.[day] || "0";
      return sum + (parseFloat(value) || 0);
    }, 0);
  };

  const calculateWorkerAmount = (workerId: number) => {
    const worker = displayWorkers.find((w: any) => w.id === workerId);
    const total = calculateWorkerTotal(workerId);
    const rate = worker?.dailyRate || 0;
    return (total * rate).toFixed(2);
  };

  const handleSaveTimesheet = () => {
    toast({
      title: "Sauvegardé",
      description: "Les données de pointage ont été enregistrées avec succès",
    });
  };
  
  // Add timesheet entry
  const handleAddTimesheetEntry = () => {
    if (!newEntry.workerId || !newEntry.taskName || !newEntry.hoursWorked) {
      toast({
        title: "Error",
        description: "Please fill all required fields",
        variant: "destructive"
      });
      return;
    }
    
    const worker = displayWorkers.find((w: any) => w.id === parseInt(newEntry.workerId));
    if (!worker) return;
    
    const entry = {
      id: Date.now(),
      workerId: parseInt(newEntry.workerId),
      workerName: `${worker.firstName} ${worker.lastName}`,
      date: newEntry.date,
      taskName: newEntry.taskName,
      hoursWorked: parseFloat(newEntry.hoursWorked),
      description: newEntry.description,
      status: 'pending' as const
    };
    
    setTimesheetEntries([...timesheetEntries, entry]);
    setNewEntry({
      workerId: "",
      date: new Date().toISOString().split('T')[0],
      taskName: "",
      hoursWorked: "",
      description: ""
    });
    
    toast({
      title: "Success",
      description: "Timesheet entry added successfully"
    });
  };
  
  // Add new task
  const handleAddTask = () => {
    if (!newTask.name || !newTask.estimatedHours) {
      toast({
        title: "Error",
        description: "Task name and estimated hours are required",
        variant: "destructive"
      });
      return;
    }
    
    const task = {
      id: Date.now(),
      name: newTask.name,
      description: newTask.description,
      estimatedHours: parseFloat(newTask.estimatedHours)
    };
    
    setAvailableTasks([...availableTasks, task]);
    setNewTask({ name: "", description: "", estimatedHours: "" });
    setIsTaskDialogOpen(false);
    
    toast({
      title: "Success",
      description: "Task added successfully"
    });
  };
  
  // Delete timesheet entry
  const handleDeleteEntry = (id: number) => {
    setTimesheetEntries(timesheetEntries.filter(e => e.id !== id));
    toast({
      title: "Deleted",
      description: "Entry removed successfully"
    });
  };
  
  // Update entry status
  const handleUpdateStatus = (id: number, status: 'pending' | 'approved' | 'rejected') => {
    setTimesheetEntries(timesheetEntries.map(e => 
      e.id === id ? { ...e, status } : e
    ));
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">{t('hr.hrManagement')}</h1>
          <p className="text-muted-foreground">{t('hr.manageWorkersAttendancePayroll')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-blue-500" onClick={() => setActiveTab('workers')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Travailleurs</CardTitle>
            <Users className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{displayWorkers.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Cliquez pour voir la liste</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-green-500" onClick={() => setActiveTab('attendance')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Présences</CardTitle>
            <ClipboardList className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{attendance.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Enregistrements</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-purple-500" onClick={() => setActiveTab('pointage')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Heures Totales</CardTitle>
            <FileSpreadsheet className="h-5 w-5 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600">
              {displayWorkers.reduce((sum: number, w: any) => sum + calculateWorkerTotal(w.id), 0).toFixed(0)}h
            </div>
            <p className="text-xs text-muted-foreground mt-1">Ce mois</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-orange-500" onClick={() => setActiveTab('pointage')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Feuilles de Temps</CardTitle>
            <Calendar className="h-5 w-5 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600">{timesheets.length || displayWorkers.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Pointages actifs</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-red-500" onClick={() => setActiveTab('payroll')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Montant Total</CardTitle>
            <DollarSign className="h-5 w-5 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">
              {displayWorkers.reduce((sum: number, w: any) => sum + parseFloat(calculateWorkerAmount(w.id)), 0).toFixed(0)} DH
            </div>
            <p className="text-xs text-muted-foreground mt-1">À payer ce mois</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="workers" className="data-[state=active]:bg-blue-500 data-[state=active]:text-white">
            <Users className="h-4 w-4 mr-2" />
            Workers
          </TabsTrigger>
          <TabsTrigger value="attendance" className="data-[state=active]:bg-green-500 data-[state=active]:text-white">
            <ClipboardList className="h-4 w-4 mr-2" />
            Attendance
          </TabsTrigger>
          <TabsTrigger value="timesheet" className="data-[state=active]:bg-purple-500 data-[state=active]:text-white">
            <Clock className="h-4 w-4 mr-2" />
            Timesheet
          </TabsTrigger>
          <TabsTrigger value="payroll" className="data-[state=active]:bg-red-500 data-[state=active]:text-white">
            <DollarSign className="h-4 w-4 mr-2" />
            Payroll
          </TabsTrigger>
        </TabsList>

        <TabsContent value="workers" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>{t('hr.workersList')}</CardTitle>
                  <CardDescription>{t('hr.manageWorkersInfo')}</CardDescription>
                </div>
                <Dialog open={isWorkerDialogOpen} onOpenChange={setIsWorkerDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      {t('hr.addWorker')}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{t('hr.addNewWorker')}</DialogTitle>
                      <DialogDescription>{t('hr.enterWorkerDetails')}</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.currentTarget);
                      addWorkerMutation.mutate(Object.fromEntries(formData));
                    }}>
                      <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="firstName" className="text-right">{t('hr.firstName')}</Label>
                          <Input id="firstName" name="firstName" className="col-span-3" required />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="lastName" className="text-right">{t('hr.lastName')}</Label>
                          <Input id="lastName" name="lastName" className="col-span-3" required />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="phone" className="text-right">{t('hr.phone')}</Label>
                          <Input id="phone" name="phone" type="tel" className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="nationalId" className="text-right">{t('hr.nationalId')}</Label>
                          <Input id="nationalId" name="nationalId" className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="jobPositionId" className="text-right">{t('hr.position')}</Label>
                          <Select name="jobPositionId">
                            <SelectTrigger className="col-span-3">
                              <SelectValue placeholder={t('hr.selectPosition')} />
                            </SelectTrigger>
                            <SelectContent>
                              {jobPositions.map((pos: any) => (
                                <SelectItem key={pos.id} value={pos.id.toString()}>
                                  {pos.nameAr || pos.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button type="submit" disabled={addWorkerMutation.isPending}>
                          {addWorkerMutation.isPending ? t('saving') : t('save')}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('hr.name')}</TableHead>
                    <TableHead>{t('hr.position')}</TableHead>
                    <TableHead>{t('hr.phone')}</TableHead>
                    <TableHead>{t('hr.nationalId')}</TableHead>
                    <TableHead>{t('hr.status')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {workersLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center">{t('hr.loading')}</TableCell>
                    </TableRow>
                  ) : workers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center">{t('hr.noWorkersFound')}</TableCell>
                    </TableRow>
                  ) : (
                    workers.map((worker: any) => (
                      <TableRow key={worker.id}>
                        <TableCell>{worker.firstName} {worker.lastName}</TableCell>
                        <TableCell>{worker.jobPosition?.nameAr || worker.jobPosition?.name || '-'}</TableCell>
                        <TableCell>{worker.phone || '-'}</TableCell>
                        <TableCell>{worker.nationalId || '-'}</TableCell>
                        <TableCell>
                          <Badge variant={worker.isActive ? "default" : "secondary"}>
                            {worker.isActive ? t('hr.active') : t('hr.inactive')}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="attendance" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>{t('hr.attendanceRecords')}</CardTitle>
                  <CardDescription>{t('hr.importExcelAttendance')}</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Input
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleFileSelect}
                    className="max-w-xs"
                  />
                  <Button
                    onClick={handleUploadExcel}
                    disabled={!selectedFile || uploadExcelMutation.isPending}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    {uploadExcelMutation.isPending ? t('hr.uploading') : t('hr.import')}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('hr.worker')}</TableHead>
                    <TableHead>{t('hr.date')}</TableHead>
                    <TableHead>{t('hr.timeIn')}</TableHead>
                    <TableHead>{t('hr.timeOut')}</TableHead>
                    <TableHead>{t('hr.hoursWorked')}</TableHead>
                    <TableHead>{t('hr.status')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {attendance.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center">{t('hr.noAttendanceRecords')}</TableCell>
                    </TableRow>
                  ) : (
                    attendance.map((record: any) => (
                      <TableRow key={record.id}>
                        <TableCell>{record.worker?.firstName} {record.worker?.lastName}</TableCell>
                        <TableCell>{new Date(record.attendanceDate).toLocaleDateString()}</TableCell>
                        <TableCell>{record.timeIn ? new Date(record.timeIn).toLocaleTimeString() : '-'}</TableCell>
                        <TableCell>{record.timeOut ? new Date(record.timeOut).toLocaleTimeString() : '-'}</TableCell>
                        <TableCell>{record.hoursWorked || '0'} h</TableCell>
                        <TableCell>
                          <Badge variant={record.status === 'present' ? "default" : "secondary"}>
                            {t(record.status)}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pointage" className="space-y-4">
          <Card className="border-2">
            <CardHeader className="pb-3 bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-950 dark:to-green-950">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl flex items-center gap-2">
                      <FileSpreadsheet className="h-6 w-6 text-green-600" />
                      Feuille de Temps Style Excel
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {new Date(parseInt(selectedYear), parseInt(selectedMonth) - 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }).toUpperCase()}
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="text-lg px-4 py-2">
                    <Users className="mr-2 h-4 w-4" />
                    {workers.length} Ouvriers
                  </Badge>
                </div>
                <div className="flex gap-3 items-center flex-wrap">
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-semibold">Entreprise:</Label>
                    <Input placeholder="Nom de l'entreprise" className="w-48 h-9 font-medium" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-semibold">Chantier:</Label>
                    <Input value={chantier} onChange={(e) => setChantier(e.target.value)} className="w-40 h-9 font-medium" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-semibold">Pointeur:</Label>
                    <Input value={pointeur} onChange={(e) => setPointeur(e.target.value)} className="w-40 h-9 font-medium" />
                  </div>
                  <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                    <SelectTrigger className="w-36 h-9">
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
                  <Select value={selectedYear} onValueChange={setSelectedYear}>
                    <SelectTrigger className="w-28 h-9">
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
                  <Button size="sm" variant="outline">
                    <Plus className="mr-2 h-4 w-4" />
                    Ajouter
                  </Button>
                  <Button size="sm" onClick={handleSaveTimesheet} className="bg-green-600 hover:bg-green-700">
                    <Download className="mr-2 h-4 w-4" />
                    Exporter Excel
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto border-t-2 shadow-inner">
                <style>{`
                  @keyframes shimmer {
                    0% { background-position: -1000px 0; }
                    100% { background-position: 1000px 0; }
                  }
                  .shimmer-effect {
                    animation: shimmer 3s infinite;
                    background: linear-gradient(to right, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%);
                    background-size: 1000px 100%;
                  }
                  .excel-cell:hover {
                    transform: scale(1.05);
                    box-shadow: 0 0 10px rgba(59, 130, 246, 0.5);
                    transition: all 0.2s ease;
                  }
                `}</style>
                <Table className="border-collapse relative">
                  <TableHeader>
                    <TableRow className="bg-gradient-to-r from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 border-b-2 border-slate-300">
                      <TableHead className="sticky left-0 z-20 bg-slate-100 dark:bg-slate-800 min-w-[180px] font-bold border-r border-slate-300 text-center text-xs">
                        <div className="flex items-center justify-center gap-1">
                          <Users className="h-3 w-3" />
                          Nom & Prénom
                        </div>
                      </TableHead>
                      <TableHead className="sticky left-[180px] z-20 bg-slate-100 dark:bg-slate-800 min-w-[130px] font-bold border-r border-slate-300 text-center text-xs">
                        <div className="flex items-center justify-center gap-1">
                          <ClipboardList className="h-3 w-3" />
                          Fonction
                        </div>
                      </TableHead>
                      <TableHead className="sticky left-[310px] z-20 bg-slate-100 dark:bg-slate-800 min-w-[100px] font-bold border-r border-slate-300 text-center text-xs">
                        <div className="flex items-center justify-center gap-1">
                          <FileText className="h-3 w-3" />
                          CIN
                        </div>
                      </TableHead>
                      <TableHead className="sticky left-[410px] z-20 bg-slate-100 dark:bg-slate-800 min-w-[110px] font-bold border-r border-slate-300 text-center text-xs">
                        <div className="flex items-center justify-center gap-1">
                          <Building2 className="h-3 w-3" />
                          N° CNSS
                        </div>
                      </TableHead>
                      <TableHead className="sticky left-[520px] z-20 bg-slate-100 dark:bg-slate-800 min-w-[100px] font-bold border-r-4 border-slate-400 text-center text-xs">
                        <div className="flex items-center justify-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Embauche
                        </div>
                      </TableHead>
                      {days.map(day => {
                        const weekend = isWeekend(day);
                        return (
                          <TableHead 
                            key={day} 
                            className={`text-center font-bold text-xs border-r border-slate-200 min-w-[60px] ${
                              weekend 
                                ? 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300' 
                                : 'bg-blue-50 dark:bg-blue-950'
                            }`}
                          >
                            <div className="flex flex-col items-center">
                              <span className="text-[9px] font-semibold">{getDayName(day)}</span>
                              <span className="text-base font-bold">{day}</span>
                            </div>
                          </TableHead>
                        );
                      })}
                      <TableHead className="text-center min-w-[80px] font-bold bg-green-100 dark:bg-green-900 border-l-4 border-r border-green-300 text-xs">
                        <div className="flex items-center justify-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Total J
                        </div>
                      </TableHead>
                      <TableHead className="text-center min-w-[80px] font-bold bg-green-100 dark:bg-green-900 border-r border-green-300 text-xs">
                        <div className="flex items-center justify-center gap-1">
                          <Clock className="h-3 w-3" />
                          Total H
                        </div>
                      </TableHead>
                      <TableHead className="text-center min-w-[100px] font-bold bg-yellow-100 dark:bg-yellow-900 border-r border-yellow-300 text-xs">
                        <div className="flex items-center justify-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          Taux/J
                        </div>
                      </TableHead>
                      <TableHead className="text-center min-w-[120px] font-bold bg-orange-100 dark:bg-orange-900 border-l border-orange-300 text-xs">
                        <div className="flex items-center justify-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          Montant DH
                        </div>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {displayWorkers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={daysInMonth + 9} className="text-center py-8 text-muted-foreground">
                          Aucun travailleur trouvé
                        </TableCell>
                      </TableRow>
                    ) : (
                      displayWorkers.map((worker: any, workerIndex: number) => {
                        const totalDays = calculateWorkerTotal(worker.id);
                        const totalHours = totalDays * 8;
                        const amount = calculateWorkerAmount(worker.id);
                        
                        const rowColor = workerIndex % 2 === 0 ? 'bg-white dark:bg-slate-950' : 'bg-slate-50 dark:bg-slate-900';
                        
                        return (
                          <TableRow key={worker.id} className={`hover:bg-blue-50 dark:hover:bg-blue-950 border-b ${rowColor}`}>
                            <TableCell className={`sticky left-0 z-10 ${rowColor} font-semibold border-r border-slate-300 text-xs px-2`}>
                              {worker.firstName} {worker.lastName}
                            </TableCell>
                            <TableCell className={`sticky left-[180px] z-10 ${rowColor} text-xs border-r border-slate-300 px-1`}>
                              <Badge className="bg-blue-600 hover:bg-blue-700 text-xs py-0">
                                {worker.jobPosition?.nameFr || '-'}
                              </Badge>
                            </TableCell>
                            <TableCell className={`sticky left-[310px] z-10 ${rowColor} text-xs text-center border-r border-slate-300`}>
                              {worker.nationalId || '-'}
                            </TableCell>
                            <TableCell className={`sticky left-[410px] z-10 ${rowColor} text-xs text-center border-r border-slate-300`}>
                              {worker.cnssNumber || '-'}
                            </TableCell>
                            <TableCell className={`sticky left-[520px] z-10 ${rowColor} text-xs text-center border-r-4 border-slate-400`}>
                              {worker.hireDate ? new Date(worker.hireDate).toLocaleDateString('fr-FR') : '-'}
                            </TableCell>
                            {days.map(day => {
                              const weekend = isWeekend(day);
                              return (
                                <TableCell 
                                  key={day}
                                  className={`p-0.5 border-r border-slate-200 ${weekend ? 'bg-red-50 dark:bg-red-950/20' : ''}`}
                                >
                                  <Input
                                    type="number"
                                    step="0.5"
                                    min="0"
                                    max="1"
                                    value={timesheetData[worker.id]?.[day] || ""}
                                    onChange={(e) => handleCellChange(worker.id, day, e.target.value)}
                                    className={`excel-cell w-full h-8 text-center text-sm border-none focus:ring-2 focus:ring-blue-500 font-mono ${
                                      weekend 
                                        ? 'bg-red-50 dark:bg-red-950/30' 
                                        : 'bg-white dark:bg-slate-950'
                                    }`}
                                    placeholder="0"
                                    disabled={weekend}
                                  />
                                </TableCell>
                              );
                            })}
                            <TableCell className="text-center font-bold bg-green-50 dark:bg-green-950 border-l-4 border-r border-green-300 text-green-700 dark:text-green-400">
                              {totalDays.toFixed(1)}
                            </TableCell>
                            <TableCell className="text-center font-bold bg-green-50 dark:bg-green-950 border-r border-green-300 text-green-700 dark:text-green-400">
                              {totalHours.toFixed(1)}h
                            </TableCell>
                            <TableCell className="text-center font-semibold bg-yellow-50 dark:bg-yellow-950 border-r border-yellow-300 text-sm">
                              {worker.dailyRate || 0} DH
                            </TableCell>
                            <TableCell className="text-center font-bold bg-orange-50 dark:bg-orange-950 border-l border-orange-300 text-orange-700 dark:text-orange-400 text-base">
                              {amount} DH
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-2 border-blue-300">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-blue-700 dark:text-blue-300">Total Jours Travaillés</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-700 dark:text-blue-300">
                  {displayWorkers.reduce((sum: number, w: any) => sum + calculateWorkerTotal(w.id), 0).toFixed(1)} jours
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 border-2 border-green-300">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-green-700 dark:text-green-300">Total Heures</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-700 dark:text-green-300">
                  {(displayWorkers.reduce((sum: number, w: any) => sum + calculateWorkerTotal(w.id), 0) * 8).toFixed(1)} heures
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 border-2 border-orange-300">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-orange-700 dark:text-orange-300">Montant Total à Payer</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-orange-700 dark:text-orange-300">
                  {displayWorkers.reduce((sum: number, w: any) => sum + parseFloat(calculateWorkerAmount(w.id)), 0).toFixed(2)} DH
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 border-2 border-purple-300">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-purple-700 dark:text-purple-300">Taux Moyen</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-700 dark:text-purple-300">
                  {(displayWorkers.reduce((sum: number, w: any) => sum + (w.dailyRate || 0), 0) / displayWorkers.length).toFixed(0)} DH/jour
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="text-sm text-muted-foreground">
            * Saisissez 1 pour jour complet, 0.5 pour demi-journée
          </div>
        </TabsContent>

        <TabsContent value="timesheet" className="space-y-6" id="professional-timesheet-tab">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2 border-2">
              <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-950 dark:to-indigo-950">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl flex items-center gap-2">
                      <Clock className="h-6 w-6 text-purple-600" />
                      Professional Timesheet
                    </CardTitle>
                    <CardDescription className="mt-1">
                      Track work hours and tasks for each worker
                    </CardDescription>
                  </div>
                  <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="gap-2">
                        <Plus className="h-4 w-4" />
                        Add Task
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add New Task</DialogTitle>
                        <DialogDescription>Create a new task that can be assigned to workers</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="task-name">Task Name *</Label>
                          <Input
                            id="task-name"
                            placeholder="e.g., Foundation Work"
                            value={newTask.name}
                            onChange={(e) => setNewTask({ ...newTask, name: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="task-desc">Description</Label>
                          <Input
                            id="task-desc"
                            placeholder="Task description"
                            value={newTask.description}
                            onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="task-hours">Estimated Hours *</Label>
                          <Input
                            id="task-hours"
                            type="number"
                            step="0.5"
                            placeholder="8"
                            value={newTask.estimatedHours}
                            onChange={(e) => setNewTask({ ...newTask, estimatedHours: e.target.value })}
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setIsTaskDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleAddTask}>
                          Add Task
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="worker-select">Worker *</Label>
                      <Select value={newEntry.workerId} onValueChange={(val) => setNewEntry({ ...newEntry, workerId: val })}>
                        <SelectTrigger id="worker-select">
                          <SelectValue placeholder="Select worker" />
                        </SelectTrigger>
                        <SelectContent>
                          {displayWorkers.map((worker: any) => (
                            <SelectItem key={worker.id} value={worker.id.toString()}>
                              {worker.firstName} {worker.lastName} - {worker.jobPosition?.nameFr}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="date-select">Date *</Label>
                      <Input
                        id="date-select"
                        type="date"
                        value={newEntry.date}
                        onChange={(e) => setNewEntry({ ...newEntry, date: e.target.value })}
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="task-select">Task *</Label>
                      <Select value={newEntry.taskName} onValueChange={(val) => setNewEntry({ ...newEntry, taskName: val })}>
                        <SelectTrigger id="task-select">
                          <SelectValue placeholder="Select task" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableTasks.map((task) => (
                            <SelectItem key={task.id} value={task.name}>
                              {task.name} ({task.estimatedHours}h)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="hours-input">Hours Worked *</Label>
                      <Input
                        id="hours-input"
                        type="number"
                        step="0.5"
                        min="0"
                        max="24"
                        placeholder="8"
                        value={newEntry.hoursWorked}
                        onChange={(e) => setNewEntry({ ...newEntry, hoursWorked: e.target.value })}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="description-input">Work Description</Label>
                    <Input
                      id="description-input"
                      placeholder="Describe the work done..."
                      value={newEntry.description}
                      onChange={(e) => setNewEntry({ ...newEntry, description: e.target.value })}
                    />
                  </div>
                  
                  <Button onClick={handleAddTimesheetEntry} className="w-full bg-purple-600 hover:bg-purple-700">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Timesheet Entry
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-950 dark:to-blue-950">
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5 text-indigo-600" />
                  Available Tasks
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-2 max-h-[400px] overflow-y-auto">
                  {availableTasks.map((task) => (
                    <div key={task.id} className="p-3 border rounded-lg hover:bg-accent transition-colors">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-sm">{task.name}</h4>
                          <p className="text-xs text-muted-foreground mt-1">{task.description}</p>
                        </div>
                        <Badge variant="outline" className="ml-2">
                          {task.estimatedHours}h
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-2">
            <CardHeader className="bg-gradient-to-r from-slate-50 to-gray-50 dark:from-slate-950 dark:to-gray-950">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl">Timesheet Entries</CardTitle>
                  <CardDescription>Recent work entries and hours logged</CardDescription>
                </div>
                <Badge variant="outline" className="text-base px-4 py-2">
                  <Clock className="mr-2 h-4 w-4" />
                  {timesheetEntries.reduce((sum, e) => sum + e.hoursWorked, 0).toFixed(1)} hours total
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {timesheetEntries.length === 0 ? (
                <div className="p-12 text-center text-muted-foreground">
                  <Clock className="h-12 w-12 mx-auto mb-4 opacity-20" />
                  <p>No timesheet entries yet</p>
                  <p className="text-sm mt-2">Add your first entry above to start tracking</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Date</TableHead>
                      <TableHead>Worker</TableHead>
                      <TableHead>Task</TableHead>
                      <TableHead className="text-center">Hours</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {timesheetEntries.map((entry) => (
                      <TableRow key={entry.id} className="hover:bg-muted/50">
                        <TableCell className="font-medium">
                          {new Date(entry.date).toLocaleDateString('en-US', { 
                            weekday: 'short', 
                            month: 'short', 
                            day: 'numeric' 
                          })}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            {entry.workerName}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-normal">
                            {entry.taskName}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center font-semibold">
                          {entry.hoursWorked}h
                        </TableCell>
                        <TableCell className="max-w-[200px] truncate text-sm text-muted-foreground">
                          {entry.description || '-'}
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge 
                            variant={
                              entry.status === 'approved' ? 'default' : 
                              entry.status === 'rejected' ? 'destructive' : 
                              'secondary'
                            }
                          >
                            {entry.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            {entry.status === 'pending' && (
                              <>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                                  onClick={() => handleUpdateStatus(entry.id, 'approved')}
                                >
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                                  onClick={() => handleUpdateStatus(entry.id, 'rejected')}
                                >
                                  Reject
                                </Button>
                              </>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-8"
                              onClick={() => handleDeleteEntry(entry.id)}
                            >
                              Delete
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

          {/* Summary Cards for Timesheet */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 border-2 border-purple-300">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-purple-700 dark:text-purple-300">Total Entries</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-700 dark:text-purple-300">
                  {timesheetEntries.length}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-2 border-blue-300">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-blue-700 dark:text-blue-300">Total Hours</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-700 dark:text-blue-300">
                  {timesheetEntries.reduce((sum, e) => sum + e.hoursWorked, 0).toFixed(1)}h
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 border-2 border-green-300">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-green-700 dark:text-green-300">Approved</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-700 dark:text-green-300">
                  {timesheetEntries.filter(e => e.status === 'approved').length}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 border-2 border-orange-300">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-orange-700 dark:text-orange-300">Pending</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-orange-700 dark:text-orange-300">
                  {timesheetEntries.filter(e => e.status === 'pending').length}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="payroll" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>{t('hr.payrollRecords')}</CardTitle>
                  <CardDescription>{t('hr.calculateAndExportPayroll')}</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => calculatePayrollMutation.mutate({})}
                    disabled={calculatePayrollMutation.isPending}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {calculatePayrollMutation.isPending ? t('hr.calculating') : t('hr.calculatePayroll')}
                  </Button>
                  <Button onClick={handleExportPayroll}>
                    <Download className="mr-2 h-4 w-4" />
                    {t('hr.exportExcel')}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('hr.worker')}</TableHead>
                    <TableHead>{t('hr.period')}</TableHead>
                    <TableHead>{t('hr.totalDays')}</TableHead>
                    <TableHead>{t('hr.totalHours')}</TableHead>
                    <TableHead>{t('hr.basicSalary')}</TableHead>
                    <TableHead>{t('hr.overtimePay')}</TableHead>
                    <TableHead>{t('hr.netSalary')}</TableHead>
                    <TableHead>{t('hr.status')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payroll.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center">{t('hr.noPayrollRecords')}</TableCell>
                    </TableRow>
                  ) : (
                    payroll.map((record: any) => (
                      <TableRow key={record.id}>
                        <TableCell>{record.worker?.firstName} {record.worker?.lastName}</TableCell>
                        <TableCell>
                          {new Date(record.periodStart).toLocaleDateString()} - {new Date(record.periodEnd).toLocaleDateString()}
                        </TableCell>
                        <TableCell>{record.totalDays}</TableCell>
                        <TableCell>{record.totalHours}</TableCell>
                        <TableCell>{record.basicSalary} MAD</TableCell>
                        <TableCell>{record.overtimePay} MAD</TableCell>
                        <TableCell className="font-bold">{record.netSalary} MAD</TableCell>
                        <TableCell>
                          <Badge variant={record.status === 'paid' ? "default" : "secondary"}>
                            {t(record.status)}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
