'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { sectionCService } from '@/services/section-c.service';
import { Spinner } from '@/components/ui/spinner';
import Container from '@/components/layout/Container';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Search, Filter, Stethoscope, ArrowLeft, ArrowRight, ShieldCheck, AlertCircle, Info } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Link } from '@/i18n/routing';

export default function MedicalActsPage() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const { data: acts, isLoading, error } = useQuery({
    queryKey: ['medical-acts'],
    queryFn: sectionCService.getMedicalActs,
  });

  const categories = Array.from(new Set(acts?.map(act => act.category_name) || []));

  const filtered = acts?.filter(act => {
    const matchesSearch = act.name.toLowerCase().includes(search.toLowerCase()) || 
                          act.name_ar?.includes(search) ||
                          act.code.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory ? act.category_name === selectedCategory : true;
    return matchesSearch && matchesCategory;
  });

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (error) return <div className="text-red-500 text-center py-20">Erreur de chargement des actes médicaux.</div>;

  return (
    <Container className="py-8">
      <div className="mb-10 space-y-4">
        <Link href="/section-c" className="text-sm text-slate-500 hover:text-primary flex items-center gap-1 w-fit font-medium transition-colors">
          <ArrowLeft className="h-4 w-4" /> Retour aux catégories
        </Link>
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-4xl font-black tracking-tight flex items-center gap-3 text-slate-900">
              <Stethoscope className="text-primary h-10 w-10 text-purple-600" /> Actes Médicaux
            </h1>
            <p className="text-xl text-slate-400 font-arabic" dir="rtl">
              دليل العمليات والأعمال الطبية - التعريفة والاتفاقيات
            </p>
          </div>
          <div className="hidden lg:flex items-center gap-3 bg-purple-50 border border-purple-100 p-4 rounded-2xl max-w-sm">
            <ShieldCheck className="h-5 w-5 text-purple-500 shrink-0" />
            <p className="text-xs text-purple-800 leading-relaxed font-medium">
                Nomenclature officielle des actes professionnels avec prise en charge conventionnée.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-6">
          {/* Filters Bar */}
          <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-2">
            <div className="relative flex-1 group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-purple-600 transition-colors" />
                <Input
                    placeholder="Rechercher par nom, code ou en arabe (ex: Radiographie, K01, تصوير...)"
                    className="pl-10 h-11 border-none bg-transparent focus-visible:ring-0 shadow-none text-base"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>
            <div className="md:w-px md:h-8 bg-slate-100 self-center"></div>
            <div className="flex overflow-x-auto no-scrollbar gap-2 p-1 max-w-full md:max-w-[500px] lg:max-w-[700px]">
                <Button
                    variant={selectedCategory === null ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setSelectedCategory(null)}
                    className={cn(
                        "rounded-xl whitespace-nowrap h-9 font-bold px-4",
                        selectedCategory === null ? "bg-purple-600 hover:bg-purple-700 font-bold" : "text-slate-500"
                    )}
                >
                    Tous les actes
                </Button>
                {categories.map(cat => (
                    <Button
                        key={cat}
                        variant={selectedCategory === cat ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setSelectedCategory(cat)}
                        className={cn(
                            "rounded-xl whitespace-nowrap h-9 font-bold px-4 capitalize",
                            selectedCategory === cat ? "bg-purple-600 hover:bg-purple-700 font-bold" : "text-slate-500"
                        )}
                    >
                        {cat.replace(/_/g, ' ')}
                    </Button>
                ))}
            </div>
          </div>

          {/* Table Content */}
          <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50">
                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100 w-[120px]">Code</th>
                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100">Désignation / العمل الطبي</th>
                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100 text-center w-[150px]">Accord Prél.</th>
                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100 min-w-[200px] text-right">Observation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 bg-white">
                  {filtered?.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-24 text-center">
                        <div className="flex flex-col items-center gap-3 text-slate-300">
                            <Search className="h-12 w-12 opacity-20" />
                            <p className="text-xl italic font-medium">Aucun acte ne correspond à votre recherche</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filtered?.map((act, i) => (
                      <tr key={`${act.code}-${i}`} className="hover:bg-slate-50/50 transition-all duration-200 group">
                        <td className="px-6 py-6 border-b border-slate-50 align-top">
                          <code className="text-xs font-mono font-black text-purple-600 bg-purple-50 px-2 py-1 rounded ring-1 ring-purple-100 uppercase">
                            {act.code}
                          </code>
                        </td>
                        <td className="px-6 py-6 border-b border-slate-50 align-top">
                          <div className="space-y-1.5 max-w-2xl">
                            <h4 className="text-[17px] font-bold text-slate-900 group-hover:text-purple-600 transition-colors leading-tight">
                                {act.name}
                            </h4>
                            <p className="text-lg text-slate-400 font-arabic leading-relaxed" dir="rtl">{act.name_ar}</p>
                            <Badge variant="outline" className="text-[9px] font-bold border-slate-100 text-slate-400 uppercase tracking-tighter capitalize">
                                {act.category_name.replace(/_/g, ' ')}
                            </Badge>
                          </div>
                        </td>
                        <td className="px-6 py-6 border-b border-slate-50 align-top text-center">
                          {act.requires_prior_approval ? (
                            <Badge className="bg-amber-50 text-amber-600 border-amber-200 px-2 py-1 inline-flex gap-1 items-center justify-center text-[10px] font-black uppercase shadow-none ring-0">
                              <AlertCircle className="h-3 w-3" /> Requis
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-slate-300 border-slate-100 px-2 py-1 font-bold text-[10px] uppercase tracking-widest">
                              Libre
                            </Badge>
                          )}
                        </td>
                        <td className="px-6 py-6 border-b border-slate-50 align-top text-right">
                          <p className="text-xs text-slate-500 leading-relaxed italic max-w-xs ml-auto">
                            {act.coverage_details || act.prise_en_charge || '-'}
                          </p>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
      </div>

      <div className="mt-12 bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-purple-500/10 to-transparent pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="space-y-4 max-w-xl text-left">
                <div className="flex items-center gap-2 text-purple-400">
                    <Info className="h-5 w-5" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Notes importantes</span>
                </div>
                <h3 className="text-2xl font-bold italic">Nomenclature des Actes Professionnels (NGAP)</h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                    Les tarifs sont basés sur les coefficients officiels de la CNAM. Tout acte non mentionné dans cette nomenclature peut nécessiter une étude spécifique ou n'être pris en charge que sous conditions particulières.
                </p>
            </div>
            <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white rounded-2xl h-14 px-8 font-black gap-2 transition-transform hover:scale-105">
                Consulter le guide complet <ArrowRight className="h-5 w-5" />
            </Button>
        </div>
      </div>
    </Container>
  );
}
