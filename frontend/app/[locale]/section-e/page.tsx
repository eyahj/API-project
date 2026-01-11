'use client';

import { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { 
  Search, 
  MapPin, 
  Building2, 
  User2, 
  Filter, 
  ChevronDown, 
  Clock, 
  CheckCircle2,
  Phone,
  Navigation2,
  Heart
} from 'lucide-react';
import Container from '@/components/layout/Container';
import { Button } from '@/components/ui/button';
import { ProviderCard } from '@/components/section-e/ProviderCard';
import { useFavorites } from '@/hooks/useFavorites';

import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils/cn';
import { GOVERNORATES } from '@/lib/utils/constants';
import { useProviders, useClinics, useServicesAndSpecialties } from '@/hooks/useProviders';
import { Provider, Clinic } from '@/types/provider.types';

// Dynamically import map to avoid SSR issues
const InteractiveMap = dynamic(
  () => import('@/components/map/InteractiveMap'),
  { 
    ssr: false,
    loading: () => <div className="h-[400px] w-full bg-slate-100 animate-pulse rounded-xl flex items-center justify-center font-medium text-slate-400">Chargement de la carte...</div>
  }
);

type Category = 'all' | 'clinique' | 'hopital_public' | 'medecin' | 'pharmacie' | 'laboratoire' | 'autre';

const CATEGORY_MAP: Record<string, string> = {
  all: 'Tous',
  clinique: 'Cliniques Privées',
  hopital_public: 'Hôpitaux Publics',
  medecin: 'Médecins',
  pharmacie: 'Pharmacies',
  laboratoire: 'Laboratoires',
  autre: 'Autres'
};

export default function SectionEPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<Category>('all');
  const [specialite, setSpecialite] = useState<string>('all');
  const [gouvernorat, setGouvernorat] = useState<string>('all');
  const [isConventionne, setIsConventionne] = useState(true);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const { isFavorite } = useFavorites();

  // Fetch Metadata
  const { data: metaData } = useServicesAndSpecialties();
  const specialties = metaData?.specialties || [];

  // Search Parameters
  const providerParams = useMemo(() => ({
    search: search || undefined,
    gouvernorat: gouvernorat === 'all' ? undefined : gouvernorat,
    specialite: specialite === 'all' ? undefined : specialite,
    categorie: category === 'all' ? undefined : category,
    conventionne_only: isConventionne ? true : undefined,
    limit: 100
  }), [search, gouvernorat, specialite, category, isConventionne]);

  const clinicParams = useMemo(() => ({
    search: search || undefined,
    gouvernorat: gouvernorat === 'all' ? undefined : gouvernorat,
    limit: 50
  }), [search, gouvernorat]);

  // Data Fetching
  const { data: providerData, isLoading: isLoadingProviders } = useProviders(providerParams);
  const { data: clinicData, isLoading: isLoadingClinics } = useClinics(clinicParams);

  const providers = providerData?.providers || [];
  const clinics = clinicData?.clinics || [];

  // Filtered Results - Merge them for the list
  const filteredResults = useMemo(() => {
    let combined: (Provider | Clinic)[] = [];
    
    // If searching for all or clinics explicitly
    if (category === 'all' || category === 'clinique') {
      combined = [...combined, ...clinics];
    }
    
    // Provider search now includes hospitals from backend if requested
    if (category !== 'clinique') {
       combined = [...combined, ...providers];
    }

    if (showFavoritesOnly) {
       return combined.filter(item => {
          const isClinic = 'services' in item;
          const id = isClinic ? `clinic-${item.id}` : `provider-${item.id}`;
          return isFavorite(id);
       });
    }

    return combined;
  }, [providers, clinics, category, showFavoritesOnly, isFavorite]);

  const isLoading = isLoadingProviders || isLoadingClinics;



  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <main className="flex-1 py-10">
        <Container>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="space-y-2">
              <div className="flex items-center gap-3 mb-1">
                <div className="p-2 bg-blue-600 rounded-lg shadow-lg shadow-blue-200">
                  <MapPin className="h-6 w-6 text-white" />
                </div>
                <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Cartographie Santé</h1>
              </div>
              <p className="text-slate-500 text-lg max-w-2xl font-medium">
                Accédez à l'annuaire complet des structures de santé et prestataires conventionnés en Tunisie.
              </p>
            </div>
            
            <div className="flex items-center gap-3 bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100">
               <Badge className="bg-blue-50 text-blue-700 hover:bg-blue-100 border-none px-4 py-1.5 rounded-xl text-sm font-bold">
                 {filteredResults.length} établissements
               </Badge>
               <Badge className="bg-slate-100 text-slate-600 border-none px-4 py-1.5 rounded-xl text-sm font-bold">
                 Tunisie Entière
               </Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Sidebar Filters */}
            <div className="lg:col-span-3 space-y-6 lg:sticky lg:top-24">
              <Card className="shadow-xl shadow-slate-200/50 border-none bg-white rounded-3xl overflow-hidden">
                <div className="bg-slate-900 p-6 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-white font-bold">
                    <Filter className="h-4 w-4" />
                    <span>Filtres Avancés</span>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-slate-400 hover:text-white h-7 px-2 text-[10px] font-bold uppercase tracking-widest"
                    onClick={() => {
                        setSearch('');
                        setCategory('all');
                        setSpecialite('all');
                        setGouvernorat('all');
                        setShowFavoritesOnly(false);
                    }}
                  >
                    Reset
                  </Button>
                </div>
                
                <CardContent className="p-6 space-y-8">
                  {/* Search */}
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Structure / Nom</label>
                    <div className="relative group">
                      <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                      <Input 
                        placeholder="Ex: Polyclinique Tunis..." 
                        className="pl-10 h-11 bg-slate-50 border-slate-200 rounded-xl focus:ring-blue-500/10 focus:border-blue-500 font-medium"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Governorate */}
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Situation Géographique</label>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <select 
                        className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500"
                        value={gouvernorat}
                        onChange={(e) => setGouvernorat(e.target.value)}
                      >
                        <option value="all">Tous les gouvernorats</option>
                        {GOVERNORATES.map(gov => (
                          <option key={gov} value={gov}>{gov}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3.5 top-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>

                  {/* Provider Type */}
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Catégorie</label>
                    <div className="space-y-1.5">
                      {(Object.keys(CATEGORY_MAP) as Category[]).map((cat) => (
                        <Button 
                          key={cat}
                          variant={category === cat ? 'secondary' : 'ghost'} 
                          size="sm" 
                          className={cn(
                            "w-full justify-start h-10 px-3 rounded-xl text-xs font-bold transition-all",
                            category === cat ? "bg-blue-50 text-blue-700 shadow-sm" : "hover:bg-slate-50 text-slate-600"
                          )}
                          onClick={() => setCategory(cat)}
                        >
                          {CATEGORY_MAP[cat]}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Specialty */}
                  {(category === 'all' || category === 'medecin') && (
                    <div className="space-y-3 pt-2">
                       <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Spécialité</label>
                       <div className="relative">
                        <User2 className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                        <select 
                          className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500"
                          value={specialite}
                          onChange={(e) => setSpecialite(e.target.value)}
                        >
                          <option value="all">Toutes spécialités</option>
                          {specialties.map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3.5 top-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
                      </div>
                    </div>
                  )}

                  {/* Toggles */}
                  <div className="space-y-4 pt-4 border-t border-slate-100">
                    <div className="flex items-center justify-between group cursor-pointer" onClick={() => setIsConventionne(!isConventionne)}>
                      <div className="flex items-center gap-3">
                        <div className={cn(
                           "p-1.5 rounded-lg transition-colors",
                           isConventionne ? "bg-green-50 text-green-600" : "bg-slate-100 text-slate-400"
                        )}>
                          <CheckCircle2 className="h-4 w-4" />
                        </div>
                        <span className="text-sm font-bold text-slate-700">Conventionné</span>
                      </div>
                      <div className={cn(
                        "w-9 h-5 rounded-full relative transition-colors",
                        isConventionne ? "bg-green-500" : "bg-slate-200"
                      )}>
                        <div className={cn(
                          "absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform",
                          isConventionne && "translate-x-4"
                        )} />
                      </div>
                      </div>


                    <div className="flex items-center justify-between group cursor-pointer" onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}>
                      <div className="flex items-center gap-3">
                        <div className={cn(
                           "p-1.5 rounded-lg transition-colors",
                           showFavoritesOnly ? "bg-red-50 text-red-600" : "bg-slate-100 text-slate-400"
                        )}>
                          <Heart className={cn("h-4 w-4", showFavoritesOnly && "fill-current")} />
                        </div>
                        <span className="text-sm font-bold text-slate-700">Mes Favoris</span>
                      </div>
                      <div className={cn(
                        "w-9 h-5 rounded-full relative transition-colors",
                        showFavoritesOnly ? "bg-red-500" : "bg-slate-200"
                      )}>
                        <div className={cn(
                          "absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform",
                          showFavoritesOnly && "translate-x-4"
                        )} />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Governorates quick stats */}
              <div className="p-6 bg-blue-600 rounded-3xl shadow-xl shadow-blue-200 relative overflow-hidden group">
                <div className="relative z-10 text-white space-y-3">
                  <h4 className="font-bold">Vous ne trouvez pas?</h4>
                  <p className="text-sm text-blue-100 font-medium">
                    Consultez la liste des documents officiels ou contactez votre caisse régionale pour plus d'infos.
                  </p>
                  <Button variant="secondary" className="w-full h-10 rounded-xl font-bold bg-white text-blue-600 border-none hover:bg-blue-50">
                    Voir les documents
                  </Button>
                </div>
                <div className="absolute -bottom-6 -right-6 opacity-10 rotate-12 transition-transform group-hover:scale-110">
                  <MapPin className="h-32 w-32" />
                </div>
              </div>
            </div>

            {/* Content Area */}
            <div className="lg:col-span-9 space-y-8">
              {/* Map Section */}
              <div className="bg-white p-2 rounded-[2rem] shadow-xl shadow-slate-200/50 border border-white">
                <InteractiveMap 
                  providers={category === 'clinique' ? [] : providers} 
                  clinics={category !== 'all' && category !== 'clinique' ? [] : clinics} 
                />
              </div>

              {/* List Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">Liste des établissements</h3>
                  <div className="flex items-center gap-2 text-slate-400 text-sm font-medium">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Mise à jour hebdomadaire</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-1 bg-slate-100/50 p-1 rounded-xl">
                  <Button variant="ghost" size="sm" className="h-8 px-4 rounded-lg text-xs font-bold bg-white shadow-sm text-slate-900">
                    Plus pertinent
                  </Button>
                  <Button variant="ghost" size="sm" className="h-8 px-4 rounded-lg text-xs font-bold text-slate-400">
                    Plus proche
                  </Button>
                </div>
              </div>

              {/* Grid / List Results */}
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-32 space-y-6">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-blue-50 rounded-full animate-spin border-t-blue-600" />
                    <Search className="absolute inset-0 m-auto h-6 w-6 text-blue-600 animate-pulse" />
                  </div>
                  <div className="text-center space-y-1">
                    <p className="text-lg font-bold text-slate-900">Recherche en cours...</p>
                    <p className="text-slate-400 text-sm font-medium">Scan des bases de données santé</p>
                  </div>
                </div>
              ) : filteredResults.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-6">
                  {filteredResults.map((item, idx) => {
                    const isClinic = 'services' in item;
                    const isPublicHospital = !isClinic && item.categorie_prestataire === 'Hôpital Public';
                    
                    return (
                      <ProviderCard key={idx} item={item} />
                    );
                  })}
                </div>
              ) : (
                <div className="bg-white border rounded-[3rem] py-24 px-10 flex flex-col items-center justify-center text-center space-y-6 shadow-xl shadow-slate-200/50 ring-1 ring-slate-100">
                  <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center border-2 border-dashed border-slate-200 animate-pulse">
                     <Navigation2 className="h-10 w-10 text-slate-300" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">Aucun établissement trouvé</h3>
                    <p className="text-slate-500 max-w-sm mx-auto font-medium">
                      Nous n'avons pas trouvé de structures correspondant à vos critères dans cette zone.
                    </p>
                  </div>
                  <Button 
                    className="h-12 px-8 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-200 transition-all active:scale-95" 
                    onClick={() => {
                        setSearch('');
                        setCategory('all');
                        setSpecialite('all');
                        setGouvernorat('all');
                    }}
                  >
                    Réinitialiser les filtres
                  </Button>
                </div>
              )}
            </div>
          </div>
        </Container>
      </main>
    </div>
  );
}



