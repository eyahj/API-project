"use client";

import { useQuery } from "@tanstack/react-query";
import { filiereService } from "@/services/filiere.service";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import Container from "@/components/layout/Container";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/routing";
import { AlertCircle, Star, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function SectionBPage() {
  const {
    data: filieres,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["filieres"],
    queryFn: filiereService.getAllFilieres,
  });

  return (
    <Container className="py-8 space-y-12">
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">
          Choisissez votre Parcours de Soins
        </h1>
        <p className="text-xl text-slate-500">
          La CNAM propose 3 filières adaptées à vos besoins. Comparez-les et
          choisissez celle qui vous convient le mieux.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : error ? (
        <div className="p-4 rounded-lg bg-red-50 text-red-600 flex items-center gap-2 justify-center">
          <AlertCircle className="h-5 w-5" />
          Une erreur est survenue lors du chargement des filières.
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-3">
          {filieres?.map((filiere) => (
            <Card
              key={filiere.id}
              className="flex flex-col hover:shadow-xl transition-shadow border-t-4 border-t-primary"
            >
              <CardHeader className="text-center pb-2">
                <div className="text-5xl mb-4">{filiere.icon}</div>
                <CardTitle className="text-2xl">{filiere.name}</CardTitle>
                <div className="text-sm text-primary font-bold font-arabic">
                  {filiere.name_ar}
                </div>
              </CardHeader>
              <CardContent className="flex-1 space-y-6 text-center">
                <p className="text-slate-600 italic">"{filiere.tagline}"</p>

                <div className="space-y-2 text-left bg-slate-50 p-4 rounded-lg text-sm">
                  <div className="font-semibold text-slate-900 mb-2">
                    Idéal si :
                  </div>
                  {filiere.best_for_summary.map((point, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>{point}</span>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs text-slate-500">
                  <div className="flex flex-col items-center">
                    <div className="flex">
                      {[...Array(filiere.cost_rating)].map((_, i) => (
                        <Star
                          key={i}
                          size={10}
                          fill="currentColor"
                          className="text-yellow-400"
                        />
                      ))}
                    </div>
                    <span>Coût</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="flex">
                      {[...Array(filiere.freedom_rating)].map((_, i) => (
                        <Star
                          key={i}
                          size={10}
                          fill="currentColor"
                          className="text-blue-400"
                        />
                      ))}
                    </div>
                    <span>Liberté</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="flex">
                      {[...Array(filiere.simplicity_rating)].map((_, i) => (
                        <Star
                          key={i}
                          size={10}
                          fill="currentColor"
                          className="text-green-400"
                        />
                      ))}
                    </div>
                    <span>Simplicité</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Link
                  href={`/section-b/filieres/${filiere.id}`}
                  className="w-full"
                >
                  <Button className="w-full gap-2">
                    Détails & Tarifs <ArrowRight size={16} />
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <div className="bg-slate-100 rounded-2xl p-8 text-center space-y-4">
        <h2 className="text-2xl font-bold">Besoin d'aide pour choisir ?</h2>
        <p className="text-slate-600">
          Utilisez nos outils pour simuler vos coûts ou pour trouver la filière
          adaptée à votre profil.
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/section-b/calculator">
            <Button variant="outline">Simulateur de Coûts</Button>
          </Link>
          <Link href="/section-b/compare">
            <Button variant="secondary">
              Assistant de Choix
            </Button>
          </Link>
        </div>
      </div>
    </Container>
  );
}
