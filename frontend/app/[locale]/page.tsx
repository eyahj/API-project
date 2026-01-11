import { Link } from '@/i18n/routing';
import { 
  ShieldCheck, 
  Stethoscope, 
  Pill, 
  MapPin, 
  FileText, 
  Calculator, 
  Search,
  ArrowRight,
  Activity
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Container from '@/components/layout/Container';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';
import { useTranslations } from 'next-intl';

export default function Home() {
  const t = useTranslations('Index');
  const s = useTranslations('Sections');
  
  const sections = [
    {
      title: s('a_title'),
      description: s('a_desc'),
      icon: ShieldCheck,
      href: "/section-a",
      color: "text-blue-600",
      bg: "bg-blue-50"
    },
    {
      title: s('b_title'),
      description: s('b_desc'),
      icon: Activity,
      href: "/section-b",
      color: "text-green-600",
      bg: "bg-green-50"
    },
    {
      title: s('c_title'),
      description: s('c_desc'),
      icon: Stethoscope,
      href: "/section-c",
      color: "text-purple-600",
      bg: "bg-purple-50"
    },
    {
      title: s('d_title'),
      description: s('d_desc'),
      icon: Pill,
      href: "/section-d",
      color: "text-red-600",
      bg: "bg-red-50"
    },
    {
      title: s('e_title'),
      description: s('e_desc'),
      icon: MapPin,
      href: "/section-e",
      color: "text-orange-600",
      bg: "bg-orange-50"
    },
    {
      title: s('f_title'),
      description: s('f_desc'),
      icon: FileText,
      href: "/section-f",
      color: "text-indigo-600",
      bg: "bg-indigo-50"
    }
  ];

  return (
    <>
      {/* Hero Section */}

        {/* Hero Section */}
        <section className="relative overflow-hidden bg-primary text-primary-foreground pt-20 pb-32">
          <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]"></div>
          <Container className="relative z-10">
            <div className="max-w-3xl mx-auto text-center space-y-8">
              <Badge variant="secondary" className="px-4 py-1.5 text-sm font-medium rounded-full">
                {t('title')}
              </Badge>
              <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">
                {t('hero_title')}
              </h1>
              <p className="text-xl text-blue-100 max-w-2xl mx-auto leading-relaxed">
                {t('hero_subtitle')}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <Link href="/section-d/medications">
                  <Button size="lg" variant="secondary" className="w-full sm:w-auto gap-2 font-semibold">
                    <Search className="h-4 w-4" />
                    {t('cta_search')}
                  </Button>
                </Link>
                <Link href="/section-b/calculator">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto gap-2 bg-transparent border-white text-white hover:bg-white/10 hover:text-white font-semibold">
                    <Calculator className="h-4 w-4" />
                    Simuler mes coûts
                  </Button>
                </Link>
              </div>
            </div>
          </Container>
          
          {/* Decorative wave */}
          <div className="absolute bottom-0 left-0 right-0 h-16 bg-slate-50" style={{ clipPath: "polygon(0 100%, 100% 100%, 100% 0, 0 100%)" }}></div>
        </section>

        {/* Features Grid */}
        <section className="py-20 -mt-16 relative z-20">
          <Container>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sections.map((section, index) => (
                <Link key={index} href={section.href} className="group h-full">
                  <Card className="h-full transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border-0 shadow-md overflow-hidden">
                    <CardHeader className="pb-4">
                      <div className={cn("w-12 h-12 rounded-lg flex items-center justify-center mb-4 transition-colors group-hover:scale-110 duration-300", section.bg, section.color)}>
                        <section.icon className="h-6 w-6" />
                      </div>
                      <CardTitle className="text-xl group-hover:text-primary transition-colors">
                        {section.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-base leading-relaxed mb-4">
                        {section.description}
                      </CardDescription>
                      <div className="flex items-center text-sm font-medium text-primary opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                        Explorer <ArrowRight className="ml-1 h-4 w-4" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </Container>
        </section>

        {/* Highlights Section */}
        <section className="py-20 bg-white border-t">
          <Container>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div className="space-y-6">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                  Prenez le contrôle de votre parcours de soins
                </h2>
                <p className="text-lg text-slate-600 leading-relaxed">
                  Notre portail vous offre des outils puissants pour prendre les meilleures décisions 
                  pour vous et votre famille.
                </p>
                
                <ul className="space-y-4">
                  {[
                    "Calculateur de coûts intelligent pour comparer Public vs Privé",
                    "Carte interactive des 5000+ prestataires conventionnés",
                    "Base de données complète des médicaments et alternatives génériques",
                    "Assistant de préparation de vos dossiers de remboursement"
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <div className="mt-1 h-5 w-5 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                        <ArrowRight className="h-3 w-3 text-green-600" />
                      </div>
                      <span className="text-slate-700">{item}</span>
                    </li>
                  ))}
                </ul>
                
                <div className="pt-4">
                  <Link href="/auth/register">
                    <Button size="lg" className="gap-2">
                      Créer mon compte gratuit
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <p className="mt-3 text-sm text-slate-500">
                    Un compte personnel vous permet de suivre vos remboursements.
                  </p>
                </div>
              </div>
              
              <div className="relative">
                {/* Abstract visual representation of the app interface */}
                <div className="relative rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 p-8 shadow-2xl border border-slate-200">
                  <div className="absolute -top-6 -right-6 w-24 h-24 bg-blue-500 rounded-full opacity-20 blur-2xl"></div>
                  <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-purple-500 rounded-full opacity-20 blur-2xl"></div>
                  
                  <div className="space-y-4 bg-white rounded-xl p-6 shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between border-b pb-4">
                      <div className="space-y-1">
                        <div className="h-2 w-24 bg-slate-200 rounded"></div>
                        <div className="h-4 w-48 bg-slate-900 rounded opacity-10"></div>
                      </div>
                      <div className="h-8 w-8 bg-blue-100 rounded-full"></div>
                    </div>
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg">
                        <div className="h-10 w-10 bg-green-100 rounded flex items-center justify-center">
                          <Calculator className="h-5 w-5 text-green-600" />
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="h-3 w-24 bg-slate-300 rounded"></div>
                          <div className="h-2 w-16 bg-slate-200 rounded"></div>
                        </div>
                        <div className="h-6 w-16 bg-white border rounded"></div>
                      </div>
                      <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg">
                        <div className="h-10 w-10 bg-blue-100 rounded flex items-center justify-center">
                          <MapPin className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="h-3 w-32 bg-slate-300 rounded"></div>
                          <div className="h-2 w-20 bg-slate-200 rounded"></div>
                        </div>
                        <div className="h-6 w-16 bg-white border rounded"></div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Floating badge */}
                  <div className="absolute -right-4 top-1/2 transform -translate-y-1/2 bg-white p-4 rounded-lg shadow-lg border border-slate-100 max-w-[200px]">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="h-2 w-2 rounded-full bg-green-500"></div>
                      <span className="text-xs font-semibold text-slate-700">Remboursement</span>
                    </div>
                    <div className="text-2xl font-bold text-slate-900">70%</div>
                    <div className="text-xs text-slate-500 mt-1">Couverture estimée</div>
                  </div>
                </div>
              </div>
            </div>
          </Container>
        </section>
    </>
  );
}

