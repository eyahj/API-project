'use client';

import { useState } from 'react';
import { 
  FileText, 
  Search, 
  Filter, 
  Download, 
  Calendar,
  CheckCircle2,
  Clock,
  XCircle,
  Banknote,
  ArrowUpRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { Reimbursement } from '@/types/user.types';
import { Link } from '@/i18n/routing';

// Mock Data
const MOCK_REIMBURSEMENTS: Reimbursement[] = [
  {
    id: 'R-2025-001',
    procedure_id: 123,
    request_date: '2025-12-20',
    processed_date: '2025-12-25',
    amount: 45.500,
    status: 'paid',
    type: 'Consultation Généraliste',
    provider_name: 'Dr. Sarah Ben Ali'
  },
  {
    id: 'R-2025-002',
    procedure_id: 124,
    request_date: '2025-12-22',
    processed_date: '2025-12-28',
    amount: 120.000,
    status: 'approved',
    type: 'Soins Dentaires',
    provider_name: 'Dr. Mohamed KalleL'
  },
  {
    id: 'R-2025-003',
    request_date: '2026-01-02',
    amount: 85.000,
    status: 'pending',
    type: 'Médicaments',
    provider_name: 'Pharmacie Centrale'
  },
  {
    id: 'R-2025-004',
    procedure_id: 126,
    request_date: '2025-11-15',
    processed_date: '2025-11-20',
    amount: 0,
    status: 'rejected',
    type: 'Optique',
    rejection_reason: 'Plafond dépassé'
  }
];

export default function ReimbursementsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-100 text-green-700 border-none hover:bg-green-200"> Payé </Badge>;
      case 'approved':
        return <Badge className="bg-blue-100 text-blue-700 border-none hover:bg-blue-200"> Approuvé </Badge>;
      case 'pending':
        return <Badge className="bg-orange-100 text-orange-700 border-none hover:bg-orange-200"> En traitement </Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-700 border-none hover:bg-red-200"> Rejeté </Badge>;
      default:
        return <Badge variant="outline"> Inconnu </Badge>;
    }
  };

  const filteredReimbursements = MOCK_REIMBURSEMENTS.filter(item => {
    const matchesSearch = 
      item.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.provider_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter ? item.status === statusFilter : true;
    
    return matchesSearch && matchesStatus;
  });

  const totalReimbursed = MOCK_REIMBURSEMENTS
    .filter(r => r.status === 'paid' || r.status === 'approved')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const pendingAmount = MOCK_REIMBURSEMENTS
    .filter(r => r.status === 'pending')
    .reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900">
            Historique des Remboursements
          </h1>
          <p className="text-slate-500 mt-1">
            Suivez vos remboursements et paiements
          </p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          Exporter l'historique
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-none shadow-md bg-gradient-to-br from-green-50 to-white">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-green-600 mb-1">Total Remboursé (2025)</p>
                <h3 className="text-3xl font-black text-slate-900">{totalReimbursed.toFixed(3)} TND</h3>
              </div>
              <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center text-green-600">
                <Banknote className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md bg-gradient-to-br from-orange-50 to-white">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-orange-600 mb-1">En cours de traitement</p>
                <h3 className="text-3xl font-black text-slate-900">{pendingAmount.toFixed(3)} TND</h3>
              </div>
              <div className="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center text-orange-600">
                <Clock className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md bg-white">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-slate-500 mb-1">Dernier Paiement</p>
                <h3 className="text-3xl font-black text-slate-900">
                  {new Date(MOCK_REIMBURSEMENTS[0].processed_date!).toLocaleDateString('fr-FR')}
                </h3>
              </div>
              <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                <Calendar className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-lg">
        <CardHeader className="border-b border-slate-100">
          <div className="flex flex-col md:flex-row gap-4 justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input 
                placeholder="Rechercher (ID, type, prestataire)..." 
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <Filter className="h-4 w-4" />
                    Filtrer par statut
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setStatusFilter(null)}>Tout</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter('paid')}>Payé</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter('approved')}>Approuvé</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter('pending')}>En traitement</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter('rejected')}>Rejeté</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 hover:bg-slate-50">
                <TableHead>Référence</TableHead>
                <TableHead>Type de soin</TableHead>
                <TableHead>Date demande</TableHead>
                <TableHead>Montant</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReimbursements.length > 0 ? (
                filteredReimbursements.map((item) => (
                  <TableRow key={item.id} className="hover:bg-slate-50">
                    <TableCell className="font-medium text-primary">
                      {item.id}
                      <div className="text-xs text-slate-500 font-normal mt-0.5">
                        {item.provider_name || 'N/A'}
                      </div>
                    </TableCell>
                    <TableCell>{item.type}</TableCell>
                    <TableCell>{new Date(item.request_date).toLocaleDateString('fr-FR')}</TableCell>
                    <TableCell className="font-bold">
                      {item.amount.toFixed(3)} TND
                    </TableCell>
                    <TableCell>{getStatusBadge(item.status)}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon">
                        <ArrowUpRight className="h-4 w-4 text-slate-400" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-slate-500">
                    Aucun remboursement trouvé
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
