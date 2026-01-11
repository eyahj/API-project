'use client';

import { useQuery } from '@tanstack/react-query';
import { filiereService } from '@/services/filiere.service';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import Container from '@/components/layout/Container';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, AlertTriangle, ArrowRight, HelpCircle, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/routing';
import { use } from 'react';

export default function FiliereDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const { data: filiere, isLoading, error } = useQuery({
    queryKey: ['filiere', unwrappedParams.id],
    queryFn: () => filiereService.getFiliereById(unwrappedParams.id),
  });

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (error || !filiere) return <div className="text-red-500 text-center py-20">Filière introuvable.</div>;

  return (
    <Container className="py-8 space-y-12">
      {/* Header */}
      <div className="bg-primary/5 rounded-2xl p-8 md:p-12 text-center space-y-4">
        <div className="text-6xl mb-4">{filiere.best_for?.icon || filiere.icon}</div>
        <h1 className="text-4xl font-bold text-primary">{filiere.name}</h1>
        <h2 className="text-2xl text-primary/80 font-arabic">{filiere.name_ar}</h2>
        <p className="text-xl text-slate-600 max-w-2xl mx-auto">{filiere.tagline}</p>
        
        {filiere.best_for?.profiles && (
          <div className="flex flex-wrap gap-2 justify-center mt-4">
            {filiere.best_for.profiles.map((profile: string, i: number) => (
              <Badge key={i} variant="secondary" className="text-sm py-1 px-3">
                {profile}
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Overview */}
      {filiere.overview && (
        <div className="max-w-4xl mx-auto text-center">
            <p className="text-lg text-slate-700 leading-relaxed">{filiere.overview.short_description}</p>
        </div>
      )}

      {/* Intro Key Principle */}
      {filiere.how_it_works?.key_principle && (
        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-6 rounded-r-lg">
          <div className="flex gap-4">
              <AlertTriangle className="text-yellow-600 h-6 w-6 shrink-0" />
              <div>
                  <h3 className="font-bold text-yellow-800 text-lg">Principe Clé</h3>
                  <p className="text-yellow-700">{filiere.how_it_works.key_principle}</p>
              </div>
          </div>
        </div>
      )}

      {/* Scope of Care */}
      {filiere.scope_of_care && (
        <Card className="border-blue-100 bg-blue-50/30">
            <CardHeader>
                <CardTitle className="text-blue-700 flex items-center gap-2">
                    <Info className="h-5 w-5" /> Couverture des soins
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <p>{filiere.scope_of_care.description}</p>
                <div className="flex flex-wrap gap-2">
                    {filiere.scope_of_care.included_services.map((service: string, i: number) => (
                        <Badge key={i} variant="outline" className="bg-white text-blue-700 border-blue-200">
                            {service}
                        </Badge>
                    ))}
                </div>
            </CardContent>
        </Card>
      )}

      {/* Pros & Cons */}
      <div className="grid md:grid-cols-2 gap-8">
        <Card className="border-green-200 bg-green-50/50">
          <CardHeader>
            <CardTitle className="text-green-700 flex items-center gap-2">
              <CheckCircle2 /> Avantages
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {filiere.advantages?.map((adv: string, i: number) => (
              <div key={i} className="flex gap-2 items-start">
                <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 shrink-0" />
                <span>{adv}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-red-200 bg-red-50/50">
          <CardHeader>
            <CardTitle className="text-red-700 flex items-center gap-2">
              <XCircle /> Limitations
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {filiere.limitations?.map((lim: string, i: number) => (
              <div key={i} className="flex gap-2 items-start">
                <XCircle className="h-5 w-5 text-red-500 mt-0.5 shrink-0" />
                <span>{lim}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* How it works Steps */}
      {filiere.how_it_works?.steps && (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold">Comment ça marche ?</h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {filiere.how_it_works.steps.map((step: any) => (
                    <Card key={step.step} className="relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-primary"></div>
                        <CardHeader className="pb-2">
                            <div className="bg-primary/10 w-8 h-8 rounded-full flex items-center justify-center font-bold text-primary text-lg mb-2">
                                {step.step}
                            </div>
                            <CardTitle className="text-lg">{step.title}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-slate-600 text-sm">{step.description}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
      )}

     {/* Payment Section (Simplified) */}
     {filiere.payment_method && (
        <Card className="bg-slate-900 text-white overflow-hidden">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <div className="bg-white/20 p-2 rounded">💳</div>
                    Méthode de Paiement: {filiere.payment_method.type}
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex items-start gap-4">
                    <p className="text-slate-300 text-lg leading-relaxed">
                        {filiere.payment_method.explanation}
                    </p>
                </div>
            </CardContent>
        </Card>
      )}

      {/* Direct Access Exceptions (Private) */}
      {filiere.direct_access_exceptions && (
        <div className="bg-purple-50 p-8 rounded-2xl space-y-4 border border-purple-100">
            <h3 className="text-xl font-bold text-purple-900">{filiere.direct_access_exceptions.title}</h3>
            <p className="text-purple-700">{filiere.direct_access_exceptions.description}</p>
            <div className="flex flex-wrap gap-2">
                {filiere.direct_access_exceptions.specialties.map((spec: string, i: number) => (
                    <Badge key={i} className="bg-purple-100 text-purple-800 hover:bg-purple-200 border-none px-3 py-1">
                        {spec}
                    </Badge>
                ))}
            </div>
        </div>
      )}

      {/* When to Choose */}
      {filiere.when_to_choose && (
        <div className="space-y-4">
            <h2 className="text-2xl font-bold">Quand choisir cette filière ?</h2>
            <div className="bg-slate-50 p-6 rounded-xl space-y-3">
                {filiere.when_to_choose.map((text: string, i: number) => (
                    <div key={i} className="flex gap-3 items-center">
                        <div className="h-2 w-2 rounded-full bg-primary shrink-0" />
                        <span className="text-slate-700 font-medium">{text}</span>
                    </div>
                ))}
            </div>
        </div>
      )}

      {/* Real Life Example */}
      {filiere.real_life_example && (
        <Card className="border-l-4 border-l-green-500">
            <CardHeader>
                <CardTitle className="text-lg">Exemple Concret</CardTitle>
                <CardDescription>{filiere.real_life_example.scenario}</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-slate-700 italic">"{filiere.real_life_example.summary}"</p>
            </CardContent>
        </Card>
      )}

      {/* FAQs */}
      {filiere.faqs && (
        <div className="space-y-4">
            <h2 className="text-2xl font-bold">Questions Fréquentes</h2>
            <div className="grid gap-4 md:grid-cols-2">
                {filiere.faqs.map((faq: any, i: number) => (
                    <Card key={i}>
                        <CardHeader>
                            <h3 className="font-semibold text-slate-900">{faq.question}</h3>
                        </CardHeader>
                        <CardContent>
                             <p className="text-slate-600">{faq.answer}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
      )}

    </Container>
  );
}
