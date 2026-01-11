'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { userService } from '@/services/user.service';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Badge } from '@/components/ui/badge';
import Container from '@/components/layout/Container';
import { 
  User as UserIcon, 
  Settings, 
  ShieldCheck, 
  CreditCard, 
  Home, 
  Users, 
  Save, 
  ChevronRight,
  Calculator,
  Info
} from 'lucide-react';
import type { User, UpdateProfileRequest, PlafondInfo } from '@/types/user.types';

export default function ProfilePage() {
  const { user: authUser, refreshUser } = useAuth();
  const [profileData, setProfileData] = useState<User | null>(null);
  const [plafond, setPlafond] = useState<PlafondInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await userService.getProfile();
        setProfileData(data.user);
        setPlafond(data.plafond);
      } catch (err: any) {
        setError("Échec du chargement du profil");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : 
                type === 'number' ? parseInt(value) || 0 : value;
    
    setProfileData(prev => prev ? ({ ...prev, [name]: val }) : null);
  };

  const handleToggleChange = (name: string, checked: boolean) => {
    setProfileData(prev => prev ? ({ ...prev, [name]: checked }) : null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileData) return;

    setIsUpdating(true);
    setError(null);
    setSuccess(null);

    const updateData: UpdateProfileRequest = {
      first_name: profileData.first_name,
      last_name: profileData.last_name,
      phone_number: profileData.phone_number,
      cin: profileData.cin,
      address: profileData.address,
      city: profileData.city,
      governorate: profileData.governorate,
      cnam_card_number: profileData.cnam_card_number,
      coverage_type: profileData.coverage_type,
      dependents: profileData.dependents,
      elders_at_charge: profileData.elders_at_charge,
      disabled_children: profileData.disabled_children,
      has_pregnant_spouse: profileData.has_pregnant_spouse
    };

    try {
      await userService.updateProfile(updateData);
      const updatedProfile = await userService.getProfile();
      setProfileData(updatedProfile.user);
      setPlafond(updatedProfile.plafond);
      setSuccess("Profil mis à jour avec succès");
      setTimeout(() => setSuccess(null), 3000);
      refreshUser();
    } catch (err: any) {
      setError("Échec de la mise à jour");
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-64px)]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <Container className="py-10 max-w-5xl space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-semibold">
            <Settings className="h-4 w-4" />
            <span>Paramètres du compte</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Mon Profil</h1>
          <p className="text-slate-500">Gérez vos informations personnelles et votre situation familiale.</p>
        </div>
        <div className="flex items-center gap-3">
             <Badge variant="outline" className="px-4 py-1.5 bg-blue-50/50 text-blue-700 border-blue-200 capitalize">
                Filière: {profileData?.filiere}
             </Badge>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Plafond Summary Card */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-none shadow-xl bg-slate-900 text-white overflow-hidden relative">
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <Calculator className="h-24 w-24" />
            </div>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-blue-400" />
                Mon Plafond Annuel
              </CardTitle>
              <CardDescription className="text-slate-400">Calculé selon votre situation</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="mt-4">
                <span className="text-4xl font-black text-white">{plafond?.annual_total.toFixed(3)}</span>
                <span className="text-slate-400 ml-2 font-bold uppercase tracking-tighter">TND / AN</span>
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-800">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Consommé</span>
                  <span className="font-bold">{plafond?.used.toFixed(3)} TND</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">En cours (Attente)</span>
                  <span className="font-bold text-yellow-400">{plafond?.pending.toFixed(3)} TND</span>
                </div>
                <div className="pt-2">
                  <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                    <div 
                      className="bg-blue-500 h-full transition-all duration-1000" 
                      style={{ width: `${Math.min(((plafond?.used || 0) + (plafond?.pending || 0)) / (plafond?.annual_total || 1) * 100, 100)}%` }}
                    />
                  </div>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Disponible</span>
                  <span className="text-xl font-black text-green-400">{plafond?.available.toFixed(3)} TND</span>
                </div>
              </div>
            </CardContent>
            <CardFooter className="bg-slate-950/50 p-4">
               <p className="text-[10px] text-slate-500 italic flex items-start gap-2">
                 <Info className="h-3 w-3 shrink-0 mt-0.5" />
                 Le plafond est recalculé instantanément lorsque vous modifiez votre situation familiale (nombre d'enfants, etc.)
               </p>
            </CardFooter>
          </Card>

          <Card className="border-slate-200 shadow-lg">
            <CardHeader>
              <CardTitle className="text-sm font-bold uppercase tracking-widest text-slate-400">Actions rapides</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
               <Button variant="outline" className="w-full justify-between" type="button">
                  Historique des soins <ChevronRight className="h-4 w-4" />
               </Button>
               <Button variant="outline" className="w-full justify-between" type="button">
                  Changer de filière <ChevronRight className="h-4 w-4" />
               </Button>
               <Button variant="outline" className="w-full justify-between text-red-500 hover:text-red-600 hover:bg-red-50 border-red-100" type="button">
                  Désactiver mon compte
               </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right: Personal & Family Information */}
        <div className="lg:col-span-2 space-y-8">
          {success && (
            <div className="bg-green-50 text-green-700 p-4 rounded-xl border border-green-100 flex items-center gap-3 animate-in zoom-in-95">
              <ShieldCheck className="h-5 w-5" />
              <span className="font-medium">{success}</span>
            </div>
          )}

          <section className="space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
               <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                  <UserIcon className="h-4 w-4 text-primary" />
               </div>
               <h3 className="text-xl font-bold text-slate-900">Informations Personnelles</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="first_name">Prénom</Label>
                <Input id="first_name" name="first_name" value={profileData?.first_name} onChange={handleInputChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last_name">Nom</Label>
                <Input id="last_name" name="last_name" value={profileData?.last_name} onChange={handleInputChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" value={profileData?.email} disabled className="bg-slate-50 cursor-not-allowed" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone_number">Téléphone</Label>
                <Input id="phone_number" name="phone_number" value={profileData?.phone_number || ''} onChange={handleInputChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cin">CIN</Label>
                <Input id="cin" name="cin" value={profileData?.cin || ''} onChange={handleInputChange} placeholder="Numéro de CIN" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cnam_card_number">N° Carnet CNAM</Label>
                <div className="relative">
                  <CreditCard className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input 
                    id="cnam_card_number" 
                    name="cnam_card_number" 
                    className="pl-10 font-mono" 
                    value={profileData?.cnam_card_number || ''} 
                    onChange={handleInputChange} 
                    placeholder="Ex: 12345678/01"
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
               <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
                  <Home className="h-4 w-4 text-orange-600" />
               </div>
               <h3 className="text-xl font-bold text-slate-900">Adresse & Localisation</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="governorate">Gouvernorat</Label>
                <Input id="governorate" name="governorate" value={profileData?.governorate || ''} onChange={handleInputChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">Ville</Label>
                <Input id="city" name="city" value={profileData?.city || ''} onChange={handleInputChange} />
              </div>
              <div className="md:col-span-1 space-y-2">
                <Label htmlFor="address">Adresse</Label>
                <Input id="address" name="address" value={profileData?.address || ''} onChange={handleInputChange} />
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
               <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                  <Users className="h-4 w-4 text-purple-600" />
               </div>
               <h3 className="text-xl font-bold text-slate-900">Situation Familiale (Plafond)</h3>
               <Badge className="ml-auto bg-slate-900 text-white border-none text-[10px]">Impacte mon plafond</Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                 <div className="flex items-center justify-between p-4 rounded-xl border border-slate-100 bg-slate-50/50">
                    <div className="space-y-0.5">
                       <Label className="font-bold underline">Conjoint(e) enceinte</Label>
                       <p className="text-[10px] text-slate-500">+150 TND au plafond</p>
                    </div>
                    <input 
                       type="checkbox" 
                       className="h-5 w-5 rounded border-slate-300 text-primary focus:ring-primary"
                       checked={profileData?.has_pregnant_spouse}
                       onChange={(e) => handleToggleChange('has_pregnant_spouse', e.target.checked)}
                    />
                 </div>

                 <div className="space-y-3">
                    <Label htmlFor="dependents" className="font-bold">Nombre d'enfants à charge</Label>
                    <div className="flex items-center gap-4">
                       <input 
                          id="dependents"
                          name="dependents"
                          type="range"
                          min="0"
                          max="10"
                          step="1"
                          className="flex-1 accent-primary"
                          value={profileData?.dependents || 0}
                          onChange={handleInputChange}
                       />
                       <span className="w-12 h-10 rounded-lg bg-white border flex items-center justify-center font-bold text-lg shadow-sm">
                          {profileData?.dependents || 0}
                       </span>
                    </div>
                 </div>
              </div>

              <div className="space-y-6">
                 <div className="space-y-3">
                    <Label htmlFor="elders_at_charge" className="font-bold">Anscendants à charge (Parents)</Label>
                    <div className="flex items-center gap-3">
                       <Button 
                          type="button" 
                          variant="outline" 
                          size="sm"
                          onClick={() => setProfileData(p => p ? ({ ...p, elders_at_charge: Math.max(0, p.elders_at_charge - 1) }) : null)}
                       >-</Button>
                       <Input 
                          id="elders_at_charge"
                          name="elders_at_charge" 
                          className="w-16 text-center font-bold" 
                          value={profileData?.elders_at_charge || 0}
                          readOnly
                       />
                       <Button 
                          type="button" 
                          variant="outline" 
                          size="sm"
                          onClick={() => setProfileData(p => p ? ({ ...p, elders_at_charge: p.elders_at_charge + 1 }) : null)}
                       >+</Button>
                       <span className="text-xs text-slate-500">+100 TND / pers.</span>
                    </div>
                 </div>

                 <div className="space-y-3">
                    <Label htmlFor="disabled_children" className="font-bold">Enfants handicapés</Label>
                    <div className="flex items-center gap-3">
                       <Button 
                          type="button" 
                          variant="outline" 
                          size="sm"
                          onClick={() => setProfileData(p => p ? ({ ...p, disabled_children: Math.max(0, p.disabled_children - 1) }) : null)}
                       >-</Button>
                       <Input 
                          id="disabled_children"
                          name="disabled_children" 
                          className="w-16 text-center font-bold" 
                          value={profileData?.disabled_children || 0}
                          readOnly
                       />
                       <Button 
                          type="button" 
                          variant="outline" 
                          size="sm"
                          onClick={() => setProfileData(p => p ? ({ ...p, disabled_children: p.disabled_children + 1 }) : null)}
                       >+</Button>
                       <span className="text-xs text-slate-500">+100 TND / enfant</span>
                    </div>
                 </div>
              </div>
            </div>
          </section>

          <div className="pt-6 border-t border-slate-100 flex justify-end gap-3 pb-10">
             <Button variant="ghost" type="button" onClick={() => window.location.reload()}>Annuler</Button>
             <Button type="submit" className="gap-2 px-8 shadow-lg shadow-blue-500/20" disabled={isUpdating}>
               {isUpdating ? <Spinner size="sm" /> : <Save className="h-4 w-4" />}
               Enregistrer les modifications
             </Button>
          </div>
        </div>
      </form>
    </Container>
  );
}
