'use client';

import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { filiereService } from '@/services/filiere.service';
import { Spinner } from '@/components/ui/spinner';
import Container from '@/components/layout/Container';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from '@/i18n/routing';
import { CheckCircle2, ArrowRight, HelpCircle, User, Wallet, Shield } from 'lucide-react';
import { RecommendationAnswers } from '@/types/filiere.types';

export default function AssistantPage() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<any>({
    budget: '',
    can_advance_money: null,
    priority: '',
    preference: ''
  });

  const { data: comparisonData } = useQuery({
    queryKey: ['compareFilieres'],
    queryFn: () => filiereService.compareFilieres(),
  });

  const mutation = useMutation({
    mutationFn: (data: any) => filiereService.getRecommendation(data),
  });

  const handleAnswer = (key: string, value: any) => {
    setAnswers((prev: any) => ({ ...prev, [key]: value }));
    if (step < 3) {
      setStep(step + 1);
    } else {
      // Final step, submit
      mutation.mutate({ ...answers, [key]: value });
      setStep(4);
    }
  };

  const reset = () => {
    setStep(0);
    setAnswers({});
    mutation.reset();
  };

  const steps = [
    {
      question: "Quel est votre budget pour les soins de santé ?",
      key: "budget",
      options: [
        { label: "Budget Limité (Je veux payer le moins possible)", value: "limited", icon: Wallet },
        { label: "Budget Modéré (Je cherche un équilibre)", value: "moderate", icon: Wallet },
        { label: "Budget Flexible (Le prix n'est pas un problème)", value: "flexible", icon: Wallet },
      ]
    },
    {
      question: "Pouvez-vous avancer les frais médicaux ?",
      key: "can_advance_money",
      options: [
        { label: "Oui, je peux payer et me faire rembourser plus tard", value: true, icon: CheckCircle2 },
        { label: "Non, je préfère payer uniquement ma part (Ticket modérateur)", value: false, icon: Shield },
      ]
    },
    {
      question: "Quelle est votre priorité absolue ?",
      key: "priority",
      options: [
        { label: "Coût (Payer le moins cher)", value: "cost", icon: Wallet },
        { label: "Liberté (Choisir n'importe quel médecin)", value: "freedom", icon: User },
        { label: "Simplicité (Pas de paperasse)", value: "simplicity", icon: CheckCircle2 },
      ]
    },
    {
      question: "Avez-vous une préférence de secteur ?",
      key: "preference",
      options: [
        { label: "Secteur Public", value: "public", icon: Shield },
        { label: "Secteur Privé", value: "private", icon: User },
        { label: "Pas de préférence", value: "no_preference", icon: HelpCircle },
      ]
    }
  ];

  /* PROCESSING / RESULT VIEW */
  if (step === 4) {
    if (mutation.isPending) {
        return (
            <Container className="py-20 flex flex-col items-center justify-center space-y-4">
                <Spinner size="lg" />
                <p className="text-slate-600 font-medium">Analyse de vos réponses...</p>
            </Container>
        );
    }

    if (mutation.isError) {
        return (
            <Container className="py-20 text-center space-y-6">
                <Card className="border-red-200 bg-red-50">
                    <CardHeader>
                        <CardTitle className="text-red-700">Erreur lors de la recommandation</CardTitle>
                        <CardDescription>Une erreur est survenue lors de l'analyse de vos besoins.</CardDescription>
                    </CardHeader>
                    <CardFooter className="justify-center">
                        <Button onClick={reset}>Veuillez réessayer</Button>
                    </CardFooter>
                </Card>
            </Container>
        );
    }

    if (mutation.isSuccess && mutation.data) {
        const result = mutation.data.recommendation;
        const targetLink = `/section-b/filieres/${result.primary}`;

        return (
        <Container className="py-12 max-w-2xl">
            <Card className="border-2 border-primary/20 shadow-xl">
            <CardHeader className="text-center bg-primary/5 pb-8 pt-8">
                <h1 className="text-3xl font-bold text-primary mb-2">Résultat de l'Assistant</h1>
                <p className="text-slate-600">Basé sur vos réponses, nous vous recommandons :</p>
            </CardHeader>
            <CardContent className="pt-8 space-y-6">
                <div className="text-center">
                    <Badge className="text-xl py-2 px-6 mb-4">{result.name}</Badge>
                    <p className="text-lg text-slate-800 leading-relaxed font-medium">
                        {result.reasoning}
                    </p>
                </div>

                <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                    <h3 className="font-bold mb-2 text-slate-700">Pourquoi ce choix ?</h3>
                    <ul className="space-y-2 text-sm text-slate-600">
                        <li className="flex gap-2">
                            <CheckCircle2 className="w-4 h-4 text-green-500" /> 
                            Priorité : {answers.priority === 'cost' ? 'Coût maîtrisé' : answers.priority === 'freedom' ? 'Liberté de choix' : 'Simplicité'}
                        </li>
                        <li className="flex gap-2">
                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                            Capacité d'avance : {answers.can_advance_money ? 'Oui' : 'Non'}
                        </li>
                    </ul>
                </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3 pb-8">
                <Link href={targetLink} className="w-full">
                    <Button className="w-full text-lg h-12">
                    Voir les détails de cette filière <ArrowRight className="ml-2" />
                    </Button>
                </Link>
                <Button variant="outline" onClick={reset} className="w-full">
                    Recommencer le questionnaire
                </Button>
            </CardFooter>
            </Card>
        </Container>
        );
    }

    // Still preparing or unknown state
    return <Container className="py-20 flex justify-center"><Spinner size="lg" /></Container>;
  }

  /* WIZARD VIEW */
  const currentQ = steps[step];
  // No need for check here as steps[0-3] are guaranteed


  return (
    <Container className="py-12 max-w-2xl">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-primary mb-2">Assistant de Choix CNAM</h1>
        <p className="text-slate-600">Répondez à 4 questions simples pour trouver votre filière idéale.</p>
      </div>

      <Card className="shadow-lg">
        <CardHeader>
            <div className="flex justify-between items-center text-sm text-slate-400 mb-2">
                <span>Étape {step + 1} sur {steps.length}</span>
                <span>{Math.round(((step + 1) / steps.length) * 100)}%</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-primary h-full transition-all duration-500" style={{ width: `${((step + 1) / steps.length) * 100}%` }}></div>
            </div>
            <CardTitle className="text-2xl pt-4 text-center">
                {currentQ.question}
            </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
            {currentQ.options.map((opt, i) => (
                <Button
                    key={i}
                    variant="outline"
                    className="w-full h-auto py-6 text-left flex justify-start gap-4 hover:border-primary hover:bg-primary/5 group"
                    onClick={() => handleAnswer(currentQ.key, opt.value)}
                >
                    <div className="bg-slate-100 p-3 rounded-full group-hover:bg-white transition-colors">
                        <opt.icon className="w-6 h-6 text-slate-600 group-hover:text-primary" />
                    </div>
                    <div>
                        <div className="font-bold text-lg text-slate-700 group-hover:text-primary">{opt.label}</div>
                    </div>
                </Button>
            ))}
        </CardContent>
        <CardFooter className="justify-center pt-8 pb-4">
               {step > 0 && (
                   <Button variant="ghost" onClick={() => setStep(step - 1)} size="sm" className="text-slate-400 hover:text-slate-600">
                       Retour à la question précédente
                   </Button>
               )}
        </CardFooter>
      </Card>

      {/* Comparison Fallback */}
      {comparisonData?.comparison && (
         <div className="mt-12 text-center">
             <p className="text-slate-500 mb-4">Ou préférez-vous comparer par vous-même ?</p>
             <div className="bg-white p-6 rounded-xl border border-slate-200 text-left">
                  <h3 className="font-bold text-slate-700 mb-4 text-center">Aperçu rapide des scores</h3>
                   <div className="grid grid-cols-4 gap-2 text-sm">
                       <div className="font-bold text-slate-400">Critère</div>
                       <div className="font-bold text-blue-600 text-center">Public</div>
                       <div className="font-bold text-purple-600 text-center">Privé</div>
                       <div className="font-bold text-orange-600 text-center">Remb.</div>
                        {comparisonData.comparison.criteria.slice(0, 3).map((c: any) => (
                            <div key={c.key} className="contents">
                                <span className="py-2 text-slate-600">{c.name}</span>
                                <span className="text-center">{comparisonData.comparison.scores.public[c.key]}/5</span>
                                <span className="text-center">{comparisonData.comparison.scores.private[c.key]}/5</span>
                                <span className="text-center">{comparisonData.comparison.scores.reimbursement[c.key]}/5</span>
                            </div>
                        ))}
                   </div>
             </div>
         </div>
      )}
    </Container>
  );
}
