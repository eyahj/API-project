'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { 
  FileText, 
  Clock, 
  CheckCircle2, 
  ChevronRight, 
  Calendar, 
  FileCheck, 
  AlertCircle,
  ArrowLeft,
  Upload,
  Plus,
  FileEdit
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link, useRouter } from '@/i18n/routing';
import { cn } from '@/lib/utils/cn';
import apiClient from "@/lib/api/client";
import { API_ROUTES } from "@/lib/utils/constants";

const statusConfig = {
  'Soumis': {
    label: 'Soumis',
    icon: CheckCircle2,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-200'
  },
  'En Révision': {
    label: 'En Révision',
    icon: Clock,
    color: 'text-orange-600',
    bg: 'bg-orange-50',
    border: 'border-orange-200'
  },
  'Accepté': {
    label: 'Accepté',
    icon: FileCheck,
    color: 'text-green-600',
    bg: 'bg-green-50',
    border: 'border-green-200'
  },
  'Rejeté': {
    label: 'Rejeté',
    icon: AlertCircle,
    color: 'text-red-600',
    bg: 'bg-red-50',
    border: 'border-red-200'
  },
  'Brouillon': {
    label: 'Brouillon',
    icon: FileEdit,
    color: 'text-slate-500',
    bg: 'bg-slate-50',
    border: 'border-slate-200'
  }
};

export default function ProcedureDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [procedure, setProcedure] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const { data } = await apiClient.get(API_ROUTES.SUBMISSIONS.DETAIL(id as string));
        setProcedure(data.data);
      } catch (error) {
        console.error("Failed to fetch detail", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchDetail();
  }, [id]);

  const handleSubmitRequest = async () => {
    try {
      await apiClient.post(`/submissions/${id}/submit`);
      // Re-fetch detail
      const { data } = await apiClient.get(API_ROUTES.SUBMISSIONS.DETAIL(id as string));
      setProcedure(data.data);
      alert("Demande soumise avec succès !");
    } catch (e: any) {
      console.error(e);
      alert("Erreur lors de la soumission: " + (e.response?.data?.message || e.message));
    }
  };

  const handleUpload = async () => {
      // Mock upload for now
      setIsUploading(true);
      try {
          await apiClient.post(API_ROUTES.SUBMISSIONS.UPLOAD(id as string), {
              document_name: "Document Justificatif",
              file_name: "justificatif.pdf"
          });
          // Refresh data
          const { data } = await apiClient.get(API_ROUTES.SUBMISSIONS.DETAIL(id as string));
          setProcedure(data.data);
      } catch(e) {
          console.error(e);
      } finally {
          setIsUploading(false);
      }
  }

  if (loading) return <div className="p-8 text-center font-bold">Chargement...</div>;
  if (!procedure) return <div className="p-8 text-center text-red-500 font-bold">Procédure non trouvée</div>;

  const status = statusConfig[procedure.status as keyof typeof statusConfig] || statusConfig['Soumis'];
  const StatusIcon = status.icon;

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Back Button */}
      <Link href="/dashboard/procedures">
          <Button variant="ghost" className="gap-2 mb-4">
              <ArrowLeft className="h-4 w-4" />
              Retour aux procédures
          </Button>
      </Link>

      {/* Header Card */}
      <Card className="border-none shadow-xl overflow-hidden bg-white">
          <div className={cn("h-2 w-full", status.color.replace('text-', 'bg-'))} />
          <CardHeader className="p-8">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  <div className="space-y-2">
                       <Badge variant="outline" className="uppercase tracking-wider font-bold text-slate-400">
                          {procedure.category}
                      </Badge>
                      <h1 className="text-3xl font-black text-slate-900 uppercase">
                          {procedure.procedure_type.replace(/_/g, ' ')}
                      </h1>
                      <div className="flex items-center gap-4 text-slate-500 text-sm font-medium">
                          <div className="flex items-center gap-1.5">
                              <Calendar className="h-4 w-4" />
                              Créé le {new Date(procedure.created_at).toLocaleDateString('fr-FR')}
                          </div>
                          <div className="flex items-center gap-1.5">
                              <Clock className="h-4 w-4" />
                              ID: {procedure.id.slice(0, 8)}...
                          </div>
                      </div>
                  </div>
                  <div className={cn(
                        "flex items-center gap-2 px-6 py-3 rounded-2xl border-2 text-sm font-black uppercase transition-all shadow-sm",
                        status.bg,
                        status.border,
                        status.color
                      )}>
                        <StatusIcon className="h-5 w-5" />
                        {status.label}
                  </div>
              </div>
              
              {procedure.status === 'Brouillon' && (
                  <div className="mt-8 p-6 bg-blue-50 border border-blue-100 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-4">
                      <div className="flex items-center gap-3">
                          <AlertCircle className="h-5 w-5 text-blue-500" />
                          <p className="text-sm text-blue-700 font-medium">
                              Votre dossier est prêt ? Soumettez-le pour qu'un agent CNAM puisse l'étudier.
                          </p>
                      </div>
                      <Button onClick={handleSubmitRequest} className="shadow-lg shadow-blue-500/20 px-8 py-6 rounded-xl font-bold gap-2">
                          <Plus className="h-5 w-5" />
                          Soumettre la demande
                      </Button>
                  </div>
              )}

              {procedure.status === 'Rejeté' && (
                  <div className="mt-8 p-6 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-4">
                      <AlertCircle className="h-6 w-6 text-red-500 shrink-0 mt-0.5" />
                      <div>
                          <p className="font-bold text-red-800 uppercase tracking-wide text-xs mb-1">Motif du rejet</p>
                          <p className="text-red-700 font-medium leading-relaxed">
                              {procedure.rejection_reason || "Non spécifié."}
                          </p>
                      </div>
                  </div>
              )}
          </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Main Info */}
          <div className="md:col-span-2 space-y-8">
                {/* description */}
                {procedure.description && (
                    <Card className="border-none shadow-md bg-white">
                        <CardHeader>
                            <CardTitle className="text-lg font-bold flex items-center gap-2">
                                <FileText className="h-5 w-5 text-primary" />
                                Description
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-slate-600 leading-relaxed">
                                {procedure.description}
                            </p>
                        </CardContent>
                    </Card>
                )}

                {/* Timeline History */}
                <Card className="border-none shadow-md bg-white">
                    <CardHeader>
                        <CardTitle className="text-lg font-bold flex items-center gap-2">
                            <Clock className="h-5 w-5 text-primary" />
                            Historique du dossier
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-6">
                            {procedure.history.map((h: any, idx: number) => (
                                <div key={idx} className="flex gap-4">
                                    <div className="flex flex-col items-center">
                                        <div className={cn(
                                            "h-3 w-3 rounded-full mt-1.5",
                                            idx === 0 ? "bg-primary" : "bg-slate-200"
                                        )} />
                                        {idx !== procedure.history.length - 1 && (
                                            <div className="w-0.5 h-full bg-slate-100 my-1" />
                                        )}
                                    </div>
                                    <div className="pb-4">
                                        <p className="font-bold text-slate-800">{h.status}</p>
                                        <p className="text-sm text-slate-500">{h.note}</p>
                                        <p className="text-xs text-slate-400 mt-1">
                                            {new Date(h.date).toLocaleString('fr-FR')}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
              {/* Financials if relevant */}
              <Card className="border-none shadow-md bg-white overflow-hidden">
                   <div className="bg-slate-900 p-4 text-white">
                       <p className="text-xs uppercase font-bold tracking-widest opacity-60">Coût Estimé</p>
                       <p className="text-2xl font-black">{procedure.estimated_cost} TND</p>
                   </div>
                   {procedure.actual_cost > 0 && (
                       <CardContent className="p-4 space-y-3">
                           <div>
                               <p className="text-xs font-bold text-slate-400 uppercase">Remboursement</p>
                               <p className="text-xl font-bold text-green-600">+{procedure.deducted_amount} TND</p>
                           </div>
                       </CardContent>
                   )}
              </Card>

              {/* Documents */}
              <Card className="border-none shadow-md bg-white">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                      <CardTitle className="text-lg font-bold">Documents</CardTitle>
                      <Button size="icon" variant="outline" className="h-8 w-8" onClick={handleUpload} disabled={isUploading}>
                          <Plus className="h-4 w-4" />
                      </Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                      {procedure.documents && procedure.documents.length > 0 ? (
                          procedure.documents.map((doc: any, idx: number) => (
                              <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 group">
                                  <div className="h-10 w-10 rounded-lg bg-white shadow-sm flex items-center justify-center text-primary">
                                      <FileText className="h-5 w-5" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                      <p className="text-sm font-bold text-slate-800 truncate">{doc.document_name}</p>
                                      <p className="text-xs text-slate-500">{doc.file_name}</p>
                                  </div>
                              </div>
                          ))
                      ) : (
                          <div className="text-center py-6">
                              <Upload className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                              <p className="text-xs text-slate-500">Aucun document</p>
                          </div>
                      )}
                  </CardContent>
              </Card>
          </div>
      </div>
    </div>
  );
}
