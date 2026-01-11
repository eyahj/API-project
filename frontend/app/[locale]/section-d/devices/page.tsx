'use client';

import { useState } from 'react';
import { Link } from '@/i18n/routing';
import { Activity, Search, Filter, Info, ChevronRight, AlertCircle, Package, Layers, ShieldCheck, Zap } from 'lucide-react';
import Container from '@/components/layout/Container';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useDevices, useDeviceSearch, useDeviceCategories, useDeviceTypes } from '@/hooks/useMedication';
import { useDebounce } from '@/hooks/useDebounce';
import { formatPrice } from '@/lib/utils/currency';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils/cn';

export default function MedicalDevicesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);
  const [selectedType, setSelectedType] = useState<string | undefined>(undefined);
  
  const debouncedSearch = useDebounce(searchQuery, 300);
  const isSearching = debouncedSearch.length > 0;
  
  const { data: searchResults, isLoading: isSearchLoading } = useDeviceSearch(
    { q: debouncedSearch, limit: 30 },
    isSearching
  );
  
  const { data: listResults, isLoading: isListLoading } = useDevices(
    isSearching ? {} : { category: selectedCategory, type: selectedType }
  );

  const { data: categories } = useDeviceCategories();
  const { data: deviceTypes } = useDeviceTypes(selectedCategory);

  const devices = isSearching ? searchResults || [] : listResults || [];
  const isLoading = isSearching ? isSearchLoading : isListLoading;
  const total = devices.length;

  return (
    <div className="min-h-screen bg-slate-50/50">
      <main className="py-10">
        <Container>
          <div className="flex flex-col md:flex-row gap-8">
            {/* Sidebar Filters */}
            <aside className="w-full md:w-72 space-y-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <Layers className="h-4 w-4 text-slate-500" />
                  Configurations
                </h2>
                
                <div className="space-y-6">
                  <div>
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 block">
                      Catégories
                    </label>
                    <div className="space-y-1 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin">
                      <Button
                        variant={!selectedCategory ? "secondary" : "ghost"}
                        size="sm"
                        onClick={() => { setSelectedCategory(undefined); setSelectedType(undefined); }}
                        className="w-full justify-start rounded-xl font-medium"
                      >
                        Toutes
                      </Button>
                      {categories?.map((cat) => (
                        <Button
                          key={cat.category}
                          variant={selectedCategory === cat.category ? "secondary" : "ghost"}
                          size="sm"
                          onClick={() => { setSelectedCategory(cat.category); setSelectedType(undefined); }}
                          className={cn(
                            "w-full justify-start text-left h-auto py-2 px-3 rounded-xl flex items-center gap-2",
                            selectedCategory === cat.category && "bg-orange-50 text-orange-700 shadow-sm"
                          )}
                        >
                          <span className="flex-1 truncate text-xs font-bold">{cat.category}</span>
                          {cat.count > 0 && (
                            <span className="text-[9px] bg-white/50 px-1.5 rounded-full text-slate-500 font-mono">
                              {cat.count}
                            </span>
                          )}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {deviceTypes && deviceTypes.length > 0 && (
                    <div>
                      <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 block">
                        Types de dispositifs
                      </label>
                      <div className="space-y-1 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin bg-slate-50/50 p-2 rounded-xl border border-slate-100">
                        <Button
                          variant={!selectedType ? "secondary" : "ghost"}
                          size="sm"
                          onClick={() => setSelectedType(undefined)}
                          className="w-full justify-start rounded-lg h-8 text-[11px] font-bold"
                        >
                          Tous les types
                        </Button>
                        {deviceTypes.map((type: string) => (
                          <Button
                            key={type}
                            variant={selectedType === type ? "secondary" : "ghost"}
                            size="sm"
                            onClick={() => setSelectedType(type)}
                            className={cn(
                              "w-full justify-start text-left h-auto py-1.5 px-2.5 rounded-lg text-[11px]",
                              selectedType === type && "bg-white text-orange-600 shadow-sm ring-1 ring-slate-100 font-bold"
                            )}
                          >
                            {type.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100">
                  <div className="bg-orange-50/50 rounded-xl p-4 border border-orange-100/50">
                    <div className="flex items-start gap-2 text-orange-700">
                      <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
                      <p className="text-[11px] leading-relaxed font-medium">
                        Dispositifs certifiés et pris en charge selon les barèmes CNAM.
                      </p>
                    </div>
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
                      <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600">
                        <Activity className="h-6 w-6" />
                      </div>
                      <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Appareillage Médical</h1>
                    </div>
                    <p className="text-slate-500 text-sm">
                      Catalogue des prothèses, orthèses et dispositifs médicaux
                    </p>
                  </div>
                  <div className="text-right flex flex-col items-end">
                    <span className="text-2xl font-bold text-slate-900 tracking-tighter">{total}</span>
                    <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Articles trouvés</span>
                  </div>
                </div>

                <div className="relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-orange-500 transition-colors" />
                  <Input
                    placeholder="Rechercher un dispositif, un code ou un type..."
                    className="pl-12 h-14 text-lg bg-slate-50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-orange-500/20 transition-all placeholder:text-slate-400 shadow-inner"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {isLoading && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2">
                      <Spinner size="sm" className="text-orange-500" />
                    </div>
                  )}
                </div>
              </div>

              {/* List */}
              <div className="grid gap-4">
                {isLoading && !devices.length ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-32 bg-white rounded-2xl border border-slate-100 animate-pulse" />
                  ))
                ) : devices.length > 0 ? (
                  <div className="grid gap-4">
                    {devices.map((device) => (
                      <Card key={device.code} className="hover:shadow-lg transition-all border-none bg-white rounded-2xl group overflow-hidden ring-1 ring-slate-200/60 hover:ring-orange-400/40">
                        <CardContent className="p-0">
                          <div className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-slate-100">
                            <div className="flex-1 p-6 space-y-4">
                              <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-orange-50 group-hover:text-orange-500 transition-colors shrink-0">
                                  <Package className="h-6 w-6" />
                                </div>
                                <div className="space-y-1">
                                  <h3 className="font-bold text-lg text-slate-900 group-hover:text-orange-700 transition-colors leading-tight">
                                    {device.name}
                                  </h3>
                                  <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="text-[10px] font-bold tracking-tight bg-slate-50 text-slate-500 border-slate-200">
                                      {device.category}
                                    </Badge>
                                    <div className="h-1 w-1 rounded-full bg-slate-300" />
                                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-tighter">#{device.code}</span>
                                    {device.type && (
                                      <>
                                        <div className="h-1 w-1 rounded-full bg-slate-300" />
                                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">{device.type.replace(/_/g, ' ')}</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>
                              
                              {device.description && (
                                <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed font-medium">
                                  {device.description}
                                </p>
                              )}

                              <div className="flex items-center gap-4 pt-1 border-t border-slate-50 mt-2">
                                <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-600 uppercase tracking-tight">
                                  <Zap className="h-3 w-3 shadow-sm bg-emerald-50 rounded-full" />
                                  Prise en charge CNAM
                                </div>
                                {device.age_group && (
                                  <Badge className="bg-slate-100 text-slate-600 shadow-none border-none text-[10px] px-2 h-5 font-bold uppercase tracking-tighter">
                                    {device.age_group === 'child' ? 'Côté Enfant' : 'Côté Adulte'}
                                  </Badge>
                                )}
                              </div>
                            </div>

                            <div className="w-full md:w-52 p-6 bg-slate-50/50 flex flex-col justify-center items-center md:items-end gap-2 min-h-[140px]">
                              {device.price ? (
                                <>
                                  <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Tarif Référence</div>
                                  <div className="text-2xl font-black text-slate-900 leading-none">
                                    {formatPrice(device.price)}
                                  </div>
                                </>
                              ) : (
                                <div className="flex flex-col items-center md:items-end gap-1">
                                  <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider text-center md:text-right leading-tight">Conventionné</div>
                                  <div className="text-sm font-bold text-slate-600 bg-white px-3 py-1 rounded-lg border border-slate-200 shadow-sm">
                                    Tarif Variable
                                  </div>
                                </div>
                              )}
                              
                              <Button size="sm" variant="ghost" className="hidden md:flex h-8 gap-1 mt-2 text-orange-600 hover:bg-orange-100/50 font-bold text-[10px] uppercase tracking-widest rounded-xl px-4">
                                Procédure <ChevronRight className="h-2.5 w-2.5" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl border border-dashed border-slate-200 text-center px-6">
                    <div className="bg-slate-50 p-6 rounded-full mb-6">
                      <AlertCircle className="h-12 w-12 text-slate-300" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">Aucun produit trouvé</h3>
                    <p className="text-slate-500 max-w-sm mt-3 leading-relaxed">
                      Aucun dispositif médical ne correspond à votre recherche ou catégorie sélectionnée.
                    </p>
                    <Button 
                      variant="outline" 
                      className="mt-8 rounded-xl px-8 border-orange-200 text-orange-600 hover:bg-orange-50 h-12 font-bold"
                      onClick={() => {
                          setSearchQuery('');
                          setSelectedCategory(undefined);
                          setSelectedType(undefined);
                      }}
                    >
                      Réinitialiser les filtres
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

