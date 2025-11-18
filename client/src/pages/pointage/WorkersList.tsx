import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Edit, Eye, Users } from "lucide-react";

export default function WorkersList() {
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch workers
  const { data: workers = [], isLoading } = useQuery<any[]>({
    queryKey: ['/api/hr/workers'],
  });

  const filteredWorkers = workers.filter((worker: any) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      worker.firstName?.toLowerCase().includes(searchLower) ||
      worker.lastName?.toLowerCase().includes(searchLower) ||
      worker.nationalId?.toLowerCase().includes(searchLower) ||
      worker.cnssNumber?.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="container mx-auto py-8" data-testid="workers-list">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Liste des Travailleurs</h1>
          <p className="text-muted-foreground">
            Gérez les informations des travailleurs
          </p>
        </div>
        <Link href="/hr/pointage/workers/add">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Ajouter un Travailleur
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Travailleurs
              </CardTitle>
              <CardDescription>
                Liste complète des travailleurs enregistrés
              </CardDescription>
            </div>
            <div className="w-64">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Chargement...</div>
          ) : filteredWorkers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchTerm ? "Aucun travailleur trouvé" : "Aucun travailleur enregistré"}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom Complet</TableHead>
                  <TableHead>CIN</TableHead>
                  <TableHead>CNSS</TableHead>
                  <TableHead>Fonction</TableHead>
                  <TableHead>Téléphone</TableHead>
                  <TableHead>Date d'Embauche</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredWorkers.map((worker: any) => (
                  <TableRow key={worker.id}>
                    <TableCell className="font-medium">
                      {worker.firstName} {worker.lastName}
                    </TableCell>
                    <TableCell>{worker.nationalId || '-'}</TableCell>
                    <TableCell>{worker.cnssNumber || '-'}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {worker.jobPosition?.name || 'N/A'}
                      </Badge>
                    </TableCell>
                    <TableCell>{worker.phone || '-'}</TableCell>
                    <TableCell>
                      {worker.hireDate ? new Date(worker.hireDate).toLocaleDateString('fr-FR') : '-'}
                    </TableCell>
                    <TableCell>
                      <Badge variant={worker.isActive ? "default" : "secondary"}>
                        {worker.isActive ? 'Actif' : 'Inactif'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex justify-center gap-2">
                        <Link href={`/hr/pointage/workers/edit/${worker.id}`}>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Link href={`/hr/pointage/workers/view/${worker.id}`}>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                      </div>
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
