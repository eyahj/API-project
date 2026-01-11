'use client';

import { useState, useEffect } from 'react';
import { useRouter } from '@/i18n/routing';
import { 
  FileText, 
  AlertCircle, 
  CheckCircle2, 
  MapPin, 
  TrendingUp,
  Clock,
  Calculator,
  ShieldAlert
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { userService } from '@/services/user.service';
import { Link } from '@/i18n/routing';
import { Spinner } from '@/components/ui/spinner';
import { PlafondChart } from '@/components/dashboard/PlafondChart';
import type { PlafondInfo } from '@/types/user.types';
import apiClient from "@/lib/api/client";
import { API_ROUTES } from "@/lib/utils/constants";

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [plafond, setPlafond] = useState<PlafondInfo | null>(null);
  const [recentSubmissions, setRecentSubmissions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const currentDate = new Date().toLocaleDateString('fr-FR', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const data = await userService.getProfile();
        setPlafond(data.plafond);
        
        // Fetch Submissions using apiClient
        const { data: subRes } = await apiClient.get(API_ROUTES.SUBMISSIONS.LIST);
        if(subRes.data) {
            setRecentSubmissions(subRes.data);
        }
      } catch (err: any) {
        console.error("Failed to fetch dashboard data:", err);
        // If authentication error (401/422), redirect to login
        if (err.response?.status === 401 || err.response?.status === 422) {
          router.push('/auth/login');
        }
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    } else {
      setIsLoading(false);
    }
  }, [user, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-4xl font-black tracking-tight text-slate-900">
             Bonjour, <span className="text-primary">{user?.first_name}</span> !
           </h1>
           <p className="text-slate-500 mt-1 capitalize font-medium">
             {currentDate}
           </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="shadow-sm" asChild>
             <Link href="/section-b/calculator">Simuler des coûts</Link>
          </Button>
          <Link href="/dashboard/procedures/new">
             <Button className="shadow-lg shadow-primary/20">Nouvelle demande</Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Link href="/dashboard/procedures" className="block">
          <Card className="border-none shadow-md hover:shadow-lg transition-shadow bg-white h-full">
             <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
               <CardTitle className="text-xs font-bold uppercase text-slate-400 tracking-wider">Demandes en cours</CardTitle>
               <div className="h-8 w-8 rounded-lg bg-orange-50 flex items-center justify-center">
                  <Clock className="h-4 w-4 text-orange-500" />
               </div>
             </CardHeader>
             <CardContent>
               <div className="text-3xl font-black text-slate-900">
                 {recentSubmissions.filter(s => ['Soumis', 'En Révision', 'Brouillon'].includes(s.status)).length}
               </div>
               <p className="text-xs text-slate-500 mt-1">
                 {recentSubmissions.filter(s => ['Soumis', 'En Révision'].includes(s.status)).length} en attente de validation
               </p>
             </CardContent>
          </Card>
        </Link>
        
        <Card className="border-none shadow-md hover:shadow-lg transition-shadow bg-white">
           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
             <CardTitle className="text-xs font-bold uppercase text-slate-400 tracking-wider">Plafond Utilisé</CardTitle>
             <div className="h-8 w-8 rounded-lg bg-red-50 flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-red-500" />
             </div>
           </CardHeader>
           <CardContent>
             <div className="text-3xl font-black text-slate-900">
               {plafond?.used.toFixed(3)} <span className="text-sm font-normal text-slate-400">TND</span>
             </div>
             <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2">
                <div 
                  className="bg-red-500 h-full rounded-full" 
                  style={{ width: `${Math.min((plafond?.used || 0) / (plafond?.annual_total || 1) * 100, 100)}%` }}
                />
             </div>
           </CardContent>
        </Card>
        
        <Card className="border-none shadow-md hover:shadow-lg transition-shadow bg-white">
           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
             <CardTitle className="text-xs font-bold uppercase text-slate-400 tracking-wider">Ma Filière</CardTitle>
             <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center">
                <ShieldAlert className="h-4 w-4 text-blue-500" />
             </div>
           </CardHeader>
           <CardContent>
              <div className="text-2xl font-black text-slate-900 capitalize">
                {user?.filiere === 'reimbursement' ? 'Filière Libre' : user?.filiere || 'Publique'}
              </div>
             <p className="text-xs text-slate-500 mt-1">Regime: {user?.coverage_type || 'Général'}</p>
           </CardContent>
        </Card>
        
        <Card className="border-none shadow-md hover:shadow-lg transition-shadow bg-slate-900 text-white">
           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
             <CardTitle className="text-xs font-bold uppercase text-slate-500 tracking-wider">Disponible</CardTitle>
             <div className="h-8 w-8 rounded-lg bg-white/10 flex items-center justify-center">
                <Calculator className="h-4 w-4 text-green-400" />
             </div>
           </CardHeader>
           <CardContent>
             <div className="text-3xl font-black text-green-400">
                {plafond?.available.toFixed(3)} <span className="text-sm font-normal text-slate-500">TND</span>
             </div>
             <p className="text-xs text-slate-400 mt-1">Plafond annuel validé</p>
           </CardContent>
        </Card>
      </div>

      {/* Plafond Visualization */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-none shadow-lg">
          <CardHeader className="border-b border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-bold">Suivi de Consommation</CardTitle>
                <CardDescription>Votre plafond annuel {new Date().getFullYear()}</CardDescription>
              </div>
              <Link href="/dashboard/procedures">
                <Button variant="ghost" size="sm">Voir détails</Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {plafond ? (
              <div className="grid md:grid-cols-2 gap-8">
                <PlafondChart
                  annual_total={plafond.annual_total}
                  used={plafond.used}
                  pending={plafond.pending}
                  available={plafond.available}
                />
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-slate-700 mb-3">Répartition par catégorie</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                        <span className="text-sm text-slate-600">Consultations</span>
                        <span className="text-sm font-bold text-slate-900">~{(plafond.used * 0.3).toFixed(0)} TND</span>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                        <span className="text-sm text-slate-600">Médicaments</span>
                        <span className="text-sm font-bold text-slate-900">~{(plafond.used * 0.4).toFixed(0)} TND</span>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                        <span className="text-sm text-slate-600">Examens</span>
                        <span className="text-sm font-bold text-slate-900">~{(plafond.used * 0.2).toFixed(0)} TND</span>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                        <span className="text-sm text-slate-600">Autres</span>
                        <span className="text-sm font-bold text-slate-900">~{(plafond.used * 0.1).toFixed(0)} TND</span>
                      </div>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-slate-100">
                    <p className="text-xs text-slate-500 mb-2">Conseils</p>
                    <div className="p-3 rounded-lg bg-blue-50 border border-blue-100">
                      <p className="text-xs text-blue-800">
                        💡 Utilisez la filière publique pour optimiser votre plafond et bénéficier de meilleurs remboursements.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-64">
                <Spinner />
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardHeader className="border-b border-slate-100">
            <CardTitle className="text-lg font-bold">Actions Rapides</CardTitle>
            <CardDescription>Accès direct aux services</CardDescription>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            <Link href="/section-e">
              <div className="p-4 rounded-lg border-2 border-slate-200 hover:border-primary hover:bg-primary/5 transition-all cursor-pointer group">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
                    <MapPin className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Prestataires</p>
                    <p className="text-xs text-slate-500">Trouver un médecin</p>
                  </div>
                </div>
              </div>
            </Link>

            <Link href="/section-d/medications">
              <div className="p-4 rounded-lg border-2 border-slate-200 hover:border-primary hover:bg-primary/5 transition-all cursor-pointer group">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Médicaments</p>
                    <p className="text-xs text-slate-500">Rechercher</p>
                  </div>
                </div>
              </div>
            </Link>

            <Link href="/section-f">
              <div className="p-4 rounded-lg border-2 border-slate-200 hover:border-primary hover:bg-primary/5 transition-all cursor-pointer group">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Guide des documents</p>
                    <p className="text-xs text-slate-500">Réf. pièces jointes</p>
                  </div>
                </div>
              </div>
            </Link>

            <Link href="/section-b/calculator">
              <div className="p-4 rounded-lg border-2 border-slate-200 hover:border-primary hover:bg-primary/5 transition-all cursor-pointer group">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
                    <Calculator className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Calculateur</p>
                    <p className="text-xs text-slate-500">Simuler coûts</p>
                  </div>
                </div>
              </div>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Areas */}
      <div className="grid gap-8 md:grid-cols-7 ">
        {/* Recent Activity (4 cols) */}
        <Card className="md:col-span-4 border-slate-200 shadow-sm border-none bg-white">
          <CardHeader className="border-b border-slate-50">
            <CardTitle>Activités Récentes</CardTitle>
            <CardDescription>
              Historique de vos dernières interactions et demandes.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-6">
              {recentSubmissions && recentSubmissions.length > 0 ? (
                recentSubmissions.slice(0, 5).map((sub: any, i: number) => (
                  <Link key={i} href={`/dashboard/procedures/${sub.id}`}>
                    <div className="flex items-center p-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer mb-2">
                      <div className={`h-10 w-10 rounded-xl flex items-center justify-center mr-4 ${
                        sub.status === 'Accepté' ? 'bg-green-50 text-green-500' :
                        sub.status === 'Rejeté' ? 'bg-red-50 text-red-500' :
                        'bg-orange-50 text-orange-500'
                      }`}>
                        <FileText className="h-5 w-5" />
                      </div>
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold text-slate-900 leading-none">
                        {sub.category === 'reimbursement' ? 'Remboursement' : 
                         sub.category === 'prior_approval' ? 'Accord Préalable' : 
                         sub.category} - {sub.procedure_type}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(sub.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className={`ml-auto font-bold text-xs px-2 py-1 rounded-full border border-slate-100 bg-white ${
                        sub.status === 'Accepté' ? 'text-green-600' :
                        sub.status === 'Rejeté' ? 'text-red-600' :
                        'text-orange-600'
                    }`}>
                      {sub.status}
                    </div>
                  </div>
                  </Link>
                ))
              ) : (
                <div className="text-center py-8 text-slate-500">
                   Aucune activité récente.
                </div>
              )}
            </div>
            <div className="mt-8 pt-4">
              <Link href="/dashboard/history">
                <Button variant="ghost" className="w-full text-primary font-bold">
                  Voir tout l'historique
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
        
        {/* Notifications / Alerts (3 cols) */}
        <Card className="md:col-span-3 border-slate-200 shadow-sm border-none bg-white">
          <CardHeader className="border-b border-slate-50">
            <CardTitle>Notifications</CardTitle>
            <CardDescription>
              Messages importants de la CNAM.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="flex gap-4 p-5 rounded-2xl bg-orange-50/50 border border-orange-100">
               <AlertCircle className="h-5 w-5 text-orange-600 shrink-0 mt-0.5" />
               <div className="space-y-2">
                 <h4 className="text-sm font-bold text-orange-900">Renouvellement Carnet</h4>
                 <p className="text-xs text-orange-700 leading-relaxed">Votre carnet de soins arrive à expiration dans 30 jours. Pensez à demander son renouvellement.</p>
                 <Button size="sm" variant="link" className="px-0 h-auto text-orange-900 underline font-bold">Renouveler maintenant</Button>
               </div>
            </div>
            
            <div className="flex gap-4 p-5 rounded-2xl bg-blue-50/50 border border-blue-100">
               <FileText className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
               <div className="space-y-2">
                 <h4 className="text-sm font-bold text-blue-800">Nouveau document</h4>
                 <p className="text-xs text-blue-700 leading-relaxed">Votre relevé annuel de remboursement est disponible au téléchargement.</p>
               </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
