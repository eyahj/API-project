'use client';

import { Link } from '@/i18n/routing';
import { useQuery } from '@tanstack/react-query';
import { sectionAService } from '@/services/section-a.service';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import Container from '@/components/layout/Container';
import { 
  AlertCircle, 
  CheckCircle2, 
  XCircle, 
  Info, 
  ArrowRight, 
  HelpCircle,
  Stethoscope,
  Activity,
  Building2,
  HeartPulse,
  Pill,
  MapPin
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';

export default function SectionAPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['section-a-overview'],
    queryFn: sectionAService.getOverview,
  });

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (error) return <div className="text-red-500 text-center py-20">Erreur de chargement.</div>;
  if (!data) return null;

  // Graceful handling for outdated backend data (Schema Mismatch)
  if (!data.introduction || !data.who_is_covered) {
    return (
      <Container className="py-12 text-center space-y-6">
        <div className="mx-auto w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center">
          <AlertCircle className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Mise à jour requise</h1>
        <p className="text-slate-600 max-w-lg mx-auto">
          Le serveur backend renvoie une ancienne version des données. Veuillez redémarrer le serveur.
        </p>
      </Container>
    );
  }

  const getIcon = (id: string) => {
    switch (id) {
      case 'consultations': return <Stethoscope className="h-5 w-5" />;
      case 'medical_acts': return <Activity className="h-5 w-5" />;
      case 'hospitalisation': return <Building2 className="h-5 w-5" />;
      case 'apci': return <HeartPulse className="h-5 w-5" />;
      case 'medications_devices': return <Pill className="h-5 w-5" />;
      case 'conventionnement': return <MapPin className="h-5 w-5" />;
      default: return <ArrowRight className="h-5 w-5" />;
    }
  };

  return (
    <Container className="py-12 space-y-16">
      {/* Hero Header */}
      <div className="space-y-4 text-center max-w-3xl mx-auto">
        <Badge variant="outline" className="px-4 py-1 text-primary border-primary/20 bg-primary/5">
          Section A: Vue d'ensemble
        </Badge>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
          {data.title}
        </h1>
        <p className="text-xl text-slate-600 leading-relaxed">
          {data.subtitle}
        </p>
      </div>

      {/* Introduction Card */}
      <Card className="bg-primary/5 border-none shadow-none overflow-hidden">
        <CardContent className="p-8 md:p-12 flex flex-col md:flex-row gap-8 items-center">
          <div className="flex-1 space-y-4">
             <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
               <HelpCircle className="h-6 w-6" />
               {data.introduction.question}
             </h2>
             <p className="text-lg text-slate-700 leading-relaxed italic">
               "{data.introduction.content}"
             </p>
          </div>
          <div className="w-full md:w-1/3 aspect-video bg-white rounded-xl shadow-sm flex items-center justify-center text-primary/20 font-bold text-4xl border border-primary/10">
             CNAM
          </div>
        </CardContent>
      </Card>

      {/* Who is covered? */}
      <section className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-slate-900">{data.who_is_covered.question}</h2>
            <p className="text-slate-500">{data.who_is_covered.content}</p>
          </div>
        </div>
        
        <div className="grid gap-6 md:grid-cols-3">
          {data.who_is_covered.beneficiaries.map((beneficiary: string, i: number) => (
            <Card key={i} className="hover:shadow-md transition-shadow border-slate-200">
              <CardContent className="pt-6 flex items-center gap-4">
                <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <span className="font-semibold text-slate-800">{beneficiary}</span>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-lg text-amber-800 text-sm border border-amber-100">
          <Info className="h-5 w-5 shrink-0" />
          <p>{data.who_is_covered.note}</p>
        </div>
      </section>

      {/* What is covered / What is not */}
      <div className="grid lg:grid-cols-2 gap-12">
        {/* Covered */}
        <section className="space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-3 text-green-700">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            {data.what_is_covered.question}
          </h2>
          <p className="text-slate-600">{data.what_is_covered.intro}</p>
          <div className="space-y-4">
            {data.what_is_covered.categories.map((cat: any) => (
              <Link key={cat.id} href={cat.link}>
                <div className="group flex items-start gap-4 p-4 rounded-xl bg-white border border-slate-200 hover:border-green-300 hover:shadow-sm transition-all cursor-pointer mb-3">
                  <div className="bg-green-50 text-green-600 p-2 rounded-lg group-hover:bg-green-600 group-hover:text-white transition-colors">
                    {getIcon(cat.id)}
                  </div>
                  <div className="space-y-1">
                    <div className="font-bold text-slate-900 group-hover:text-green-700 transition-colors">{cat.name}</div>
                    <p className="text-sm text-slate-500">{cat.description}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Not Covered */}
        <section className="space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-3 text-red-700">
            <div className="p-2 bg-red-100 rounded-lg">
              <XCircle className="h-6 w-6" />
            </div>
            {data.what_is_not_covered.question}
          </h2>
          <p className="text-slate-600">{data.what_is_not_covered.intro}</p>
          <div className="grid gap-4">
            {data.what_is_not_covered.exclusions.map((ex: any) => (
              <div key={ex.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <div className="font-bold text-slate-900">{ex.label}</div>
                <p className="text-sm text-slate-500">{ex.explanation}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* How it works */}
      <section className="space-y-8 bg-slate-900 text-white p-8 md:p-12 rounded-3xl overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl -mr-32 -mt-32"></div>
        <div className="relative z-10 space-y-8">
           <div className="space-y-2">
             <h2 className="text-3xl font-bold">{data.how_it_works.question}</h2>
             <p className="text-slate-400 max-w-2xl">{data.how_it_works.note}</p>
           </div>
           
           <div className="grid gap-8 md:grid-cols-4">
             {data.how_it_works.steps.map((step: string, i: number) => (
               <div key={i} className="space-y-4">
                 <div className="h-12 w-12 rounded-full border-2 border-primary text-primary flex items-center justify-center font-bold text-xl">
                   {i + 1}
                 </div>
                 <p className="text-slate-300 leading-relaxed">{step}</p>
               </div>
             ))}
           </div>
        </div>
      </section>

      {/* Key Concepts */}
      <section className="space-y-8">
        <h2 className="text-2xl font-bold">Concepts Importants à Maîtriser</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {data.key_concepts.map((concept: any) => {
             const CardContentWrapper = (
               <Card key={concept.id} className={cn(
                 "border-t-4 border-t-primary shadow-sm transition-all h-full",
                 concept.link ? "hover:shadow-lg hover:border-t-green-500 cursor-pointer group" : "hover:shadow-md"
               )}>
                 <CardHeader>
                   <CardTitle className={cn("text-primary flex items-center gap-2", concept.link && "group-hover:text-green-700")}>
                     {concept.link && <MapPin className="h-5 w-5" />}
                     {concept.term}
                   </CardTitle>
                 </CardHeader>
                 <CardContent>
                   <p className="text-slate-600 leading-relaxed">{concept.definition}</p>
                   {concept.link && (
                     <div className="mt-4 flex items-center text-sm font-medium text-green-600">
                       Voir la carte <ArrowRight className="ml-1 h-4 w-4" />
                     </div>
                   )}
                 </CardContent>
               </Card>
             );

             return concept.link ? (
               <Link key={concept.id} href={concept.link}>
                 {CardContentWrapper}
               </Link>
             ) : (
               CardContentWrapper
             );
          })}
        </div>
      </section>
    </Container>
  );
}

