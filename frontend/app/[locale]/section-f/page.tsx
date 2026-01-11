'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter } from '@/i18n/routing';
import { 
  useDocCategories, 
  useDocuments, 
  useDocumentDetail 
} from '@/hooks/useDocuments';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import Container from '@/components/layout/Container';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  FileText, 
  ArrowLeft, 
  Download, 
  ChevronRight,
  Info,
  MapPin,
  Clock,
  Calendar,
  CheckCircle2
} from 'lucide-react';

export default function SectionFPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeCategoryId = searchParams.get('category');
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const { data: categories, isLoading: loadingCats } = useDocCategories();
  const { data: documents, isLoading: loadingDocs } = useDocuments(activeCategoryId || undefined);
  const { data: docDetail, isLoading: loadingDetail } = useDocumentDetail(selectedDocId);

  const activeCategory = categories?.find(c => c.id === activeCategoryId);

  const handleCategorySelect = (id: string) => {
    setSelectedDocId(null);
    router.push(`/section-f?category=${id}`);
  };

  const handleBackToCategories = () => {
    setSelectedDocId(null);
    router.push('/section-f');
  };

  const filteredDocs = documents?.filter(doc => 
    doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getDownloadUrl = (path: string) => {
    if (!path) return '#';
    return `http://localhost:5000${path}`;
  };

  return (
    <Container className="py-8 space-y-8 animate-in fade-in duration-500">
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-primary font-medium cursor-pointer hover:underline mb-2" onClick={handleBackToCategories}>
          {activeCategoryId && <ArrowLeft className="h-4 w-4" />}
          <span>{activeCategoryId ? 'Retour aux catégories' : 'Documents & Procédures'}</span>
        </div>
        
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
          {activeCategory ? activeCategory.name : searchTerm ? 'Résultats de recherche' : 'Veuillez sélectionner une catégorie'}
        </h1>
        <p className="text-lg text-slate-500 max-w-3xl">
          {activeCategory 
            ? activeCategory.description 
            : searchTerm 
              ? `Documents correspondant à "${searchTerm}"`
              : 'Accédez à tous les formulaires officiels du CNAM et aux guides de procédures administratives.'}
        </p>
      </div>

      <div className="relative max-w-xl">
        <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
        <Input 
          placeholder="Rechercher par nom ou code (ex: BS1)..." 
          className="pl-10 h-11 border-slate-200 shadow-sm focus:ring-primary/20"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {!activeCategoryId && !searchTerm ? (
        // --- Categories Grid ---
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {loadingCats ? (
            Array(6).fill(0).map((_, i) => (
              <Card key={i} className="h-48 animate-pulse bg-slate-50 border-none" />
            ))
          ) : (
            categories?.map((cat) => (
              <Card 
                key={cat.id} 
                className="group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-slate-200 overflow-hidden cursor-pointer"
                onClick={() => handleCategorySelect(cat.id)}
              >
                <CardHeader className="pb-2">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform">
                    {cat.icon}
                  </div>
                  <CardTitle className="text-xl group-hover:text-primary transition-colors">{cat.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm text-slate-500 line-clamp-2">
                    {cat.description}
                  </CardDescription>
                  <div className="mt-4 flex items-center text-primary text-xs font-bold uppercase tracking-wider">
                    Voir les documents <ChevronRight className="h-3 w-3 ml-1" />
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      ) : (
        // --- Documents List & Detail Layout (Filtered by Category or Global Search) ---
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* List Section */}
          <div className="lg:col-span-1 space-y-4">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest px-1">
              Liste des formulaires
            </h3>
            {loadingDocs ? (
              <div className="space-y-3">
                {Array(4).fill(0).map((_, i) => <div key={i} className="h-20 bg-slate-100 rounded-lg animate-pulse" />)}
              </div>
            ) : filteredDocs?.length === 0 ? (
              <div className="py-12 text-center bg-slate-50 rounded-xl border border-dashed">
                <p className="text-slate-400">Aucun document trouvé</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredDocs?.map((doc) => (
                  <div 
                    key={doc.id}
                    onClick={() => setSelectedDocId(doc.id)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer group ${
                      selectedDocId === doc.id 
                        ? 'border-primary bg-primary/5 ring-1 ring-primary/20' 
                        : 'border-slate-200 hover:border-slate-300 bg-white shadow-sm'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl shadow-sm ${
                        selectedDocId === doc.id ? 'bg-primary text-white' : 'bg-slate-100'
                      }`}>
                        {doc.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-bold text-primary uppercase">{doc.code}</span>
                          {selectedDocId === doc.id && <div className="h-1.5 w-1.5 rounded-full bg-primary" />}
                        </div>
                        <h4 className="font-bold text-slate-900 text-sm leading-tight group-hover:text-primary transition-colors line-clamp-2">
                          {doc.name}
                        </h4>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Details Section */}
          <div className="lg:col-span-2">
            {!selectedDocId ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-white rounded-2xl border-2 border-dashed border-slate-100 min-h-[400px]">
                <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center mb-6">
                  <FileText className="h-10 w-10 text-slate-300" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Détails du document</h3>
                <p className="text-slate-500 max-w-xs">
                  Sélectionnez un document dans la liste de gauche pour voir ses modalités et le télécharger.
                </p>
              </div>
            ) : loadingDetail ? (
              <Card className="h-full border-slate-200">
                <CardContent className="flex items-center justify-center p-20">
                  <Spinner size="lg" />
                </CardContent>
              </Card>
            ) : docDetail ? (
              <Card className="border-slate-200 shadow-lg overflow-hidden animate-in slide-in-from-right-4 duration-300">
                <div className="bg-slate-900 p-8 text-white relative">
                  <div className="absolute top-0 right-0 p-8 opacity-10">
                    <FileText className="h-32 w-32" />
                  </div>
                  <div className="relative z-10 space-y-4">
                    <Badge variant="secondary" className="bg-white/10 text-white hover:bg-white/20 border-none px-3 py-1">
                      {docDetail.code}
                    </Badge>
                    <h2 className="text-3xl font-extrabold leading-tight">{docDetail.name}</h2>
                    <div className="flex flex-wrap gap-4 pt-2">
                      <div className="flex items-center gap-2 text-sm text-slate-300">
                        <Info className="h-4 w-4" />
                        <span>Procédure officielle</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-300">
                        <Calendar className="h-4 w-4" />
                        <span>Mis à jour 2024</span>
                      </div>
                    </div>
                  </div>
                </div>

                <CardContent className="p-8 space-y-8">
                  {/* Action Section */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div>
                      <h4 className="font-bold text-slate-900">Formulaire Téléchargeable</h4>
                      <p className="text-xs text-slate-500">Format PDF officiel prêt à l'impression</p>
                    </div>
                    {docDetail.download?.pdf && (
                      <Button asChild size="lg" className="w-full sm:w-auto shadow-lg shadow-primary/20 gap-2">
                        <a href={getDownloadUrl(docDetail.download.pdf)} target="_blank" rel="noopener noreferrer">
                          <Download className="h-4 w-4" />
                          Télécharger le PDF
                        </a>
                      </Button>
                    )}
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    {/* Left Column */}
                    <div className="space-y-6">
                      <section>
                        <h4 className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3 uppercase tracking-wider">
                          <Info className="h-4 w-4 text-primary" /> Quand l'utiliser ?
                        </h4>
                        <p className="text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-lg border border-slate-100">
                          {docDetail.when_to_use}
                        </p>
                      </section>

                      <section>
                        <h4 className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3 uppercase tracking-wider">
                          <FileText className="h-4 w-4 text-primary" /> Pièces jointes requises
                        </h4>
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                          <ul className="divide-y divide-slate-100">
                            {docDetail.required_documents.map((req, i) => (
                              <li key={i} className="flex items-start gap-3 p-4 hover:bg-slate-50 transition-colors">
                                <div className="mt-0.5 min-w-5">
                                   <div className="h-5 w-5 rounded-full bg-green-100 flex items-center justify-center">
                                      <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                                   </div>
                                </div>
                                <span className="text-slate-700 text-sm font-medium">{req}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </section>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-6">
                      <section>
                        <h4 className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3 uppercase tracking-wider">
                          <MapPin className="h-4 w-4 text-primary" /> Où le déposer ?
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {docDetail.where_to_submit.map((loc, i) => (
                            <Badge key={i} variant="outline" className="bg-white">{loc}</Badge>
                          ))}
                        </div>
                      </section>

                      <div className="grid grid-cols-2 gap-4">
                        <section className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                          <h4 className="flex items-center gap-2 text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">
                            <Clock className="h-3 w-3 text-primary" /> Délai de dépôt
                          </h4>
                          <p className="text-sm font-bold text-slate-900">{docDetail.deadline}</p>
                        </section>
                        <section className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                          <h4 className="flex items-center gap-2 text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">
                            <Clock className="h-3 w-3 text-primary" /> Délai de traitement
                          </h4>
                          <p className="text-sm font-bold text-slate-900">{docDetail.processing_time}</p>
                        </section>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : null}
          </div>
        </div>
      )}
    </Container>
  );
}
