'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { simulatorService } from '@/services/simulator.service';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Container from '@/components/layout/Container';
import { 
  Calculator, 
  Stethoscope, 
  Activity, 
  Scan, 
  Info, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle,
  ChevronRight,
  RefreshCw,
  DollarSign
} from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils/cn';

type CalcTab = 'consultation' | 'medical-act' | 'imaging';

export default function CalculatorPage() {
  const [activeTab, setActiveTab] = useState<CalcTab>('consultation');
  
  // States for forms
  const [consultType, setConsultType] = useState('generaliste');
  const [filiere, setFiliere] = useState('private');
  
  const [lettreCle, setLettreCle] = useState('KE');
  const [cotation, setCotation] = useState(45);
  
  const [imagingCode, setImagingCode] = useState('');

  // Fetch types
  const { data: typesData, isLoading: isLoadingTypes } = useQuery({
    queryKey: ['simulatorTypes'],
    queryFn: simulatorService.getTypes
  });

  const types = typesData?.data;

  // Mutations
  const consultMutation = useMutation({
    mutationFn: simulatorService.simulateConsultation
  });

  const actMutation = useMutation({
    mutationFn: simulatorService.simulateMedicalAct
  });

  const imagingMutation = useMutation({
    mutationFn: simulatorService.simulateImaging
  });

  const handleSimulate = () => {
    if (activeTab === 'consultation') {
      consultMutation.mutate({ doctor_type: consultType, filiere });
    } else if (activeTab === 'medical-act') {
      actMutation.mutate({ lettre_cle: lettreCle, cotation });
    } else {
      imagingMutation.mutate({ code_acte: imagingCode });
    }
  };

  const currentResult = 
    activeTab === 'consultation' ? consultMutation.data?.data :
    activeTab === 'medical-act' ? actMutation.data?.data :
    imagingMutation.data?.data;

  const isPending = consultMutation.isPending || actMutation.isPending || imagingMutation.isPending;

  return (
    <Container className="py-12 space-y-12 animate-in fade-in duration-700">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-blue-700 p-12 rounded-[2.5rem] text-center space-y-4 shadow-2xl shadow-primary/20">
         <div className="absolute top-0 right-0 p-8 opacity-10">
            <Calculator className="h-64 w-64 rotate-12" />
         </div>
         <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-white/90 text-sm font-medium backdrop-blur-md mb-4">
               <Activity className="h-4 w-4" />
               Simulateur pédagogique conforme CNAM
            </div>
            <h1 className="text-5xl font-black text-white tracking-tight">
               Comprendre les <span className="text-blue-200">Tarifs CNAM</span>
            </h1>
            <p className="text-blue-100 max-w-2xl mx-auto text-lg font-medium opacity-90">
               Estimez vos frais médicaux, vos remboursements et la prise en charge selon la nomenclature officielle.
            </p>
         </div>
      </div>

      <div className="grid gap-12 lg:grid-cols-12 items-start">
        {/* Navigation & Forms */}
        <div className="lg:col-span-12">
            <div className="flex flex-wrap gap-4 justify-center mb-12">
                {[
                    { id: 'consultation', label: 'Consultations', icon: Stethoscope },
                    { id: 'medical-act', label: 'Actes Médicaux', icon: Activity },
                    { id: 'imaging', label: 'Imagerie (IRM/Scanner)', icon: Scan },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as CalcTab)}
                        className={cn(
                            "flex items-center gap-3 px-8 py-4 rounded-2xl font-bold transition-all duration-300",
                            activeTab === tab.id 
                                ? "bg-primary text-white shadow-xl shadow-primary/30 scale-105" 
                                : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-100"
                        )}
                    >
                        <tab.icon className="h-5 w-5" />
                        {tab.label}
                    </button>
                ))}
            </div>
        </div>

        {/* Configuration Panel */}
        <Card className="lg:col-span-5 border-none shadow-2xl bg-white rounded-[2rem] overflow-hidden">
          <CardHeader className="bg-slate-50 border-b border-slate-100 p-8">
            <CardTitle className="text-2xl font-black text-slate-800 flex items-center gap-3">
               <Calculator className="h-6 w-6 text-primary" />
               Configuration
            </CardTitle>
            <CardDescription className="text-slate-500 font-medium pt-1">Paramétrez votre simulation ci-dessous.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            {activeTab === 'consultation' && (
                <div className="space-y-6">
                    <div className="space-y-3">
                        <Label className="text-slate-700 font-bold ml-1">Type de praticien</Label>
                        <select 
                            className="flex h-14 w-full rounded-2xl border-2 border-slate-100 bg-slate-50 px-4 py-2 text-base font-bold text-slate-800 transition-all focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/10"
                            value={consultType} 
                            onChange={(e) => setConsultType(e.target.value)}
                        >
                            <option value="generaliste">Médecin Généraliste</option>
                            <option value="specialiste">Médecin Spécialiste</option>
                            <option value="psychiatre_neurologue">Psychiatre / Neurologue</option>
                            <option value="dentiste">Chirurgien Dentiste</option>
                        </select>
                    </div>
                    <div className="space-y-3">
                        <Label className="text-slate-700 font-bold ml-1">Filière de soins</Label>
                        <div className="grid grid-cols-1 gap-3">
                           {['public', 'private', 'reimbursement'].map((f) => (
                               <button
                                 key={f}
                                 onClick={() => setFiliere(f)}
                                 className={cn(
                                     "flex items-center justify-between p-4 rounded-2xl border-2 font-bold transition-all",
                                     filiere === f ? "border-primary bg-primary/5 text-primary" : "border-slate-50 bg-slate-50/50 text-slate-500 hover:border-slate-200"
                                 )}
                               >
                                 <span className="capitalize">{f === 'reimbursement' ? 'Libre (Remboursement)' : f === 'private' ? 'Privé' : 'Public'}</span>
                                 {filiere === f && <CheckCircle2 className="h-5 w-5" />}
                               </button>
                           ))}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'medical-act' && (
                <div className="space-y-6">
                    <div className="space-y-3">
                        <Label className="text-slate-700 font-bold ml-1">Lettre Clé (Nomenclature)</Label>
                        <select 
                            className="flex h-14 w-full rounded-2xl border-2 border-slate-100 bg-slate-50 px-4 py-2 text-base font-bold text-slate-800 transition-all focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/10"
                            value={lettreCle} 
                            onChange={(e) => setLettreCle(e.target.value)}
                        >
                            {types?.lettres_cles?.map((l: any) => (
                                <option key={l.code} value={l.code}>{l.code} - {l.desc}</option>
                            ))}
                            <option value="KE">KE - Acte de spécialité</option>
                            <option value="KC">KC - Acte de chirurgie</option>
                            <option value="Z">Z - Radiologie</option>
                        </select>
                    </div>
                    <div className="space-y-3">
                        <Label className="text-slate-700 font-bold ml-1">Cotation numérique</Label>
                        <Input 
                            type="number" 
                            className="h-14 rounded-2xl border-2 border-slate-100 bg-slate-50 font-bold text-lg"
                            value={cotation} 
                            onChange={(e) => setCotation(Number(e.target.value))} 
                        />
                    </div>
                </div>
            )}

            {activeTab === 'imaging' && (
                <div className="space-y-6">
                    <div className="space-y-3">
                        <Label className="text-slate-700 font-bold ml-1">Examen d'imagerie lourd</Label>
                        <select 
                            className="flex h-14 w-full rounded-2xl border-2 border-slate-100 bg-slate-50 px-4 py-2 text-base font-bold text-slate-800 transition-all focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/10"
                            value={imagingCode} 
                            onChange={(e) => setImagingCode(e.target.value)}
                        >
                            <option value="">Sélectionnez un examen...</option>
                            {types?.imaging?.map((i: any) => (
                                <option key={i.code} value={i.code}>{i.name}</option>
                            ))}
                            <option value="IRM_CERVEAU">IRM Cérébrale</option>
                            <option value="TDM_CERVEAU">Scanner Cérébral</option>
                        </select>
                    </div>
                </div>
            )}
            
            <Button 
                onClick={handleSimulate} 
                className="w-full h-16 rounded-2xl text-lg font-black shadow-xl shadow-primary/30 gap-3 group" 
                disabled={isPending}
            >
              {isPending ? <Spinner className="mr-2" /> : <RefreshCw className={cn("mr-2 h-6 w-6 transition-transform group-hover:rotate-180 duration-500", isPending && "animate-spin")} />}
              Simuler le coût
            </Button>
          </CardContent>
        </Card>
        
        {/* Results Panel */}
        <div className="lg:col-span-7 space-y-6">
            {!currentResult ? (
                <div className="h-full min-h-[500px] flex flex-col items-center justify-center p-12 border-4 border-dashed border-slate-100 rounded-[3rem] text-slate-400 bg-slate-50/30">
                    <div className="h-24 w-24 rounded-full bg-slate-50 flex items-center justify-center mb-6">
                       <HelpCircle className="h-12 w-12 opacity-30" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-300 mb-2 tracking-tight">Prêt à calculer</h3>
                    <p className="text-slate-400 font-medium text-center max-w-xs">Sélectionnez vos paramètres et cliquez sur simuler pour obtenir une estimation détaillée.</p>
                </div>
            ) : (
                <div className="animate-in slide-in-from-right duration-500 flex flex-col gap-6">
                    {/* Main Result Card */}
                    <Card className="border-none shadow-2xl bg-white rounded-[2.5rem] overflow-hidden">
                        <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-8 text-white">
                            <div className="flex items-center justify-between">
                                <div className="space-y-1">
                                    <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">Résultat de Simulation</p>
                                    <h3 className="text-2xl font-black">Estimation CNAM</h3>
                                </div>
                                <div className="h-14 w-14 rounded-2xl bg-white/10 flex items-center justify-center backdrop-blur-md">
                                    <DollarSign className="h-8 w-8 text-white" />
                                </div>
                            </div>
                        </div>
                        <CardContent className="p-10 space-y-8">
                            <div className="text-center py-6 bg-slate-50 rounded-[2rem] border-2 border-slate-100">
                                <p className="text-slate-500 font-bold uppercase text-xs tracking-wider mb-2">Tarif Conventionnel Total</p>
                                <div className="text-6xl font-black text-slate-900">
                                    {activeTab === 'consultation' ? currentResult.tarif_conventionnel.toFixed(3) : 
                                     activeTab === 'medical-act' ? currentResult.tarif_total.toFixed(3) : 
                                     currentResult.forfait_conventionnel.toFixed(3)} 
                                    <span className="text-2xl font-bold text-slate-300 ml-2">TND</span>
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-6">
                                <div className="p-6 rounded-3xl bg-green-50/50 border-2 border-green-100 flex flex-col items-center text-center">
                                    <div className="h-10 w-10 rounded-xl bg-green-500 flex items-center justify-center mb-3">
                                        <CheckCircle2 className="h-6 w-6 text-white" />
                                    </div>
                                    <p className="text-xs font-bold text-green-600 uppercase tracking-wider mb-1">Part CNAM</p>
                                    <p className="text-2xl font-black text-green-700">
                                        {activeTab === 'consultation' ? currentResult.cnam_part.toFixed(3) : 
                                         activeTab === 'medical-act' ? (currentResult.tarif_total * 0.8).toFixed(3) : 
                                         currentResult.forfait_conventionnel.toFixed(3)} TND
                                    </p>
                                </div>
                                <div className="p-6 rounded-3xl bg-orange-50/50 border-2 border-orange-100 flex flex-col items-center text-center">
                                    <div className="h-10 w-10 rounded-xl bg-orange-500 flex items-center justify-center mb-3">
                                        <AlertCircle className="h-6 w-6 text-white" />
                                    </div>
                                    <p className="text-xs font-bold text-orange-600 uppercase tracking-wider mb-1">Votre Part</p>
                                    <p className="text-2xl font-black text-orange-700">
                                        {activeTab === 'consultation' ? currentResult.user_part.toFixed(3) : 
                                         activeTab === 'medical-act' ? (currentResult.tarif_total * 0.2).toFixed(3) : 
                                         "0.000"} TND
                                    </p>
                                </div>
                            </div>

                            {/* Educational Explanation */}
                            <div className="flex gap-4 p-6 bg-blue-50/50 rounded-3xl border border-blue-100 text-blue-900">
                                <Info className="h-6 w-6 text-blue-600 shrink-0" />
                                <div className="space-y-2">
                                    <p className="font-black text-blue-800">Comprendre ce tarif</p>
                                    <p className="text-sm font-medium leading-relaxed opacity-80">
                                        {currentResult.explanation}
                                        {activeTab === 'imaging' && currentResult.accord_prealable && (
                                            <span className="block mt-2 p-2 bg-blue-100 rounded-lg text-xs font-bold">
                                                ⚠️ Cet acte nécessite un accord préalable avant réalisation.
                                            </span>
                                        )}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="p-8 rounded-[2rem] bg-slate-900 text-slate-400 text-sm leading-relaxed border-t-8 border-primary relative overflow-hidden">
                        <div className="relative z-10">
                           <div className="flex items-center gap-2 text-white font-bold mb-3 uppercase tracking-tighter">
                               <AlertCircle className="h-4 w-4 text-primary" />
                               Note Importante
                           </div>
                           Les résultats sont fournis à titre indicatif et pédagogique. Les montants réels peuvent varier selon les conventions spécifiques, les dépassements d'honoraires et les décisions médicales de la CNAM.
                        </div>
                    </div>
                </div>
            )}
        </div>
      </div>
    </Container>
  );
}
