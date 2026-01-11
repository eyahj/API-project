'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { sectionCService } from '@/services/section-c.service';
import { Card, CardContent } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import Container from '@/components/layout/Container';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Hospital, ArrowLeft, Building2, ClipboardCheck, Lock, ChevronRight, Info } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { cn } from "@/lib/utils/cn";

export default function HospitalizationsPage() {
  const [search, setSearch] = useState('');
  const [activeSpecialty, setActiveSpecialty] = useState<string | null>(null);
  
  const { data: list, isLoading, error } = useQuery({
    queryKey: ['hospitalizations'],
    queryFn: sectionCService.getHospitalizations,
  });

  // Get unique specialties
  const specialties = Array.from(new Set(list?.map(item => item.specialty) || []));

  const filteredActs = list?.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) || 
                          item.name_ar?.includes(search) ||
                          item.code.toLowerCase().includes(search.toLowerCase());
    const matchesSpecialty = activeSpecialty ? item.specialty === activeSpecialty : true;
    return matchesSearch && matchesSpecialty;
  });

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (error) return <div className="text-red-500 text-center py-20">Erreur de chargement des hospitalisations.</div>;

  return (
    <Container className="py-8">
      <div className="mb-10 space-y-4">
        <Link href="/section-c" className="text-sm text-slate-500 hover:text-primary flex items-center gap-1 w-fit font-medium transition-colors">
          <ArrowLeft className="h-4 w-4" /> Retour aux catégories
        </Link>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-4xl font-black tracking-tight flex items-center gap-3 text-slate-900">
              <Hospital className="text-red-500 h-10 w-10" /> Hospitalisations
            </h1>
            <p className="text-xl text-slate-400 font-arabic" dir="rtl">
              الاستشفاء والخدمات الطبية بالمستشفيات
            </p>
          </div>
          <div className="hidden lg:flex items-center gap-3 bg-red-50 border border-red-100 p-4 rounded-2xl max-w-sm">
            <Info className="h-5 w-5 text-red-400 shrink-0" />
            <p className="text-xs text-red-800 leading-relaxed font-medium">
                Prise en charge intégrale ou sous réserve d'accord préalable selon l'acte et le secteur.
            </p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[280px_1fr] gap-8 items-start">
        {/* Sidebar: Specialties Selector */}
        <aside className="space-y-6 sticky top-24">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-red-500 transition-colors" />
            <Input
              placeholder="Rechercher un acte..."
              className="pl-10 h-11 rounded-xl border-slate-200 shadow-sm focus-visible:ring-red-500/20"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <h3 className="px-3 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Spécialités</h3>
            <div className="flex flex-col gap-1">
                <button
                    onClick={() => setActiveSpecialty(null)}
                    className={cn(
                        "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-bold transition-all",
                        activeSpecialty === null 
                            ? "bg-red-600 text-white shadow-md shadow-red-200" 
                            : "text-slate-600 hover:bg-slate-100"
                    )}
                >
                    <span>Toutes les spécialités</span>
                    {activeSpecialty === null && <ChevronRight className="h-4 w-4" />}
                </button>
                {specialties.map(spec => (
                    <button
                        key={spec}
                        onClick={() => setActiveSpecialty(spec)}
                        className={cn(
                            "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-bold transition-all text-left",
                            activeSpecialty === spec 
                                ? "bg-red-600 text-white shadow-md shadow-red-200" 
                                : "text-slate-600 hover:bg-slate-100"
                        )}
                    >
                        <span className="truncate">{spec}</span>
                        {activeSpecialty === spec && <ChevronRight className="h-4 w-4" />}
                    </button>
                ))}
            </div>
          </div>
        </aside>

        {/* Main Content: Acts List */}
        <main className="space-y-6">
          {filteredActs?.length === 0 ? (
            <div className="text-center py-24 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
              <p className="text-slate-400 text-lg italic">Aucun acte trouvé pour votre sélection</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredActs?.map((item) => (
                <Card key={item.code} className="group border-slate-100 hover:border-red-200 hover:shadow-xl hover:shadow-red-500/5 transition-all duration-300 overflow-hidden">
                    <CardContent className="p-0">
                        <div className="flex flex-col md:flex-row items-stretch">
                            <div className="flex-1 p-6 space-y-4">
                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <Badge variant="outline" className="font-mono text-[9px] text-slate-400 border-slate-100 rounded-md">
                                                {item.code}
                                            </Badge>
                                            <span className="text-[10px] font-bold text-red-500 uppercase tracking-tighter">{item.specialty}</span>
                                        </div>
                                        <h3 className="text-xl font-bold text-slate-900 group-hover:text-red-600 transition-colors leading-tight">
                                            {item.name}
                                        </h3>
                                        <p className="text-lg text-slate-400 font-arabic" dir="rtl">{item.name_ar}</p>
                                    </div>
                                    <div className="flex flex-row md:flex-col items-center md:items-end gap-2 shrink-0">
                                        {item.prior_approval && (
                                            <Badge className="bg-amber-50 text-amber-700 border-amber-200 px-2 py-1 flex gap-1.5 items-center text-[10px] font-bold">
                                                <Lock className="h-3 w-3" /> Accord Préalable
                                            </Badge>
                                        )}
                                        <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
                                            <Building2 className="h-3 w-3" /> {item.prise_en_charge}
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-100/50 relative overflow-hidden">
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-400/20"></div>
                                    <div className="flex items-start gap-3">
                                        <ClipboardCheck className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                                        <p className="text-xs text-slate-600 leading-relaxed italic">
                                            {item.coverage_details}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
              ))}
            </div>
          )}
        </main>
      </div>
    </Container>
  );
}
