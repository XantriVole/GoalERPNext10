import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, ClipboardList, DollarSign, Plus, Calendar, Clock, Trash2, Check, X, FileText, LayoutDashboard, TrendingUp, Activity } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

// Moroccan construction job roles
const JOB_ROLES = [
  { value: "mason", label: "Maçon (Mason)", nameFr: "Maçon" },
  { value: "steel_fixer", label: "Ferrailleur (Steel Fixer)", nameFr: "Ferrailleur" },
  { value: "carpenter", label: "Menuisier (Carpenter)", nameFr: "Menuisier" },
  { value: "plumber", label: "Plombier (Plumber)", nameFr: "Plombier" },
  { value: "electrician", label: "Électricien (Electrician)", nameFr: "Électricien" },
  { value: "painter", label: "Peintre (Painter)", nameFr: "Peintre" },
  { value: "laborer", label: "Manœuvre (Laborer)", nameFr: "Manœuvre" },
  { value: "driver", label: "Chauffeur (Driver)", nameFr: "Chauffeur" },
  { value: "foreman", label: "Chef de Chantier (Foreman)", nameFr: "Chef de Chantier" },
];

export default function HRNew() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isWorkerDialogOpen, setIsWorkerDialogOpen] = useState(false);
  
  // Current date and 15-day cycle
  const currentDate = new Date();
  const [selectedDate, setSelectedDate] = useState(currentDate.toISOString().split('T')[0]);
  const [currentCycle, setCurrentCycle] = useState<{ start: string; end: string }>({
    start: "",
    end: ""
  });

  // Calculate current 15-day cycle
  useEffect(() => {
    const today = new Date();
    const dayOfMonth = today.getDate();
    let startDate, endDate;
    
    if (dayOfMonth <= 15) {
      startDate = new Date(today.getFullYear(), today.getMonth(), 1);
      endDate = new Date(today.getFullYear(), today.getMonth(), 15);
    } else {
      startDate = new Date(today.getFullYear(), today.getMonth(), 16);
      endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    }
    
    setCurrentCycle({
      start: startDate.toISOString().split('T')[0],
      end: endDate.toISOString().split('T')[0]
    });
  }, []);

  // Workers state
  const [workers, setWorkers] = useState<Array<{
    id: number;
    firstName: string;
    lastName: string;
    nationalId: string;
    cnssNumber: string;
    jobRole: string;
    dailyRate: number;
    hireDate: string;
    isActive: boolean;
  }>>([]);

  const [newWorker, setNewWorker] = useState({
    firstName: "",
    lastName: "",
    nationalId: "",
    cnssNumber: "",
    jobRole: "",
    dailyRate: "",
    hireDate: new Date().toISOString().split('T')[0]
  });

  // Attendance state - tracks daily attendance with extra hours
  const [attendanceRecords, setAttendanceRecords] = useState<Array<{
    id: number;
    workerId: number;
    workerName: string;
    date: string;
    present: boolean;
    extraHours: number;
    notes: string;
  }>>([]);

  const [newAttendance, setNewAttendance] = useState({
    workerId: "",
    date: new Date().toISOString().split('T')[0],
    present: true,
    extraHours: "",
    notes: ""
  });

  // Save data to localStorage for report access
  useEffect(() => {
    localStorage.setItem('hr_workers', JSON.stringify(workers));
  }, [workers]);

  useEffect(() => {
    localStorage.setItem('hr_attendance', JSON.stringify(attendanceRecords));
  }, [attendanceRecords]);

  // Add worker
  const handleAddWorker = () => {
    if (!newWorker.firstName || !newWorker.lastName || !newWorker.jobRole || !newWorker.dailyRate) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs obligatoires",
        variant: "destructive"
      });
      return;
    }

    const worker = {
      id: Date.now(),
      code: `W${Date.now().toString().slice(-4)}`, // Generate code
      firstName: newWorker.firstName,
      lastName: newWorker.lastName,
      nationalId: newWorker.nationalId,
      cnssNumber: newWorker.cnssNumber,
      jobRole: newWorker.jobRole,
      dailyRate: parseFloat(newWorker.dailyRate),
      hireDate: newWorker.hireDate,
      isActive: true
    };

    setWorkers([...workers, worker]);
    setNewWorker({
      firstName: "",
      lastName: "",
      nationalId: "",
      cnssNumber: "",
      jobRole: "",
      dailyRate: "",
      hireDate: new Date().toISOString().split('T')[0]
    });
    setIsWorkerDialogOpen(false);

    toast({
      title: "Succès",
      description: "Ouvrier ajouté avec succès"
    });
  };

  // Add attendance record
  const handleAddAttendance = () => {
    if (!newAttendance.workerId) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner un ouvrier",
        variant: "destructive"
      });
      return;
    }

    const worker = workers.find(w => w.id === parseInt(newAttendance.workerId));
    if (!worker) return;

    const record = {
      id: Date.now(),
      workerId: worker.id,
      workerName: `${worker.firstName} ${worker.lastName}`,
      date: newAttendance.date,
      present: newAttendance.present,
      extraHours: parseFloat(newAttendance.extraHours) || 0,
      notes: newAttendance.notes
    };

    setAttendanceRecords([...attendanceRecords, record]);
    setNewAttendance({
      workerId: "",
      date: new Date().toISOString().split('T')[0],
      present: true,
      extraHours: "",
      notes: ""
    });

    toast({
      title: "Succès",
      description: "Pointage enregistré"
    });
  };

  // Calculate hourly rate (daily rate / 9 hours)
  const calculateHourlyRate = (dailyRate: number) => {
    return (dailyRate / 9).toFixed(2);
  };

  // Calculate payroll for 15-day cycle
  const calculatePayrollForWorker = (workerId: number) => {
    const worker = workers.find(w => w.id === workerId);
    if (!worker) return null;

    // Get attendance records for current cycle
    const cycleRecords = attendanceRecords.filter(r => 
      r.workerId === workerId &&
      r.date >= currentCycle.start &&
      r.date <= currentCycle.end
    );

    const daysPresent = cycleRecords.filter(r => r.present).length;
    const totalExtraHours = cycleRecords.reduce((sum, r) => sum + r.extraHours, 0);
    
    const hourlyRate = worker.dailyRate / 9;
    const basePay = daysPresent * worker.dailyRate;
    const overtimePay = totalExtraHours * hourlyRate;
    const totalPay = basePay + overtimePay;

    return {
      workerName: `${worker.firstName} ${worker.lastName}`,
      jobRole: worker.jobRole,
      dailyRate: worker.dailyRate,
      hourlyRate: hourlyRate,
      daysPresent,
      totalExtraHours,
      basePay,
      overtimePay,
      totalPay
    };
  };

  // Delete worker
  const handleDeleteWorker = (id: number) => {
    setWorkers(workers.filter(w => w.id !== id));
    toast({
      title: "Supprimé",
      description: "Ouvrier supprimé"
    });
  };

  // Delete attendance
  const handleDeleteAttendance = (id: number) => {
    setAttendanceRecords(attendanceRecords.filter(r => r.id !== id));
    toast({
      title: "Supprimé",
      description: "Pointage supprimé"
    });
  };

  // Get job role label
  const getJobRoleLabel = (value: string) => {
    const role = JOB_ROLES.find(r => r.value === value);
    return role ? role.nameFr : value;
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
            Gestion des Ressources Humaines
          </h1>
          <p className="text-muted-foreground text-lg mt-1">
            🇲🇦 Système de paie marocain - Cycles de 15 jours
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-blue-500" onClick={() => setActiveTab('workers')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Ouvriers</CardTitle>
            <Users className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{workers.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Actifs</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-green-500" onClick={() => setActiveTab('attendance')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pointages Aujourd'hui</CardTitle>
            <ClipboardList className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {attendanceRecords.filter(r => r.date === new Date().toISOString().split('T')[0]).length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Enregistrements</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow border-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cycle Actuel</CardTitle>
            <Calendar className="h-5 w-5 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-purple-600">
              {currentCycle.start && new Date(currentCycle.start).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
              {' - '}
              {currentCycle.end && new Date(currentCycle.end).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">15 jours</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-orange-500" onClick={() => setActiveTab('payroll')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Montant Total</CardTitle>
            <DollarSign className="h-5 w-5 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600">
              {workers.map(w => calculatePayrollForWorker(w.id)?.totalPay || 0).reduce((a, b) => a + b, 0).toFixed(0)} DH
            </div>
            <p className="text-xs text-muted-foreground mt-1">Ce cycle</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="dashboard" className="data-[state=active]:bg-indigo-500 data-[state=active]:text-white">
            <LayoutDashboard className="h-4 w-4 mr-2" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="workers" className="data-[state=active]:bg-blue-500 data-[state=active]:text-white">
            <Users className="h-4 w-4 mr-2" />
            Ouvriers
          </TabsTrigger>
          <TabsTrigger value="attendance" className="data-[state=active]:bg-green-500 data-[state=active]:text-white">
            <ClipboardList className="h-4 w-4 mr-2" />
            Pointage
          </TabsTrigger>
          <TabsTrigger value="timesheet" className="data-[state=active]:bg-purple-500 data-[state=active]:text-white">
            <Clock className="h-4 w-4 mr-2" />
            Feuille de Temps
          </TabsTrigger>
          <TabsTrigger value="payroll" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">
            <DollarSign className="h-4 w-4 mr-2" />
            Paie (15j)
          </TabsTrigger>
          <TabsTrigger value="report" className="data-[state=active]:bg-red-500 data-[state=active]:text-white">
            <FileText className="h-4 w-4 mr-2" />
            Rapport PDF
          </TabsTrigger>
        </TabsList>

        {/* DASHBOARD TAB */}
        <TabsContent value="dashboard" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-2 border-blue-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-blue-700 dark:text-blue-300 flex items-center justify-between">
                  Total Ouvriers
                  <Users className="h-5 w-5" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold text-blue-700 dark:text-blue-300">{workers.length}</div>
                <p className="text-xs text-muted-foreground mt-1">Ouvriers actifs</p>
                <Button 
                  variant="link" 
                  className="text-xs p-0 h-auto mt-2"
                  onClick={() => setActiveTab('workers')}
                >
                  Voir tous →
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 border-2 border-green-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-green-700 dark:text-green-300 flex items-center justify-between">
                  Présents Aujourd'hui
                  <Activity className="h-5 w-5" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold text-green-700 dark:text-green-300">
                  {attendanceRecords.filter(r => r.date === new Date().toISOString().split('T')[0] && r.present).length}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  sur {workers.length} ouvriers
                </p>
                <Button 
                  variant="link" 
                  className="text-xs p-0 h-auto mt-2"
                  onClick={() => setActiveTab('attendance')}
                >
                  Enregistrer pointage →
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 border-2 border-purple-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-purple-700 dark:text-purple-300 flex items-center justify-between">
                  Cycle Actuel
                  <Calendar className="h-5 w-5" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold text-purple-700 dark:text-purple-300">
                  {currentCycle.start && new Date(currentCycle.start).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
                  {' - '}
                  {currentCycle.end && new Date(currentCycle.end).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
                </div>
                <p className="text-xs text-muted-foreground mt-1">15 jours</p>
                <Button 
                  variant="link" 
                  className="text-xs p-0 h-auto mt-2"
                  onClick={() => setActiveTab('timesheet')}
                >
                  Voir feuille de temps →
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 border-2 border-orange-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-orange-700 dark:text-orange-300 flex items-center justify-between">
                  Salaire à Payer
                  <TrendingUp className="h-5 w-5" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold text-orange-700 dark:text-orange-300">
                  {workers.map(w => calculatePayrollForWorker(w.id)?.totalPay || 0).reduce((a, b) => a + b, 0).toFixed(0)} DH
                </div>
                <p className="text-xs text-muted-foreground mt-1">Ce cycle (15j)</p>
                <Button 
                  variant="link" 
                  className="text-xs p-0 h-auto mt-2"
                  onClick={() => setActiveTab('payroll')}
                >
                  Voir détails →
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-950 dark:to-blue-950">
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-indigo-600" />
                  Actions Rapides
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-3">
                  <Button 
                    className="w-full justify-start bg-blue-600 hover:bg-blue-700"
                    onClick={() => {
                      setActiveTab('workers');
                      setIsWorkerDialogOpen(true);
                    }}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Ajouter un Ouvrier
                  </Button>
                  
                  <Button 
                    className="w-full justify-start bg-green-600 hover:bg-green-700"
                    onClick={() => setActiveTab('attendance')}
                  >
                    <ClipboardList className="mr-2 h-4 w-4" />
                    Enregistrer Pointage
                  </Button>
                  
                  <Button 
                    className="w-full justify-start bg-red-600 hover:bg-red-700"
                    onClick={() => setActiveTab('report')}
                  >
                    <FileText className="mr-2 h-4 w-4" />
                    Générer Rapport PDF/Excel
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950">
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  Statistiques du Cycle
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Total Jours Travaillés:</span>
                    <span className="text-lg font-bold">
                      {workers.reduce((sum, w) => sum + calculateWorkerTotals(w.id).totalDays, 0)} jours
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Heures Supplémentaires:</span>
                    <span className="text-lg font-bold">
                      {workers.reduce((sum, w) => sum + calculateWorkerTotals(w.id).totalHours, 0)} heures
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Taux de Présence:</span>
                    <span className="text-lg font-bold">
                      {workers.length > 0 ? (
                        ((workers.reduce((sum, w) => sum + calculateWorkerTotals(w.id).totalDays, 0) / 
                        (workers.length * (currentCycle.end ? 
                          Math.ceil((new Date(currentCycle.end).getTime() - new Date(currentCycle.start).getTime()) / (1000 * 60 * 60 * 24)) + 1 
                          : 15))) * 100).toFixed(0)
                      ) : 0}%
                    </span>
                  </div>

                  <div className="pt-2 border-t">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold">Montant Total:</span>
                      <span className="text-2xl font-bold text-orange-600">
                        {workers.map(w => calculatePayrollForWorker(w.id)?.totalPay || 0).reduce((a, b) => a + b, 0).toFixed(2)} DH
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader className="bg-gradient-to-r from-slate-50 to-gray-50 dark:from-slate-950 dark:to-gray-950">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-slate-600" />
                  Pointages Récents
                </CardTitle>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setActiveTab('attendance')}
                >
                  Voir tous
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {attendanceRecords.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <ClipboardList className="h-12 w-12 mx-auto mb-4 opacity-20" />
                  <p>Aucun pointage enregistré</p>
                  <Button 
                    variant="link" 
                    className="mt-2"
                    onClick={() => setActiveTab('attendance')}
                  >
                    Commencer le pointage →
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {attendanceRecords
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .slice(0, 5)
                    .map((record) => (
                      <div key={record.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent transition-colors">
                        <div className="flex items-center gap-3">
                          {record.present ? (
                            <Check className="h-5 w-5 text-green-600" />
                          ) : (
                            <X className="h-5 w-5 text-red-600" />
                          )}
                          <div>
                            <p className="font-medium">{record.workerName}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(record.date).toLocaleDateString('fr-FR', { 
                                weekday: 'short', 
                                day: '2-digit', 
                                month: 'short' 
                              })}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          {record.present ? (
                            <>
                              <Badge className="bg-green-600">Présent</Badge>
                              {record.extraHours > 0 && (
                                <p className="text-xs text-muted-foreground mt-1">
                                  +{record.extraHours}h supp.
                                </p>
                              )}
                            </>
                          ) : (
                            <Badge variant="destructive">Absent</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* WORKERS TAB */}
        <TabsContent value="workers" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Liste des Ouvriers</CardTitle>
                  <CardDescription>Gérer les ouvriers avec leurs fonctions et tarifs</CardDescription>
                </div>
                <Dialog open={isWorkerDialogOpen} onOpenChange={setIsWorkerDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      Ajouter Ouvrier
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Ajouter un Nouvel Ouvrier</DialogTitle>
                      <DialogDescription>Entrez les informations de l'ouvrier</DialogDescription>
                    </DialogHeader>
                    <div className="grid grid-cols-2 gap-4 py-4">
                      <div>
                        <Label htmlFor="firstName">Prénom *</Label>
                        <Input
                          id="firstName"
                          value={newWorker.firstName}
                          onChange={(e) => setNewWorker({ ...newWorker, firstName: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="lastName">Nom *</Label>
                        <Input
                          id="lastName"
                          value={newWorker.lastName}
                          onChange={(e) => setNewWorker({ ...newWorker, lastName: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="nationalId">CIN</Label>
                        <Input
                          id="nationalId"
                          placeholder="AB123456"
                          value={newWorker.nationalId}
                          onChange={(e) => setNewWorker({ ...newWorker, nationalId: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="cnssNumber">N° CNSS</Label>
                        <Input
                          id="cnssNumber"
                          placeholder="123456789"
                          value={newWorker.cnssNumber}
                          onChange={(e) => setNewWorker({ ...newWorker, cnssNumber: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="jobRole">Fonction *</Label>
                        <Select value={newWorker.jobRole} onValueChange={(val) => setNewWorker({ ...newWorker, jobRole: val })}>
                          <SelectTrigger id="jobRole">
                            <SelectValue placeholder="Sélectionner fonction" />
                          </SelectTrigger>
                          <SelectContent>
                            {JOB_ROLES.map((role) => (
                              <SelectItem key={role.value} value={role.value}>
                                {role.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="dailyRate">Tarif Journalier (DH) *</Label>
                        <Input
                          id="dailyRate"
                          type="number"
                          step="10"
                          placeholder="200"
                          value={newWorker.dailyRate}
                          onChange={(e) => setNewWorker({ ...newWorker, dailyRate: e.target.value })}
                        />
                        {newWorker.dailyRate && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Tarif horaire: {calculateHourlyRate(parseFloat(newWorker.dailyRate))} DH/h
                          </p>
                        )}
                      </div>
                      <div className="col-span-2">
                        <Label htmlFor="hireDate">Date d'Embauche</Label>
                        <Input
                          id="hireDate"
                          type="date"
                          value={newWorker.hireDate}
                          onChange={(e) => setNewWorker({ ...newWorker, hireDate: e.target.value })}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsWorkerDialogOpen(false)}>
                        Annuler
                      </Button>
                      <Button onClick={handleAddWorker}>
                        Ajouter
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nom Complet</TableHead>
                    <TableHead>Fonction</TableHead>
                    <TableHead>CIN</TableHead>
                    <TableHead>N° CNSS</TableHead>
                    <TableHead>Tarif/Jour</TableHead>
                    <TableHead>Tarif/Heure</TableHead>
                    <TableHead>Date Embauche</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {workers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                        Aucun ouvrier. Cliquez sur "Ajouter Ouvrier" pour commencer.
                      </TableCell>
                    </TableRow>
                  ) : (
                    workers.map((worker) => (
                      <TableRow key={worker.id}>
                        <TableCell className="font-medium">
                          {worker.firstName} {worker.lastName}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{getJobRoleLabel(worker.jobRole)}</Badge>
                        </TableCell>
                        <TableCell>{worker.nationalId || '-'}</TableCell>
                        <TableCell>{worker.cnssNumber || '-'}</TableCell>
                        <TableCell className="font-semibold">{worker.dailyRate} DH</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {calculateHourlyRate(worker.dailyRate)} DH
                        </TableCell>
                        <TableCell>{new Date(worker.hireDate).toLocaleDateString('fr-FR')}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteWorker(worker.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ATTENDANCE TAB */}
        <TabsContent value="attendance" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-1">
              <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950">
                <CardTitle className="text-lg">Enregistrer Pointage</CardTitle>
                <CardDescription>Présence + Heures supplémentaires</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <Label htmlFor="att-worker">Ouvrier *</Label>
                  <Select value={newAttendance.workerId} onValueChange={(val) => setNewAttendance({ ...newAttendance, workerId: val })}>
                    <SelectTrigger id="att-worker">
                      <SelectValue placeholder="Sélectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      {workers.map((worker) => (
                        <SelectItem key={worker.id} value={worker.id.toString()}>
                          {worker.firstName} {worker.lastName} - {getJobRoleLabel(worker.jobRole)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="att-date">Date</Label>
                  <Input
                    id="att-date"
                    type="date"
                    value={newAttendance.date}
                    onChange={(e) => setNewAttendance({ ...newAttendance, date: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="att-present">Statut</Label>
                  <Select 
                    value={newAttendance.present.toString()} 
                    onValueChange={(val) => setNewAttendance({ ...newAttendance, present: val === 'true' })}
                  >
                    <SelectTrigger id="att-present">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">
                        <div className="flex items-center gap-2">
                          <Check className="h-4 w-4 text-green-600" />
                          Présent
                        </div>
                      </SelectItem>
                      <SelectItem value="false">
                        <div className="flex items-center gap-2">
                          <X className="h-4 w-4 text-red-600" />
                          Absent
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="att-extra">Heures Supplémentaires</Label>
                  <Input
                    id="att-extra"
                    type="number"
                    step="0.5"
                    min="0"
                    placeholder="0"
                    value={newAttendance.extraHours}
                    onChange={(e) => setNewAttendance({ ...newAttendance, extraHours: e.target.value })}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Au-delà de 9h normales
                  </p>
                </div>
                <div>
                  <Label htmlFor="att-notes">Notes</Label>
                  <Input
                    id="att-notes"
                    placeholder="Remarques..."
                    value={newAttendance.notes}
                    onChange={(e) => setNewAttendance({ ...newAttendance, notes: e.target.value })}
                  />
                </div>
                <Button onClick={handleAddAttendance} className="w-full bg-green-600 hover:bg-green-700">
                  <Plus className="mr-2 h-4 w-4" />
                  Enregistrer Pointage
                </Button>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader className="bg-gradient-to-r from-slate-50 to-gray-50 dark:from-slate-950 dark:to-gray-950">
                <CardTitle>Historique des Pointages</CardTitle>
                <CardDescription>
                  {attendanceRecords.length} enregistrement(s)
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="max-h-[600px] overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead>Date</TableHead>
                        <TableHead>Ouvrier</TableHead>
                        <TableHead className="text-center">Présence</TableHead>
                        <TableHead className="text-center">H. Supp.</TableHead>
                        <TableHead>Notes</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {attendanceRecords.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            Aucun pointage enregistré
                          </TableCell>
                        </TableRow>
                      ) : (
                        attendanceRecords
                          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                          .map((record) => (
                            <TableRow key={record.id}>
                              <TableCell className="font-medium">
                                {new Date(record.date).toLocaleDateString('fr-FR', { 
                                  weekday: 'short', 
                                  day: '2-digit', 
                                  month: 'short' 
                                })}
                              </TableCell>
                              <TableCell>{record.workerName}</TableCell>
                              <TableCell className="text-center">
                                {record.present ? (
                                  <Badge className="bg-green-600">
                                    <Check className="h-3 w-3 mr-1" />
                                    Présent
                                  </Badge>
                                ) : (
                                  <Badge variant="destructive">
                                    <X className="h-3 w-3 mr-1" />
                                    Absent
                                  </Badge>
                                )}
                              </TableCell>
                              <TableCell className="text-center font-semibold">
                                {record.extraHours > 0 ? `${record.extraHours}h` : '-'}
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {record.notes || '-'}
                              </TableCell>
                              <TableCell className="text-right">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteAttendance(record.id)}
                                >
                                  <Trash2 className="h-4 w-4 text-red-600" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* TIMESHEET TAB - Monthly view */}
        <TabsContent value="timesheet" className="space-y-4">
          <Card>
            <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-950 dark:to-indigo-950">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl">Feuille de Temps - Cycle de 15 Jours</CardTitle>
                  <CardDescription>
                    {currentCycle.start && new Date(currentCycle.start).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}
                    {' au '}
                    {currentCycle.end && new Date(currentCycle.end).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-lg px-4 py-2">
                  <Calendar className="mr-2 h-4 w-4" />
                  15 jours
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-6">
                {workers.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Users className="h-12 w-12 mx-auto mb-4 opacity-20" />
                    <p>Aucun ouvrier. Ajoutez des ouvriers d'abord.</p>
                  </div>
                ) : (
                  workers.map((worker) => {
                    const cycleRecords = attendanceRecords.filter(r => 
                      r.workerId === worker.id &&
                      r.date >= currentCycle.start &&
                      r.date <= currentCycle.end
                    );

                    const daysPresent = cycleRecords.filter(r => r.present).length;
                    const totalExtraHours = cycleRecords.reduce((sum, r) => sum + r.extraHours, 0);

                    return (
                      <Card key={worker.id} className="border-2">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <CardTitle className="text-lg">
                                {worker.firstName} {worker.lastName}
                              </CardTitle>
                              <CardDescription>
                                <Badge variant="outline">{getJobRoleLabel(worker.jobRole)}</Badge>
                                {' • '}
                                {worker.dailyRate} DH/jour • {calculateHourlyRate(worker.dailyRate)} DH/heure
                              </CardDescription>
                            </div>
                            <div className="text-right">
                              <div className="text-2xl font-bold text-blue-600">{daysPresent} jours</div>
                              <div className="text-sm text-muted-foreground">{totalExtraHours}h supplémentaires</div>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-7 gap-2">
                            {cycleRecords.length === 0 ? (
                              <div className="col-span-7 text-center py-4 text-muted-foreground text-sm">
                                Aucun pointage pour ce cycle
                              </div>
                            ) : (
                              cycleRecords.map((record) => (
                                <div
                                  key={record.id}
                                  className={`p-2 rounded border text-center ${
                                    record.present ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                                  }`}
                                >
                                  <div className="text-xs font-medium">
                                    {new Date(record.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })}
                                  </div>
                                  <div className="text-xs text-muted-foreground">
                                    {record.present ? (
                                      record.extraHours > 0 ? `+${record.extraHours}h` : '✓'
                                    ) : (
                                      'Absent'
                                    )}
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* PAYROLL TAB - 15-day calculations */}
        <TabsContent value="payroll" className="space-y-4">
          <Card>
            <CardHeader className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-950 dark:to-red-950">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl">Paie - Cycle de 15 Jours</CardTitle>
                  <CardDescription>
                    Calculs automatiques: Tarif journalier + Heures supplémentaires (tarif/9)
                  </CardDescription>
                </div>
                <div className="text-right">
                  <div className="text-sm text-muted-foreground">Période</div>
                  <div className="text-lg font-semibold">
                    {currentCycle.start && new Date(currentCycle.start).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
                    {' - '}
                    {currentCycle.end && new Date(currentCycle.end).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Ouvrier</TableHead>
                    <TableHead>Fonction</TableHead>
                    <TableHead className="text-center">Tarif/J</TableHead>
                    <TableHead className="text-center">Tarif/H</TableHead>
                    <TableHead className="text-center">Jours</TableHead>
                    <TableHead className="text-center">H. Supp.</TableHead>
                    <TableHead className="text-right">Salaire Base</TableHead>
                    <TableHead className="text-right">H. Supp.</TableHead>
                    <TableHead className="text-right bg-green-50 dark:bg-green-950 font-bold">Total DH</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {workers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                        Aucun ouvrier
                      </TableCell>
                    </TableRow>
                  ) : (
                    <>
                      {workers.map((worker) => {
                        const payroll = calculatePayrollForWorker(worker.id);
                        if (!payroll) return null;

                        return (
                          <TableRow key={worker.id} className="hover:bg-muted/50">
                            <TableCell className="font-medium">{payroll.workerName}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{getJobRoleLabel(payroll.jobRole)}</Badge>
                            </TableCell>
                            <TableCell className="text-center">{payroll.dailyRate} DH</TableCell>
                            <TableCell className="text-center">{payroll.hourlyRate.toFixed(2)} DH</TableCell>
                            <TableCell className="text-center font-semibold">{payroll.daysPresent}</TableCell>
                            <TableCell className="text-center font-semibold">{payroll.totalExtraHours}h</TableCell>
                            <TableCell className="text-right">{payroll.basePay.toFixed(2)} DH</TableCell>
                            <TableCell className="text-right">{payroll.overtimePay.toFixed(2)} DH</TableCell>
                            <TableCell className="text-right font-bold text-lg bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-400">
                              {payroll.totalPay.toFixed(2)} DH
                            </TableCell>
                          </TableRow>
                        );
                      })}
                      <TableRow className="bg-primary/10 font-bold text-lg">
                        <TableCell colSpan={4}>TOTAL GÉNÉRAL</TableCell>
                        <TableCell className="text-center">
                          {workers.map(w => calculatePayrollForWorker(w.id)?.daysPresent || 0).reduce((a, b) => a + b, 0)}
                        </TableCell>
                        <TableCell className="text-center">
                          {workers.map(w => calculatePayrollForWorker(w.id)?.totalExtraHours || 0).reduce((a, b) => a + b, 0)}h
                        </TableCell>
                        <TableCell className="text-right">
                          {workers.map(w => calculatePayrollForWorker(w.id)?.basePay || 0).reduce((a, b) => a + b, 0).toFixed(2)} DH
                        </TableCell>
                        <TableCell className="text-right">
                          {workers.map(w => calculatePayrollForWorker(w.id)?.overtimePay || 0).reduce((a, b) => a + b, 0).toFixed(2)} DH
                        </TableCell>
                        <TableCell className="text-right text-xl text-green-700 dark:text-green-400">
                          {workers.map(w => calculatePayrollForWorker(w.id)?.totalPay || 0).reduce((a, b) => a + b, 0).toFixed(2)} DH
                        </TableCell>
                      </TableRow>
                    </>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Payroll Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-2 border-blue-300">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-blue-700 dark:text-blue-300">Salaires de Base</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-700 dark:text-blue-300">
                  {workers.map(w => calculatePayrollForWorker(w.id)?.basePay || 0).reduce((a, b) => a + b, 0).toFixed(0)} DH
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 border-2 border-purple-300">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-purple-700 dark:text-purple-300">Heures Supplémentaires</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-700 dark:text-purple-300">
                  {workers.map(w => calculatePayrollForWorker(w.id)?.overtimePay || 0).reduce((a, b) => a + b, 0).toFixed(0)} DH
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 border-2 border-green-300">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-green-700 dark:text-green-300">Total à Payer</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-700 dark:text-green-300">
                  {workers.map(w => calculatePayrollForWorker(w.id)?.totalPay || 0).reduce((a, b) => a + b, 0).toFixed(0)} DH
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* REPORT TAB - PDF/Excel Export */}
        <TabsContent value="report" className="space-y-4">
          <Card className="border-2 border-red-300">
            <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-950 dark:to-orange-950">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl flex items-center gap-2">
                    <FileText className="h-6 w-6 text-red-600" />
                    Rapport Officiel - Format PDF/Excel
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Export automatique avec toutes les données collectées (Workers → Attendance → Payroll)
                  </CardDescription>
                </div>
                <Link href="/hr/report">
                  <Button size="lg" className="bg-red-600 hover:bg-red-700">
                    <FileText className="mr-2 h-5 w-5" />
                    Ouvrir le Rapport Complet
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">📋 Format du Rapport</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-green-600 mt-0.5" />
                        <span><strong>En-tête:</strong> Entreprise, Chantier, Pointeur, Période</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-green-600 mt-0.5" />
                        <span><strong>Colonnes:</strong> Code, Nom, CIN, CNSS, Fonction, Date Embauche</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-green-600 mt-0.5" />
                        <span><strong>Jours:</strong> Colonnes J/H pour chaque jour (1-15 ou 16-30)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-green-600 mt-0.5" />
                        <span><strong>Totaux:</strong> Total J, Total H, Prix J, Prix H, Salaire 15j</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-green-600 mt-0.5" />
                        <span><strong>Signature:</strong> Colonne pour signature</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-green-600 mt-0.5" />
                        <span><strong>Ligne TOTAL:</strong> Sommes de tous les ouvriers</span>
                      </li>
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">⚡ Collecte Automatique</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200">
                        <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          Depuis Ouvriers
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          Nom, CIN, CNSS, Fonction, Tarif journalier, Tarif horaire, Date embauche
                        </p>
                      </div>

                      <div className="p-3 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200">
                        <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                          <ClipboardList className="h-4 w-4" />
                          Depuis Pointage
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          Présence quotidienne (J), Heures supplémentaires (H) pour chaque jour
                        </p>
                      </div>

                      <div className="p-3 bg-orange-50 dark:bg-orange-950 rounded-lg border border-orange-200">
                        <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                          <DollarSign className="h-4 w-4" />
                          Calculs Automatiques
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          Total jours, Total heures, Salaire = (Jours × Prix J) + (Heures × Prix H)
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 rounded-lg">
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-yellow-700" />
                  Cycle de 15 Jours
                </h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Le rapport supporte les deux périodes marocaines:
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-white dark:bg-slate-800 rounded border">
                    <strong className="text-sm">1ère quinzaine:</strong>
                    <p className="text-xs text-muted-foreground">Du 1 au 15 du mois</p>
                  </div>
                  <div className="p-3 bg-white dark:bg-slate-800 rounded border">
                    <strong className="text-sm">2ème quinzaine:</strong>
                    <p className="text-xs text-muted-foreground">Du 16 à la fin du mois</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 text-center">
                <Link href="/hr/report">
                  <Button size="lg" className="bg-red-600 hover:bg-red-700">
                    <FileText className="mr-2 h-5 w-5" />
                    Accéder au Rapport Complet
                  </Button>
                </Link>
                <p className="text-sm text-muted-foreground mt-3">
                  Cliquez pour voir le rapport complet avec options d'export Excel et PDF
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
