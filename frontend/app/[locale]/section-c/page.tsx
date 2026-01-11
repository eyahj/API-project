'use client';

import { useQuery } from '@tanstack/react-query';
import { sectionCService } from '@/services/section-c.service';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import Container from '@/components/layout/Container';
import { Pill, Activity, Stethoscope, Hospital } from 'lucide-react';

import { Link } from '@/i18n/routing';

export default function SectionCPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['section-c-overview'],
    queryFn: sectionCService.getOverview,
  });

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (error) return <div className="text-red-500 text-center py-20">Erreur de chargement.</div>;
  if (!data) return null;

  const cards = [
    {
      key: 'consultations',
      title: 'Consultations',
      data: data.consultations,
      icon: Stethoscope,
      color: 'text-blue-500',
      bg: 'bg-blue-50',
      href: '/section-c/consultations'
    },
    {
      key: 'medical_acts',
      title: 'Actes Médicaux',
      data: data.medical_acts,
      icon: Activity,
      color: 'text-purple-500',
      bg: 'bg-purple-50',
      href: '/section-c/medical-acts'
    },
    {
      key: 'hospitalizations',
      title: 'Hospitalisations',
      data: data.hospitalizations,
      icon: Hospital,
      color: 'text-red-500',
      bg: 'bg-red-50',
      href: '/section-c/hospitalizations'
    },
    {
      key: 'apci',
      title: 'APCI (Maladies Chroniques)',
      data: data.apci,
      icon: Pill,
      color: 'text-green-500',
      bg: 'bg-green-50',
      href: '/section-c/apci'
    }
  ];

  return (
    <Container className="py-8 space-y-8">
      <div className="space-y-4">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Prestations et Actes
        </h1>
        <p className="text-xl text-slate-500 max-w-3xl">
          Découvrez la couverture détaillée des actes médicaux et services de santé.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
        {cards.map((card) => (
          <Link key={card.key} href={card.href} className="block group">
            <Card className="hover:shadow-lg transition-all cursor-pointer group-hover:border-primary/30 group-hover:bg-slate-50/50">
              <CardHeader className="flex flex-row items-center gap-4">
                <div className={`p-4 rounded-xl ${card.bg} ${card.color} transition-transform group-hover:scale-110`}>
                  <card.icon className="h-8 w-8" />
                </div>
                <div>
                  <CardTitle className="text-xl mb-1 group-hover:text-primary transition-colors">{card.title}</CardTitle>
                  <div className="text-sm font-medium text-slate-500">
                    {card.data.description}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm mt-2">
                  <span className="text-slate-500">Total éléments:</span>
                  <span className="font-bold text-slate-900 bg-slate-100 px-2 py-1 rounded">
                    {'total_acts' in card.data ? card.data.total_acts : 
                     'total_services' in card.data ? card.data.total_services : 
                     card.data.total_diseases}
                  </span>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </Container>
  );
}
