'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { sectionCService } from '@/services/section-c.service';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import Container from '@/components/layout/Container';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Stethoscope, ArrowLeft, Info, Landmark, UserCheck } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function ConsultationsPage() {
  const [search, setSearch] = useState('');
  
  const { data: consultations, isLoading, error } = useQuery({
    queryKey: ['consultations'],
    queryFn: sectionCService.getConsultations,
  });

  const filtered = consultations?.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.name_ar?.includes(search) ||
    c.professional_type.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (error) return <div className="text-red-500 text-center py-20">Erreur de chargement des consultations.</div>;

  return (
    <Container className="py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link href="/section-c" className="text-sm text-slate-500 hover:text-primary flex items-center gap-1 mb-2 w-fit">
            <ArrowLeft className="h-4 w-4" /> Retour aux catégories
          </Link>
          <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <Stethoscope className="text-blue-600 h-8 w-8" /> Consultations Médicales
            </h1>
            <p className="text-xl text-slate-400 font-arabic text-right mb-2" dir="rtl">
              الاستشارات الطبية
            </p>
          </div>
          <p className="text-slate-500 max-w-2xl">
            Retrouvez les tarifs officiels CNAM et les conditions d'accès aux soins chez les prestataires conventionnés.
          </p>
        </div>
      </div>

      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-primary transition-colors" />
        <Input
          placeholder="Rechercher une consultation ou spécialité (ex: Généraliste, طبيب عام...)"
          className="pl-12 h-14 text-lg rounded-xl border-slate-200 shadow-sm focus-visible:ring-primary/20 transition-all"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid gap-6">
        {filtered?.length === 0 ? (
          <div className="text-center py-16 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
            <p className="text-slate-400 text-lg italic">Aucun résultat trouvé pour "{search}"</p>
          </div>
        ) : (
          filtered?.map((item) => (
            <Card key={item.id} className="overflow-hidden border-slate-200 hover:shadow-lg transition-all duration-300 group">
              <CardContent className="p-0">
                <div className="flex flex-col lg:flex-row">
                  {/* Left Side: General Info */}
                  <div className="flex-1 p-6 lg:border-r border-slate-100">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-xl group-hover:text-primary transition-colors">{item.name}</h3>
                          <Badge variant="outline" className="font-mono text-[10px] text-slate-400 border-slate-200">
                            {item.code}
                          </Badge>
                        </div>
                        <p className="text-lg text-slate-400 font-arabic" dir="rtl">{item.name_ar}</p>
                      </div>
                      <Badge className="bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 px-3 py-1">
                        {item.professional_type}
                      </Badge>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4 mb-6">
                      <div className="bg-slate-50 p-4 rounded-xl space-y-1 border border-slate-100">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-400">
                          <Landmark className="h-3 w-3" /> Tarif Conventionnel
                        </div>
                        <div className="text-2xl font-bold text-slate-900">{item.tarif_conventionnel} DT</div>
                        <p className="text-[10px] text-slate-500 italic">Fixé par arrêté ministériel</p>
                      </div>

                      <div className="bg-blue-50/50 p-4 rounded-xl space-y-1 border border-blue-100/50">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase text-blue-400">
                          <UserCheck className="h-3 w-3" /> Accès Filière
                        </div>
                        <div className="space-y-1">
                          {typeof item.filiere_access === 'object' && !Array.isArray(item.filiere_access) ? (
                            Object.entries(item.filiere_access).map(([key, value]) => (
                              <div key={key} className="text-sm flex items-start gap-2">
                                <span className="font-semibold text-blue-700 min-w-[60px]">{key.replace('private_remb', 'Privé')}:</span>
                                <span className="text-slate-600 line-clamp-1" title={value}>{value}</span>
                              </div>
                            ))
                          ) : (
                            <div className="text-sm text-slate-600">{Array.isArray(item.filiere_access) ? item.filiere_access[0] : item.filiere_access}</div>
                          )}
                        </div>
                      </div>
                    </div>

                    <p className="text-slate-500 text-sm leading-relaxed flex items-start gap-2">
                      <Info className="h-4 w-4 text-slate-300 shrink-0 mt-0.5" />
                      {item.description}
                    </p>
                  </div>

                  {/* Right Side: Reimbursement Details */}
                  <div className="lg:w-80 bg-slate-50/50 p-6 flex flex-col justify-center gap-6 border-t lg:border-t-0 border-slate-100">
                    <Tabs defaultValue="private" className="w-full">
                      <TabsList className="grid w-full grid-cols-2 bg-slate-200/50 rounded-lg h-9">
                        <TabsTrigger value="public" className="text-xs rounded-md">Secteur Public</TabsTrigger>
                        <TabsTrigger value="private" className="text-xs rounded-md">Privé (Remb)</TabsTrigger>
                      </TabsList>
                      
                      <TabsContent value="public" className="mt-4 space-y-4">
                        <div className="text-center">
                          <div className="text-xs font-semibold uppercase text-slate-400 mb-1">Ticket Modérateur</div>
                          <div className="text-3xl font-black text-slate-700">{item.reimbursement?.public?.ticket || '1-2 DT'}</div>
                          <div className="text-xs text-slate-500 mt-2">Le reste est couvert à 100%</div>
                        </div>
                      </TabsContent>

                      <TabsContent value="private" className="mt-4 space-y-4">
                        <div className="text-center">
                          <div className="text-xs font-semibold uppercase text-blue-400 mb-1">Taux de Remboursement</div>
                          <div className="text-4xl font-black text-blue-600">{item.reimbursement?.private_remb?.rate || item.coverage_rate + '%'}</div>
                          <div className="text-xs text-blue-500 mt-2">Calculé sur le tarif conventionnel</div>
                        </div>
                        
                        {item.reimbursement?.private_remb && (
                          <div className="space-y-2 border-t border-slate-200 pt-4">
                            <div className="flex justify-between text-xs">
                              <span className="text-slate-500">Pris en charge (CNAM):</span>
                              <span className="font-bold text-green-600">{item.reimbursement.private_remb.cnam_pays} DT</span>
                            </div>
                            <div className="flex justify-between text-xs">
                              <span className="text-slate-500">À votre charge:</span>
                              <span className="font-bold text-red-600">{item.reimbursement.private_remb.user_pays} DT</span>
                            </div>
                          </div>
                        )}
                      </TabsContent>
                    </Tabs>
                    
                    <Button variant="ghost" size="sm" className="w-full text-blue-600 hover:bg-blue-100 hover:text-blue-700 text-xs">
                      Voir plus de détails
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </Container>
  );
}
