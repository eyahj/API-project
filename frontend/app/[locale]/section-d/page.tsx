import { Link } from '@/i18n/routing';
import { Pill, Activity, FileText, Search, ArrowRight } from 'lucide-react';
import Container from '@/components/layout/Container';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';


export default function SectionDOverview() {
  return (
    <>
      {/* Section Hero */}

        {/* Section Hero */}
        <section className="bg-white border-b py-16">
          <Container>
            <div className="max-w-3xl space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 text-red-700 text-sm font-medium">
                <Pill className="h-4 w-4" />
                Section D
              </div>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
                Médicaments et Dispositifs Médicaux
              </h1>
              <p className="text-xl text-slate-600 leading-relaxed">
                Accédez à la base de données officielle de la CNAM pour vérifier la couverture, 
                les prix et les alternatives de vos produits de santé.
              </p>
              
              <div className="pt-4 max-w-lg">
                <Link href="/section-d/medications">
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                    <div className="h-14 w-full bg-slate-50 border border-slate-200 rounded-lg flex items-center pl-10 pr-4 text-muted-foreground shadow-sm group-hover:border-primary/50 group-hover:shadow-md transition-all">
                      Rechercher un médicament (ex: Panadol)...
                    </div>
                  </div>
                </Link>
                <p className="text-xs text-muted-foreground mt-2 pl-1">
                  Recherche instantanée par nom commercial ou DCI
                </p>
              </div>
            </div>
          </Container>
        </section>

        {/* Tools Grid */}
        <section className="py-16">
          <Container>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Tool 1 */}
              <Card className="hover:shadow-lg transition-all cursor-pointer group border-t-4 border-t-red-500">
                <CardHeader>
                  <CardTitle className="text-xl flex items-center gap-3">
                    <div className="p-2 bg-red-100 rounded-lg text-red-600 group-hover:scale-110 transition-transform">
                      <Search className="h-6 w-6" />
                    </div>
                    Recherche de Médicaments
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <CardDescription className="text-base">
                    Vérifiez si votre médicament est remboursable, son prix public officiel et son taux de couverture.
                  </CardDescription>
                  <ul className="space-y-2 text-sm text-slate-600">
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-red-400" />
                      Prix Publics TTC à jour
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-red-400" />
                      Taux de remboursement (APCI/Base)
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-red-400" />
                      Génériques équivalents
                    </li>
                  </ul>
                  <div className="pt-2">
                    <Link href="/section-d/medications">
                      <Button className="w-full gap-2 bg-red-600 hover:bg-red-700">
                        Accéder au moteur de recherche <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Tool 2 */}
              <Card className="hover:shadow-lg transition-all group border-t-4 border-t-orange-500">
                <CardHeader>
                  <CardTitle className="text-xl flex items-center gap-3">
                    <div className="p-2 bg-orange-100 rounded-lg text-orange-600">
                      <Activity className="h-6 w-6" />
                    </div>
                    Dispositifs Médicaux
                    <Badge variant="outline" className="ml-auto text-orange-600 border-orange-200 bg-orange-50">
                      Base de données
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <CardDescription className="text-base">
                    Base de données des appareillages, prothèses et matériel médical pris en charge.
                  </CardDescription>
                  <ul className="space-y-2 text-sm text-slate-600">
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-orange-400" />
                      Fauteuils roulants, lits médicaux...
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-orange-400" />
                      Conditions de prise en charge
                    </li>
                  </ul>
                  <div className="pt-2">
                    <Link href="/section-d/devices">
                      <Button className="w-full gap-2 bg-orange-600 hover:bg-orange-700">
                        Accéder au catalogue <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          </Container>
        </section>

        {/* Info Section */}
        <section className="bg-slate-100 py-16">
          <Container>
            <div className="bg-white rounded-2xl p-8 shadow-sm border md:flex items-center gap-8">
              <div className="flex-1 space-y-4">
                <h3 className="text-2xl font-bold text-slate-900">Comprendre le remboursement</h3>
                <p className="text-slate-600">
                  Les médicaments sont classés en catégories (Vital, Essentiel, Intermédiaire) qui déterminent leur niveau de prise en charge. 
                  Certains nécessitent une demande d'Entente Préalable (AP) avant l'achat.
                </p>
                <Link href="/section-a/key-concepts">
                  <Button variant="link" className="px-0 text-red-600">
                    En savoir plus sur les règles de remboursement →
                  </Button>
                </Link>
              </div>
              <div className="hidden md:block w-px h-32 bg-slate-200" />
              <div className="flex-1 pt-6 md:pt-0">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-lg shrink-0">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900 mb-1">Besoin d'un formulaire ?</h4>
                    <p className="text-sm text-slate-600 mb-3">
                      Pour demander une prise en charge (APCI, AP), téléchargez les formulaires officiels.
                    </p>
                    <Link href="/section-f">
                      <Button variant="outline" size="sm">
                        Accéder aux documents
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </Container>
        </section>
    </>
  );
}

