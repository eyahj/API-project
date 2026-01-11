'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { sectionCService } from '@/services/section-c.service';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import Container from '@/components/layout/Container';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Pill, ArrowLeft, CheckCircle2, ShieldCheck, Microscope, Monitor, Activity, Syringe, HeartPulse, Stethoscope, Hospital, Info } from 'lucide-react';
import { Link } from '@/i18n/routing';

const coverageIcons: Record<string, any> = {
  consultations: <Stethoscope className="h-4 w-4" />,
  medications: <Pill className="h-4 w-4" />,
  analyses: <Microscope className="h-4 w-4" />,
  devices: <Monitor className="h-4 w-4" />,
  hospitalization: <Hospital className="h-4 w-4" />,
  procedures: <Activity className="h-4 w-4" />,
};

export default function APCIPage() {
  const [search, setSearch] = useState('');
  
  const { data: list, isLoading, error } = useQuery({
    queryKey: ['apci-list'],
    queryFn: sectionCService.getAPCIList,
  });

  const filtered = list?.filter(item => 
    item.name_fr.toLowerCase().includes(search.toLowerCase()) || 
    item.name_ar.toLowerCase().includes(search.toLowerCase()) ||
    item.category?.toLowerCase().includes(search.toLowerCase()) ||
    item.code.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (error) return <div className="text-red-500 text-center py-20">Erreur de chargement de la liste APCI.</div>;

  return (
    <Container className="py-8 space-y-8">
      <div className="space-y-1">
        <Link href="/section-c" className="text-sm text-slate-500 hover:text-primary flex items-center gap-1 mb-2 w-fit">
          <ArrowLeft className="h-4 w-4" /> Retour aux catégories
        </Link>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
                <div className="p-4 bg-green-100/50 rounded-2xl border border-green-200">
                    <HeartPulse className="h-10 w-10 text-green-600" />
                </div>
                <div>
                    <h1 className="text-4xl font-black tracking-tight text-slate-900 mb-1">APCI</h1>
                    <p className="text-xl text-slate-400 font-arabic" dir="rtl">الأمراض طويلة الأمد</p>
                </div>
            </div>
            <div className="max-w-md bg-green-50 border border-green-100 p-4 rounded-xl flex gap-3">
                <ShieldCheck className="h-6 w-6 text-green-600 shrink-0 mt-1" />
                <p className="text-xs text-green-800 leading-relaxed font-medium">
                    Prise en charge à <span className="font-bold text-green-700">100%</span> des soins liés directement à ces pathologies chroniques (Secteur public et privé).
                </p>
            </div>
        </div>
      </div>

      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-green-500 transition-colors" />
        <Input
          placeholder="Rechercher une maladie, catégorie ou code (ex: Diabète, Maladie endocrinienne...)"
          className="pl-12 h-14 text-lg rounded-xl border-slate-200 shadow-sm focus-visible:ring-green-500/20 transition-all"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid gap-6">
        {filtered?.length === 0 ? (
          <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
            <p className="text-slate-400 text-lg italic">Aucun résultat trouvé pour "{search}"</p>
          </div>
        ) : (
          filtered?.map((item) => (
            <Card key={item.id} className="overflow-hidden border-slate-200 hover:shadow-xl transition-all duration-500 group">
              <div className="flex flex-col lg:flex-row">
                <div className="flex-1 p-6 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="space-y-1">
                            <div className="flex items-center gap-3 mb-1">
                                <Badge className="bg-green-600 text-white border-none text-[10px] py-0 px-2 font-mono">
                                    {item.code}
                                </Badge>
                                {item.category && (
                                    <Badge variant="outline" className="text-[10px] text-slate-400 border-slate-200">
                                        {item.category}
                                    </Badge>
                                )}
                            </div>
                            <h3 className="text-2xl font-bold group-hover:text-green-600 transition-colors">{item.name_fr}</h3>
                            <p className="text-xl text-slate-400 font-arabic mt-1" dir="rtl">{item.name_ar}</p>
                        </div>
                        <div className="flex items-center gap-2 text-3xl font-black text-green-600">
                            {item.icon && <span className="text-3xl filter grayscale group-hover:grayscale-0 transition-all">{item.icon}</span>}
                            <span>100%</span>
                        </div>
                    </div>

                    <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 flex items-start gap-3">
                        <Info className="h-5 w-5 text-slate-300 shrink-0 mt-0.5" />
                        <p className="text-sm text-slate-600 leading-relaxed italic">
                            {item.description}
                        </p>
                    </div>

                    {item.what_is_covered && (
                        <div className="space-y-3">
                            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400">Services couverts à 100%</h4>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                                {Object.entries(item.what_is_covered).map(([key, val]: [string, any]) => (
                                    <div key={key} className={`p-3 rounded-xl border flex flex-col items-center gap-2 text-center transition-all ${val.covered ? 'bg-white border-green-100 shadow-sm' : 'bg-slate-50 border-slate-100 opacity-40'}`}>
                                        <div className={`${val.covered ? 'text-green-500' : 'text-slate-300'}`}>
                                            {coverageIcons[key] || <Activity className="h-4 w-4" />}
                                        </div>
                                        <span className="text-[10px] font-bold capitalize text-slate-700">{key.replace('_', ' ')}</span>
                                        {val.covered && <Badge variant="secondary" className="text-[8px] bg-green-50 text-green-700 h-4 border-none">100%</Badge>}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {item.requirements && item.requirements.length > 0 && (
                    <div className="lg:w-80 bg-slate-50/80 p-6 border-t lg:border-t-0 lg:border-l border-slate-100">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 text-green-600" /> Conditions d'accès
                        </h4>
                        <div className="space-y-3">
                            {item.requirements.map((req, i) => (
                                <div key={i} className="flex items-start gap-3 p-3 bg-white rounded-xl shadow-sm border border-slate-100">
                                    <div className="h-5 w-5 rounded-full bg-green-50 flex items-center justify-center text-[10px] font-black text-green-600 shrink-0 border border-green-100">
                                        {i + 1}
                                    </div>
                                    <span className="text-xs text-slate-600 font-medium leading-normal">{req}</span>
                                </div>
                            ))}
                        </div>
                        <div className="mt-6 p-4 bg-amber-50/50 rounded-xl border border-amber-100 text-[10px] text-amber-700 italic">
                            Certains examens nécessitent un accord préalable du contrôle médical local.
                        </div>
                    </div>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </Container>
  );
}
