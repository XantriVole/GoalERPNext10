import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar, Users, Building2, ArrowRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

export default function PointageEntry() {
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState((currentDate.getMonth() + 1).toString());
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear().toString());
  const [selectedChantier, setSelectedChantier] = useState<string>("");
  const [selectedPointeur, setSelectedPointeur] = useState<string>("");

  // Fetch chantiers
  const { data: chantiers = [] } = useQuery<any[]>({
    queryKey: ['/api/hr/chantiers'],
  });

  // Fetch pointeurs
  const { data: pointeurs = [] } = useQuery<any[]>({
    queryKey: ['/api/hr/pointeurs'],
  });

  const months = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
  ];

  const years = Array.from({ length: 5 }, (_, i) => currentDate.getFullYear() - 2 + i);

  return (
    <div className="container mx-auto py-8" data-testid="pointage-entry">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Saisie de la Feuille de Temps</h1>
        <p className="text-muted-foreground">
          Sélectionnez le chantier, le mois et le pointeur pour commencer
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Période
            </CardTitle>
            <CardDescription>Sélectionnez le mois et l'année</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="month">Mois</Label>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger id="month">
                  <SelectValue placeholder="Sélectionnez le mois" />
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
            <div>
              <Label htmlFor="year">Année</Label>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger id="year">
                  <SelectValue placeholder="Sélectionnez l'année" />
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
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              Chantier
            </CardTitle>
            <CardDescription>Sélectionnez le chantier</CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={selectedChantier} onValueChange={setSelectedChantier}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionnez un chantier" />
              </SelectTrigger>
              <SelectContent>
                {chantiers.map((chantier: any) => (
                  <SelectItem key={chantier.id} value={chantier.id.toString()}>
                    {chantier.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Pointeur
            </CardTitle>
            <CardDescription>Sélectionnez le pointeur</CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={selectedPointeur} onValueChange={setSelectedPointeur}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionnez un pointeur" />
              </SelectTrigger>
              <SelectContent>
                {pointeurs.map((pointeur: any) => (
                  <SelectItem key={pointeur.id} value={pointeur.id.toString()}>
                    {pointeur.firstName} {pointeur.lastName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex gap-2">
          <Link href="/hr/pointage/chantiers">
            <Button variant="outline">
              <Building2 className="mr-2 h-4 w-4" />
              Gérer Chantiers
            </Button>
          </Link>
          <Link href="/hr/pointage/pointeurs">
            <Button variant="outline">
              <Users className="mr-2 h-4 w-4" />
              Gérer Pointeurs
            </Button>
          </Link>
        </div>

        <Link 
          href={`/hr/pointage/overview?month=${selectedMonth}&year=${selectedYear}&chantier=${selectedChantier}&pointeur=${selectedPointeur}`}
        >
          <Button 
            disabled={!selectedChantier || !selectedPointeur}
            className="w-full sm:w-auto"
          >
            Continuer
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
