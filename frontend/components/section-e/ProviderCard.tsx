import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CheckCircle2, MapPin, Building2, Navigation2, Heart } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Provider, Clinic } from '@/types/provider.types';
import { useFavorites } from '@/hooks/useFavorites';

interface ProviderCardProps {
  item: Provider | Clinic;
}

export function ProviderCard({ item }: ProviderCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const isClinic = 'services' in item;
  const isPublicHospital = !isClinic && item.categorie_prestataire === 'Hôpital Public';
  const id = isClinic ? `clinic-${item.id}` : `provider-${item.id}`;
  const isFav = isFavorite(id);
  
  // Logic to determine if conventionne
  const isConventionne = !isClinic && (item as Provider).conventionne === 'O';

  const getProviderIcon = (item: Provider | Clinic) => {
    if ('services' in item) return '🏥';
    const cat = item.categorie_prestataire.toLowerCase();
    if (cat.includes('hôpital public')) return '🏛️';
    if (cat.includes('officine') || cat.includes('pharmacie')) return '💊';
    if (cat.includes('laboratoire')) return '🧪';
    if (cat.includes('médecin') || cat.includes('cabinet')) return '👨‍⚕️';
    if (cat.includes('dentiste')) return '🦷';
    return '📍';
  };

  return (
    <Card className="group hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-500 border-none bg-white rounded-[2rem] overflow-hidden flex flex-col h-full ring-1 ring-slate-100 hover:ring-blue-100 relative">
      <div className="p-6 md:p-8 flex-1 space-y-6">
        {/* Top Section: Category & Badge */}
        <div className="flex items-start justify-between gap-4">
          <div className={cn(
            "p-4 rounded-2xl text-2xl shadow-sm transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3",
            isClinic ? "bg-blue-50 text-blue-600" : (isPublicHospital ? "bg-amber-50 text-amber-600" : "bg-slate-50 text-slate-600")
          )}>
            {getProviderIcon(item)}
          </div>
          
          <div className="flex flex-col items-end gap-2">
              {isConventionne && (
              <Badge className="bg-green-50 text-green-700 hover:bg-green-100 border-none px-3 py-1 rounded-lg text-[10px] font-bold gap-1.5 uppercase tracking-wider animate-in fade-in zoom-in">
                <CheckCircle2 className="h-3 w-3" /> Conv. CNAM
              </Badge>
              )}
              {isPublicHospital && (
              <Badge className="bg-amber-50 text-amber-700 hover:bg-amber-100 border-none px-3 py-1 rounded-lg text-[10px] font-bold gap-1.5 uppercase tracking-wider">
                Secteur Public
              </Badge>
              )}
             <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                   e.stopPropagation();
                   toggleFavorite(id);
                }}
                className={cn(
                  "h-8 w-8 p-0 rounded-full hover:bg-red-50 transition-colors",
                  isFav ? "text-red-500" : "text-slate-300 hover:text-red-500"
                )}
             >
                <Heart className={cn("h-5 w-5", isFav && "fill-current")} />
             </Button>
          </div>
        </div>

        {/* Middle Section: Name & Details */}
        <div className="space-y-4">
          <div className="space-y-1">
            <h4 className="font-black text-xl text-slate-900 leading-tight group-hover:text-blue-600 transition-colors line-clamp-2">
              {isClinic ? item.name : (item.name || `${item.prenom} ${item.nom}`)}
            </h4>
            {item.nameAr && (
              <div className="text-right">
                <span className="text-base text-slate-400 font-arabic opacity-80 decoration-slate-200">
                  {item.nameAr}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="bg-slate-100 text-slate-600 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider">
              {isClinic ? 'Clinique Privée' : item.categorie_prestataire}
            </div>
            <div className="bg-blue-50 text-blue-600 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider">
              {isClinic ? `${item.type || 'Général'}` : (item.specialite || (item as Provider).subCategory || 'Médecine')}
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
              <span className="text-sm font-semibold text-slate-600 leading-relaxed">
                {('fullAddress' in item && item.fullAddress) ? item.fullAddress : (('adresse' in item ? item.adresse as string : '') || `${('localite' in item ? item.localite : '') || ''}, ${item.gouvernorat}`)}
              </span>
            </div>
            
            <div className="flex items-center gap-3">
              <Building2 className="h-4 w-4 text-slate-400 shrink-0" />
              <span className="text-sm font-bold text-slate-900">{item.gouvernorat}</span>
              {'localite' in item && item.localite && <span className="text-xs text-slate-400 ml-auto font-medium">{item.localite}</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Action or Tags */}
      <div className="px-6 md:px-8 py-5 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between mt-auto">
          {isClinic && (item as Clinic).services && (
              <div className="flex -space-x-1.5 overflow-hidden">
                {item.services.slice(0, 3).map((s, i) => (
                  <div key={i} className="h-6 px-2.5 bg-white border border-slate-100 rounded-full text-[9px] font-bold text-blue-600 flex items-center shadow-sm whitespace-nowrap">
                      {s.toUpperCase()}
                  </div>
                ))}
                {item.services.length > 3 && (
                  <div className="h-6 w-6 bg-slate-900 border border-white rounded-full text-[8px] font-bold text-white flex items-center justify-center shadow-sm">
                      +{item.services.length - 3}
                  </div>
                )}
              </div>
          )}

          {!isClinic && (item as Provider).apc === 'APC' && (
            <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 rounded-full border border-amber-500/20 text-[9px] font-extrabold text-amber-700 uppercase tracking-tighter">
              <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
              APC Possible
            </div>
          )}

          <Button 
            variant="ghost" 
            size="sm" 
            className="ml-auto h-8 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-900 hover:bg-slate-900 hover:text-white transition-all group-hover:translate-x-1"
          >
              Carte <Navigation2 className="ml-2 h-3 w-3" />
          </Button>
      </div>
    </Card>
  );
}
