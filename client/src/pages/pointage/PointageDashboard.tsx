import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  ClipboardList, 
  Users, 
  Building2, 
  UserCheck, 
  Calendar, 
  FileSpreadsheet,
  TrendingUp,
  Clock
} from "lucide-react";

export default function PointageDashboard() {
  const quickActions = [
    {
      title: "Saisie du Pointage",
      description: "Enregistrer les heures travaillées",
      icon: ClipboardList,
      href: "/hr/pointage/entry",
      color: "bg-blue-500",
    },
    {
      title: "Liste des Travailleurs",
      description: "Gérer les travailleurs",
      icon: Users,
      href: "/hr/pointage/workers",
      color: "bg-green-500",
    },
    {
      title: "Rapport Mensuel",
      description: "Consulter les rapports",
      icon: FileSpreadsheet,
      href: "/hr/pointage/monthly-report",
      color: "bg-purple-500",
    },
    {
      title: "Gestion des Chantiers",
      description: "Gérer les sites de travail",
      icon: Building2,
      href: "/hr/pointage/chantiers",
      color: "bg-orange-500",
    },
    {
      title: "Gestion des Pointeurs",
      description: "Gérer les responsables pointage",
      icon: UserCheck,
      href: "/hr/pointage/pointeurs",
      color: "bg-pink-500",
    },
    {
      title: "Aperçu Pointages",
      description: "Vue d'ensemble des pointages",
      icon: Calendar,
      href: "/hr/pointage/overview",
      color: "bg-indigo-500",
    },
  ];

  const stats = [
    {
      title: "Total Travailleurs",
      value: "0",
      icon: Users,
      trend: "+0%",
      color: "text-blue-600",
    },
    {
      title: "Heures ce Mois",
      value: "0",
      icon: Clock,
      trend: "+0%",
      color: "text-green-600",
    },
    {
      title: "Montant Total",
      value: "0 MAD",
      icon: TrendingUp,
      trend: "+0%",
      color: "text-purple-600",
    },
    {
      title: "Chantiers Actifs",
      value: "0",
      icon: Building2,
      trend: "0",
      color: "text-orange-600",
    },
  ];

  return (
    <div className="container mx-auto py-8" data-testid="pointage-dashboard">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Tableau de Bord Pointage</h1>
        <p className="text-muted-foreground text-lg">
          Gestion complète du pointage et des travailleurs
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        {stats.map((stat, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stat.trend} par rapport au mois dernier
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Actions Rapides</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {quickActions.map((action, index) => (
            <Link key={index} href={action.href}>
              <Card className="hover:shadow-lg transition-all hover:scale-105 cursor-pointer h-full">
                <CardHeader>
                  <div className={`w-12 h-12 rounded-lg ${action.color} flex items-center justify-center mb-3`}>
                    <action.icon className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle className="text-lg">{action.title}</CardTitle>
                  <CardDescription>{action.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="ghost" className="w-full">
                    Accéder →
                  </Button>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Activity Section */}
      <Card>
        <CardHeader>
          <CardTitle>Activité Récente</CardTitle>
          <CardDescription>
            Les dernières actions de pointage
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Aucune activité récente</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
