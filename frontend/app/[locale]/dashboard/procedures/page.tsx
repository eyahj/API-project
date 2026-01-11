'use client';

import { useState, useEffect } from 'react';
import { 
  FileText, 
  Plus, 
  Search, 
  Filter,
  Clock,
  CheckCircle2,
  XCircle,
  FileEdit,
  Calendar,
  ArrowRight,
  FileCheck,
  AlertCircle
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Link } from '@/i18n/routing';
import { cn } from '@/lib/utils/cn';
import apiClient from "@/lib/api/client";
import { API_ROUTES } from "@/lib/utils/constants";

const statusMapping: Record<string, string> = {
  'Brouillon': 'draft',
  'Soumis': 'submitted',
  'En Révision': 'in_review',
  'Accepté': 'completed',
  'Rejeté': 'rejected'
};

const statusConfig = {
  draft: {
    label: 'Brouillon',
    icon: FileEdit,
    color: 'text-slate-500',
    bg: 'bg-slate-50',
    border: 'border-slate-200'
  },
  in_review: {
    label: 'En Révision',
    icon: Clock,
    color: 'text-orange-600',
    bg: 'bg-orange-50',
    border: 'border-orange-200'
  },
  submitted: {
    label: 'Soumis',
    icon: CheckCircle2,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-200'
  },
  completed: {
    label: 'Accepté',
    icon: FileCheck,
    color: 'text-green-600',
    bg: 'bg-green-50',
    border: 'border-green-200'
  },
  rejected: {
    label: 'Rejeté',
    icon: AlertCircle,
    color: 'text-red-600',
    bg: 'bg-red-50',
    border: 'border-red-200'
  }
};

const procedureTypeLabels: Record<string, string> = {
  bs1: 'Bulletin de Soins (BS1)',
  ap: 'Accord Préalable',
  apci: 'APCI - Maladie Coûteuse',
  affiliation: 'Affiliation',
  carte_soin: 'Carte de Soins'
};

export default function ProceduresPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [procedures, setProcedures] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProcedures = async () => {
      try {
        const { data } = await apiClient.get(API_ROUTES.SUBMISSIONS.LIST);
        const mappedProcedures = data.data.map((p: any) => ({
          id: p.id,
          procedure_type: p.procedure_type,
          title: p.procedure_type.replace(/_/g, ' ').toUpperCase(), // Simple fallback
          status: statusMapping[p.status] || 'draft',
          original_status: p.status, // Keep original for display if needed
          created_at: p.created_at,
          updated_at: p.updated_at,
          notes: p.description || ''
        }));
        setProcedures(mappedProcedures);
      } catch (error) {
        console.error("Failed to fetch procedures", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProcedures();
  }, []);

  const filteredProcedures = procedures.filter(proc => {
    const matchesSearch = (proc.title && proc.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
                         (proc.notes && proc.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = filterStatus === 'all' || proc.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const stats = {
    total: procedures.length,
    drafts: procedures.filter(p => p.status === 'draft').length,
    in_review: procedures.filter(p => p.status === 'in_review' || p.status === 'submitted').length,
    completed: procedures.filter(p => p.status === 'completed').length
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-slate-900">
            Mes Procédures
          </h1>
          <p className="text-slate-500 mt-1 font-medium">
            Gérez vos demandes de prise en charge et remboursements
          </p>
        </div>
        <Link href="/dashboard/procedures/new">
          <Button className="shadow-lg shadow-primary/20 gap-2">
            <Plus className="h-4 w-4" />
            Nouvelle demande
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-none shadow-md bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">Total</p>
                <p className="text-3xl font-black text-slate-900 mt-2">{stats.total}</p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-slate-50 flex items-center justify-center">
                <FileText className="h-6 w-6 text-slate-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">Brouillons</p>
                <p className="text-3xl font-black text-slate-600 mt-2">{stats.drafts}</p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-slate-50 flex items-center justify-center">
                <FileEdit className="h-6 w-6 text-slate-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">En cours</p>
                <p className="text-3xl font-black text-orange-600 mt-2">{stats.in_review}</p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-orange-50 flex items-center justify-center">
                <Clock className="h-6 w-6 text-orange-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">Acceptés</p>
                <p className="text-3xl font-black text-green-600 mt-2">{stats.completed}</p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-green-50 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border-none shadow-md bg-white">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Rechercher une procédure..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={filterStatus === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterStatus('all')}
              >
                Tous
              </Button>
              <Button
                variant={filterStatus === 'in_progress' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterStatus('in_progress')}
              >
                En cours
              </Button>
              <Button
                variant={filterStatus === 'submitted' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterStatus('submitted')}
              >
                Soumis
              </Button>
              <Button
                variant={filterStatus === 'completed' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterStatus('completed')}
              >
                Terminés
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Procedures List */}
      <div className="space-y-4">
        {filteredProcedures.length === 0 ? (
          <Card className="border-none shadow-md bg-white">
            <CardContent className="p-12 text-center">
              <FileText className="h-16 w-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                Aucune procédure trouvée
              </h3>
              <p className="text-slate-500 mb-6">
                {searchQuery || filterStatus !== 'all' 
                  ? 'Essayez de modifier vos filtres de recherche'
                  : 'Commencez par créer votre première demande'}
              </p>
              {!searchQuery && filterStatus === 'all' && (
                <Link href="/dashboard/procedures/new">
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Nouvelle demande
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          filteredProcedures.map((procedure) => {
            const status = statusConfig[procedure.status as keyof typeof statusConfig];
            const StatusIcon = status.icon;

            return (
              <Card 
                key={procedure.id} 
                className="border-none shadow-md bg-white hover:shadow-lg transition-shadow cursor-pointer group"
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-start gap-4">
                        <div className={cn(
                          "h-12 w-12 rounded-xl flex items-center justify-center shrink-0",
                          status.bg
                        )}>
                          <FileText className={cn("h-6 w-6", status.color)} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-bold text-slate-900 mb-1">
                            {procedure.title}
                          </h3>
                          <p className="text-sm text-slate-500 mb-2">
                            {procedure.original_status} {/* Show backend status name like 'Soumis' */}
                          </p>
                          {procedure.notes && (
                            <p className="text-sm text-slate-600 line-clamp-2">
                              {procedure.notes}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-6 text-xs text-slate-500">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>Créé le {formatDate(procedure.created_at)}</span>
                        </div>
                        {procedure.updated_at !== procedure.created_at && (
                          <div className="flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5" />
                            <span>Mis à jour le {formatDate(procedure.updated_at)}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-3">
                      <div className={cn(
                        "flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold",
                        status.bg,
                        status.border,
                        status.color
                      )}>
                        <StatusIcon className="h-3.5 w-3.5" />
                        {status.label}
                      </div>
                      <Link href={`/dashboard/procedures/${procedure.id}`}>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="gap-2 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          Voir détails
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
