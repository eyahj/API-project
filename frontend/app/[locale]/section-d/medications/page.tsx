'use client';

import { useState } from 'react';
import { Link } from '@/i18n/routing';
import { Pill, Search, Filter, Info, ChevronRight, AlertCircle, CheckCircle2, FlaskConical, Beaker } from 'lucide-react';
import Container from '@/components/layout/Container';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useMedications, useMedicationSearch, useMedicationTypes } from '@/hooks/useMedication';
import { useDebounce } from '@/hooks/useDebounce';
import { formatPrice, formatPercentage } from '@/lib/utils/currency';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils/cn';

export default function MedicationsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [coveredOnly, setCoveredOnly] = useState(false);
  const [category, setCategory] = useState<'E' | 'V' | 'I' | undefined>(undefined);
  const [selectedType, setSelectedType] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);
  
  const debouncedSearch = useDebounce(searchQuery, 300);
  
  // Use search query if user is typing, otherwise regular paginated list
  const isSearching = debouncedSearch.length > 0;
  
  const { data: searchResults, isLoading: isSearchLoading } = useMedicationSearch(
    { q: debouncedSearch, covered_only: coveredOnly, type: selectedType, limit: 30 },
    isSearching
  );
  
  const { data: listResults, isLoading: isListLoading } = useMedications(
    isSearching ? {} : { page, per_page: 20, covered_only: coveredOnly, category, type: selectedType }
  );

  const { data: medTypes } = useMedicationTypes();

  const medications = isSearching ? searchResults || [] : listResults?.medications || [];
  const isLoading = isSearching ? isSearchLoading : isListLoading;
  const total = isSearching ? (searchResults?.length || 0) : (listResults?.total || 0);

  const categories = [
    { id: 'E', label: 'Essentiel', description: 'Médicaments de base (70%)', color: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
    { id: 'V', label: 'Vital', description: 'Affections lourdes (100%)', color: 'bg-blue-50 text-blue-700 border-blue-100' },
    { id: 'I', label: 'Important', description: 'Usage courant (0%)', color: 'bg-slate-50 text-slate-700 border-slate-100' },
  ];

  return (
    <div className="min-h-screen bg-slate-50/50">
      <main className="py-10">
        <Container>
          <div className="flex flex-col md:flex-row gap-8">
            {/* Sidebar Filters */}
            <aside className="w-full md:w-72 space-y-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <Filter className="h-4 w-4 text-slate-500" />
                  Filtres
                </h2>
                
                <div className="space-y-6">
                  <div>
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
                      Couverture
                    </label>
                    <Button 
                      variant={coveredOnly ? "default" : "outline"} 
                      size="sm"
                      onClick={() => { setCoveredOnly(!coveredOnly); setPage(1); }}
                      className={cn(
                        "w-full justify-start gap-2 rounded-xl transition-all",
                        coveredOnly ? "bg-primary shadow-md" : "hover:bg-slate-50"
                      )}
                    >
                      <CheckCircle2 className={cn("h-4 w-4", coveredOnly ? "text-white" : "text-slate-400")} />
                      Remboursable
                    </Button>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 block">
                      Catégories
                    </label>
                    <div className="space-y-1.5">
                      <Button
                        variant={!category ? "secondary" : "ghost"}
                        size="sm"
                        onClick={() => { setCategory(undefined); setPage(1); }}
                        className="w-full justify-start rounded-xl font-medium"
                      >
                        Toutes
                      </Button>
                      {categories.map((cat) => (
                        <Button
                          key={cat.id}
                          variant={category === cat.id ? "secondary" : "ghost"}
                          size="sm"
                          onClick={() => { setCategory(cat.id as any); setPage(1); }}
                          className={cn(
                            "w-full justify-start flex-col items-start gap-0.5 h-auto py-2 px-3 rounded-xl",
                            category === cat.id && "bg-slate-100 shadow-sm"
                          )}
                        >
                          <span className="font-bold">Catégorie {cat.id}</span>
                          <span className="text-[10px] text-slate-500 font-normal">{cat.label}</span>
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 block">
                      Forme Galénique
                    </label>
                    <div className="space-y-1 bg-slate-50 p-2 rounded-xl max-h-[300px] overflow-y-auto scrollbar-thin">
                      <Button
                        variant={!selectedType ? "secondary" : "ghost"}
                        size="sm"
                        onClick={() => { setSelectedType(undefined); setPage(1); }}
                        className="w-full justify-start rounded-lg h-8 text-xs"
                      >
                        Toutes les formes
                      </Button>
                      {medTypes?.map((t: string) => (
                        <Button
                          key={t}
                          variant={selectedType === t ? "secondary" : "ghost"}
                          size="sm"
                          onClick={() => { setSelectedType(t); setPage(1); }}
                          className={cn(
                            "w-full justify-start rounded-lg h-auto py-1.5 px-3 text-xs text-left",
                            selectedType === t && "bg-white shadow-sm ring-1 ring-slate-200"
                          )}
                        >
                          {t}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100">
                  <div className="bg-blue-50/50 rounded-xl p-4 border border-blue-100/50">
                    <p className="text-[11px] leading-relaxed text-blue-700/80 font-medium italic">
                      Les tarifs affichés sont les Prix Publics TTC officiels.
                    </p>
                  </div>
                </div>
              </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 space-y-6">
              {/* Header & Search */}
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3 mb-1">
                      <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-600">
                        <Pill className="h-6 w-6" />
                      </div>
                      <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Répertoire Médicaments</h1>
                    </div>
                    <p className="text-slate-500 text-sm">
                      Recherchez par nom commercial, DCI ou laboratoire
                    </p>
                  </div>
                  <div className="text-right flex flex-col items-end">
                    <span className="text-2xl font-bold text-slate-900">{total}</span>
                    <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Médicaments répertoriés</span>
                  </div>
                </div>

                <div className="relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-primary transition-colors" />
                  <Input
                    placeholder="Ex: Doliprane, Paracétamol, Adwya..."
                    className="pl-12 h-14 text-lg bg-slate-50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 transition-all placeholder:text-slate-400 shadow-inner"
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                  />
                  {isLoading && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2">
                      <Spinner size="sm" />
                    </div>
                  )}
                </div>
              </div>

              {/* List */}
              <div className="grid gap-4">
                {isLoading && !medications.length ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-32 bg-white rounded-2xl border border-slate-100 animate-pulse" />
                  ))
                ) : medications.length > 0 ? (
                  <>
                    {medications.map((med: any) => {
                      const code = med.code || med.CODE_PCT;
                      const name = med.name || med.NOM_COMMERCIAL;
                      const dci = med.dci || med.DCI;
                      const dosage = med.dosage || med.DOSAGE;
                      const presentation = med.presentation || med.PRESENTATION;
                      const price = med.price || med.PRIX_PUBLIC_TTC || med.PRIX_TTC;
                      const reimbursement = med.reimbursement !== undefined ? med.reimbursement : (med.TAUX_REMB !== undefined ? med.TAUX_REMB : (med.taux_remboursement !== undefined ? parseInt(med.taux_remboursement) : 0));
                      const lab = med.laboratoire || med.LABORATOIRE || 'N/A';
                      const categoryCode = med.category || med.CATEGORIE || 'I';
                      const type = med.galenic_form || med.FORME_GALENIQUE;
                      const refPrice = med.reference_price;

                      return (
                        <Link key={code} href={`/section-d/medications/${code}`}>
                          <Card className="hover:shadow-lg transition-all border-none bg-white rounded-2xl group overflow-hidden ring-1 ring-slate-200/60 hover:ring-primary/40">
                            <CardContent className="p-0">
                              <div className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-slate-100">
                                <div className="flex-1 p-6 space-y-3">
                                  <div className="flex items-start justify-between">
                                    <div className="space-y-1">
                                      <h3 className="font-bold text-lg text-slate-900 group-hover:text-primary transition-colors leading-tight">
                                        {name}
                                      </h3>
                                      <div className="flex items-center gap-2">
                                        <Badge variant="outline" className="text-[10px] font-bold tracking-tight bg-slate-50 text-slate-600 border-slate-200">
                                          CAT {categoryCode}
                                        </Badge>
                                        <div className="h-1 w-1 rounded-full bg-slate-300" />
                                        <span className="text-[10px] font-mono text-slate-400">#{code}</span>
                                        {type && (
                                          <>
                                            <div className="h-1 w-1 rounded-full bg-slate-300" />
                                            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-tight">{type}</span>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                    {reimbursement > 0 && (
                                      <Badge className="bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-50 shadow-none gap-1">
                                        <CheckCircle2 className="h-3 w-3" />
                                        Remboursable
                                      </Badge>
                                    )}
                                  </div>
                                  
                                  <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
                                    <div className="flex items-center gap-1.5 text-slate-600 font-medium">
                                      <Beaker className="h-3.5 w-3.5 text-slate-400" />
                                      {dci}
                                    </div>
                                    <div className="flex items-center gap-1.5 text-slate-500">
                                      {dosage}
                                    </div>
                                    <div className="flex items-center gap-1.5 text-slate-500 italic">
                                      {presentation}
                                    </div>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-4 pt-1 border-t border-slate-50 mt-2">
                                    <div className="flex items-center gap-1.5">
                                      <FlaskConical className="h-3 w-3 text-slate-300" />
                                      <span className="text-[11px] text-slate-400 font-medium uppercase tracking-tight">Laboratoire : {lab}</span>
                                    </div>
                                    {refPrice && (
                                      <div className="flex items-center gap-1.5">
                                        <div className="h-1 w-1 rounded-full bg-slate-200" />
                                        <span className="text-[11px] text-slate-400 font-medium uppercase tracking-tight">Tarif Réf : {formatPrice(refPrice)}</span>
                                      </div>
                                    )}
                                    {med.ap === 'O' && (
                                      <div className="flex items-center gap-1.5">
                                        <div className="h-1 w-1 rounded-full bg-red-200" />
                                        <span className="text-[10px] text-red-500 font-bold uppercase tracking-tight ring-1 ring-red-100 px-1.5 py-0.5 rounded-md">Accord Préalable</span>
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <div className="w-full md:w-56 p-6 bg-slate-50/50 flex flex-col justify-center items-center md:items-end gap-1.5 min-h-[120px]">
                                  <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Prix Public TTC</div>
                                  <div className="text-2xl font-black text-slate-900 leading-none">
                                    {price ? formatPrice(price) : 'N/A'}
                                  </div>
                                  <div className="flex items-center gap-1.5 mt-2 bg-white px-3 py-1.5 rounded-full border border-slate-100 shadow-sm">
                                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">Taux :</span>
                                    <span className={cn(
                                      "text-xs font-black",
                                      reimbursement > 0 ? "text-emerald-600" : "text-slate-400"
                                    )}>
                                      {formatPercentage(reimbursement)}
                                    </span>
                                  </div>
                                  <div className="hidden md:flex items-center gap-1 text-[10px] text-primary font-bold uppercase tracking-widest mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    DPA <ChevronRight className="h-2.5 w-2.5" />
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </Link>
                      );
                    })}

                    {!isSearching && total > 20 && (
                      <div className="flex items-center justify-between pt-6">
                        <p className="text-sm text-slate-500">
                          Affichage de <strong>{(page - 1) * 20 + 1}</strong> à <strong>{Math.min(page * 20, total)}</strong> sur <strong>{total}</strong>
                        </p>
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            disabled={page === 1}
                            onClick={() => { setPage(p => Math.max(1, p - 1)); window.scrollTo(0, 0); }}
                            className="rounded-xl px-4"
                          >
                            Précédent
                          </Button>
                          <Button 
                            variant="outline"
                            disabled={medications.length < 20}
                            onClick={() => { setPage(p => p + 1); window.scrollTo(0, 0); }}
                            className="rounded-xl px-4"
                          >
                            Suivant
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl border border-dashed border-slate-200 text-center px-6">
                    <div className="bg-slate-50 p-6 rounded-full mb-6">
                      <AlertCircle className="h-12 w-12 text-slate-300" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">Aucun médicament trouvé</h3>
                    <p className="text-slate-500 max-w-sm mt-3 leading-relaxed">
                      Nous n'avons trouvé aucun résultat correspondant à votre recherche. 
                      Essayez d'utiliser des termes plus généraux.
                    </p>
                    <Button 
                      variant="default" 
                      className="mt-8 rounded-xl px-8"
                      onClick={() => {
                          setSearchQuery('');
                          setCoveredOnly(false);
                          setCategory(undefined);
                      }}
                    >
                      Réinitialiser tous les filtres
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Container>
      </main>
    </div>
  );
}

