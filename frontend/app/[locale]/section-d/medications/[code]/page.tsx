'use client';

import { useParams } from 'next/navigation';
import { useRouter } from '@/i18n/routing';
import { Link } from '@/i18n/routing';
import { notFound } from 'next/navigation';
import { 
  ArrowLeft, 
  Pill, 
  CheckCircle2, 
  XCircle, 
  Building2, 
  Tag, 
  Beaker,
  AlertTriangle,
  TrendingDown
} from 'lucide-react';
import Container from '@/components/layout/Container';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import { useMedicationDetails, useMedicationAlternatives } from '@/hooks/useMedication';
import { formatPrice, formatPercentage } from '@/lib/utils/currency';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils/cn';

export default function MedicationDetailsPage() {
  const params = useParams();
  const code = params.code as string;
  const router = useRouter();
  
  const { data: medication, isLoading, error } = useMedicationDetails(code);
  const { data: alternatives, isLoading: isLoadingAlternatives } = useMedicationAlternatives(
    code, 
    { cheaper_only: true }
  );

  if (isLoading) {
    return (
      <main className="flex-1 flex items-center justify-center">
        <Spinner size="lg" />
      </main>

    );
  }

  if (error || !medication) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center space-y-4">
        <AlertTriangle className="h-12 w-12 text-yellow-500" />
        <h2 className="text-xl font-semibold">Médicament introuvable</h2>
        <Button onClick={() => router.back()}>Retour à la liste</Button>
      </main>

    );
  }

  // Robust mapping for both uppercase and lowercase keys
  const med: any = medication;
  const name = med.NOM_COMMERCIAL || med.nom_commercial;
  const code_val = med.CODE_PCT || med.code_pct;
  const dci = med.DCI || med.dci;
  const dosage = med.DOSAGE || med.dosage;
  const presentation = med.PRESENTATION || med.presentation;
  const price = med.PRIX_PUBLIC_TTC || med.prix_public || med.PRIX_TTC;
  const reimbursement_rate = med.TAUX_REMB !== undefined ? med.TAUX_REMB : (med.taux_remboursement !== undefined ? parseInt(med.taux_remboursement) : 0);
  const lab = med.LABORATOIRE || med.laboratoire || 'N/A';
  const forme = med.FORME || med.forme || presentation;
  const classe = med.CLASSE_REMB || med.classe_remboursable || 'N/A';
  const categorie = med.CATEGORIE || med.categorie || 'N/A';

  const isReimbursable = reimbursement_rate > 0;

  return (
    <>
      <main className="flex-1 py-8">


        <Container>
          {/* Breadcrumb / Back */}
          <div className="mb-6">
            <Button variant="ghost" className="gap-2 pl-0 hover:pl-2 transition-all" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4" />
              Retour aux médicaments
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Info - Left Column (2/3) */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-t-4 border-t-primary shadow-md overflow-hidden">
                <CardHeader className="bg-white border-b pb-8">
                  <div className="flex flex-col md:flex-row justify-between md:items-start gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-muted-foreground uppercase tracking-wider text-[10px]">
                          Code: {code_val}
                        </Badge>
                        <Badge variant={isReimbursable ? "success" : "secondary"}>
                          {isReimbursable ? "Remboursable" : "Non remboursable"}
                        </Badge>
                      </div>
                      <h1 className="text-3xl md:text-4xl font-bold text-slate-900">
                        {name}
                      </h1>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-lg text-slate-600">
                        <span className="font-medium text-slate-900">{dci}</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                        <span>{dosage}</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                        <span>{presentation}</span>
                      </div>
                    </div>
                    
                    <div className="bg-slate-50 p-4 rounded-xl border flex flex-col items-center min-w-[140px]">
                      <span className="text-sm text-muted-foreground uppercase font-medium">Prix Public</span>
                      <span className="text-3xl font-bold text-primary">
                        {formatPrice(price)}
                      </span>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-8 grid gap-8">
                  {/* Detailed Specs */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h3 className="flex items-center gap-2 font-semibold text-slate-900">
                        <Building2 className="h-4 w-4 text-primary" />
                        Fabricant
                      </h3>
                      <p className="text-slate-600 pl-6 border-l-2 border-slate-100">
                        {lab || 'Information non disponible'}
                      </p>
                    </div>
                    
                    <div className="space-y-4">
                      <h3 className="flex items-center gap-2 font-semibold text-slate-900">
                        <Beaker className="h-4 w-4 text-primary" />
                        Forme Pharmaceutique
                      </h3>
                      <p className="text-slate-600 pl-6 border-l-2 border-slate-100">
                        {forme}
                      </p>
                    </div>
                    
                    <div className="space-y-4">
                      <h3 className="flex items-center gap-2 font-semibold text-slate-900">
                        <Tag className="h-4 w-4 text-primary" />
                        Classification
                      </h3>
                      <div className="pl-6 border-l-2 border-slate-100 space-y-1">
                        <p className="text-slate-600">Catégorie: <strong>{categorie}</strong></p>
                        <p className="text-slate-600">Classe: {classe}</p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Coverage Box */}
                  <div className={cn(
                    "rounded-xl p-6 border flex items-start gap-4",
                    isReimbursable ? "bg-green-50/50 border-green-100" : "bg-slate-50 border-slate-100"
                  )}>
                    {isReimbursable ? (
                      <CheckCircle2 className="h-6 w-6 text-green-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="h-6 w-6 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-2">
                       <h3 className={cn("font-semibold text-lg", isReimbursable ? "text-green-800" : "text-slate-700")}>
                         {isReimbursable 
                           ? `Remboursé à hauteur de ${formatPercentage(reimbursement_rate)}` 
                           : "Ce médicament n'est pas remboursé par la CNAM"}
                       </h3>
                       <p className="text-slate-600 leading-relaxed">
                         {isReimbursable 
                           ? "Le montant remboursé est calculé sur la base du tarif de référence et selon votre régime (APCI ou Régime de base). Le ticket modérateur reste à votre charge."
                           : "Les frais engagés pour l'achat de ce médicament resteront intégralement à votre charge."}
                       </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Alternatives Section */}
              {Array.isArray(alternatives) && alternatives.length > 0 && (
                <div className="pt-6">

                  <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
                    <TrendingDown className="h-6 w-6 text-green-600" />
                    Alternatives Moins Chères
                  </h2>
                  <div className="grid gap-3">
                    {alternatives.map((alt) => (
                      <Link key={alt.CODE_PCT} href={`/section-d/medications/${alt.CODE_PCT}`}>
                        <Card className="hover:shadow-md transition-all group border-l-4 border-l-green-500">
                          <CardContent className="p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
                             <div className="space-y-1 w-full">
                               <div className="flex justify-between w-full">
                                 <h4 className="font-semibold text-blue-700 group-hover:underline">
                                   {alt.NOM_COMMERCIAL || alt.nom_commercial}
                                 </h4>
                                 <Badge variant="success" className="bg-green-100 text-green-800 border-green-200">
                                   -{formatPrice(alt.price_difference)}
                                 </Badge>
                               </div>
                               <p className="text-sm text-slate-500">
                                 {alt.LABORATOIRE || alt.laboratoire}
                               </p>

                             </div>
                             <div className="text-right min-w-[80px]">
                               <div className="font-bold text-lg">{formatPrice(alt.PRIX_PUBLIC_TTC)}</div>
                             </div>
                          </CardContent>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar - Right Column (1/3) */}
            <div className="space-y-6">
              <Card className="bg-blue-50 border-blue-100 shadow-none">
                <CardHeader>
                   <CardTitle className="flex items-center gap-2 text-blue-800 text-lg">
                     <Pill className="h-5 w-5" />
                     Substance Active
                   </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-medium text-lg text-blue-900 mb-2">{med.DCI || med.dci}</p>
                  <p className="text-sm text-blue-700 leading-relaxed">
                    Vous pouvez demander à votre pharmacien s'il existe un médicament générique équivalent avec cette substance active. 
                  </p>
                  <Link href={`/section-d/medications?q=${encodeURIComponent(med.DCI || med.dci)}`}>

                    <Button variant="outline" className="w-full mt-4 bg-white border-blue-200 text-blue-700 hover:bg-blue-100">
                      Voir tous les médicaments avec cette DCI
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <div className="bg-slate-50 rounded-xl p-6 border space-y-4">
                <h3 className="font-semibold text-slate-900">Besoin d'aide ?</h3>
                <p className="text-sm text-slate-600">
                  Si vous avez des doutes sur votre ordonnance ou le remboursement, contactez votre centre CNAM ou parlez-en à votre médecin.
                </p>
                <Link href="/section-e">
                   <Button variant="link" className="px-0 h-auto text-primary">
                     Trouver un centre CNAM →
                   </Button>
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </main>
    </>
  );
}

