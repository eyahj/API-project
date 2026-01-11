'use client';

import { useState } from 'react';
import { 
  FileText, 
  Upload, 
  Search, 
  Filter, 
  MoreVertical, 
  Download, 
  Trash2,
  Eye,
  File,
  Calendar
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import type { UserDocument } from '@/types/user.types';

// Mock data
const MOCK_DOCUMENTS: UserDocument[] = [
  {
    id: '1',
    name: 'Ordonnance Dr. Ben Ali',
    type: 'pdf',
    category: 'prescription',
    file_url: '#',
    upload_date: '2025-12-28',
    size: 1024 * 1024 * 1.5 // 1.5MB
  },
  {
    id: '2',
    name: 'Facture Clinique Pasteur',
    type: 'pdf',
    category: 'invoice',
    file_url: '#',
    upload_date: '2025-12-20',
    size: 1024 * 1024 * 0.8 // 0.8MB
  },
  {
    id: '3',
    name: 'Radio Pulmonaire',
    type: 'jpg',
    category: 'medical_record',
    file_url: '#',
    upload_date: '2025-11-15',
    size: 1024 * 1024 * 3.2 // 3.2MB
  },
  {
    id: '4',
    name: 'CIN Recto/Verso',
    type: 'pdf',
    category: 'identity',
    file_url: '#',
    upload_date: '2025-01-10',
    size: 1024 * 1024 * 2.1 // 2.1MB
  }
];

export default function DocumentsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [documents, setDocuments] = useState<UserDocument[]>(MOCK_DOCUMENTS);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'medical_record': return 'bg-blue-100 text-blue-700';
      case 'prescription': return 'bg-green-100 text-green-700';
      case 'invoice': return 'bg-orange-100 text-orange-700';
      case 'identity': return 'bg-purple-100 text-purple-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'medical_record': return 'Dossier Médical';
      case 'prescription': return 'Ordonnance';
      case 'invoice': return 'Facture';
      case 'identity': return 'Identité';
      default: return 'Autre';
    }
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory ? doc.category === selectedCategory : true;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900">
            Mes Documents
          </h1>
          <p className="text-slate-500 mt-1">
            Gérez vos documents médicaux et administratifs
          </p>
        </div>
        <Button className="shadow-lg shadow-primary/20 gap-2">
          <Upload className="h-4 w-4" />
          Ajouter un document
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card className="md:col-span-3 border-none shadow-lg">
          <CardHeader className="border-b border-slate-100">
            <div className="flex flex-col md:flex-row gap-4 justify-between">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  placeholder="Rechercher un document..." 
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="gap-2">
                      <Filter className="h-4 w-4" />
                      Filtrer par
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setSelectedCategory(null)}>
                      Tous les types
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSelectedCategory('medical_record')}>
                      Dossiers Médicaux
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSelectedCategory('prescription')}>
                      Ordonnances
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSelectedCategory('invoice')}>
                      Factures
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSelectedCategory('identity')}>
                      Documents d'identité
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {filteredDocuments.length > 0 ? (
                filteredDocuments.map((doc) => (
                  <div key={doc.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900 group-hover:text-primary transition-colors">
                          {doc.name}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-slate-500 flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(doc.upload_date).toLocaleDateString('fr-FR')}
                          </span>
                          <span className="text-xs text-slate-300">•</span>
                          <span className="text-xs text-slate-500">
                            {formatSize(doc.size)}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <Badge className={`${getCategoryColor(doc.category)} border-none`}>
                        {getCategoryLabel(doc.category)}
                      </Badge>
                      
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-600">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-primary">
                          <Download className="h-4 w-4" />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-600">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem className="text-red-600 focus:text-red-600">
                              <Trash2 className="h-4 w-4 mr-2" />
                              Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-12 text-center text-slate-500">
                  <File className="h-12 w-12 mx-auto text-slate-300 mb-4" />
                  <p className="text-lg font-medium text-slate-900">Aucun document trouvé</p>
                  <p className="text-sm">Essayez de modifier vos filtres de recherche</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Storage Stats */}
        <div className="space-y-6">
          <Card className="border-none shadow-lg bg-slate-900 text-white">
            <CardHeader pb-2>
              <CardTitle className="text-lg">Stockage</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Utilisé</span>
                    <span className="font-bold">7.6 MB / 100 MB</span>
                  </div>
                  <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-primary w-[7.6%] rounded-full" />
                  </div>
                </div>
                <div className="pt-4 border-t border-slate-800 space-y-3">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Documents</span>
                    <span>14 fichiers</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Images</span>
                    <span>8 fichiers</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">PDFs</span>
                    <span>6 fichiers</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-orange-50">
            <CardContent className="p-4">
              <div className="flex gap-4">
                <div className="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center shrink-0">
                  <FileText className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <h4 className="font-bold text-orange-900 text-sm">Conseil</h4>
                  <p className="text-xs text-orange-800 mt-1">
                    Gardez vos factures et ordonnances pendant au moins 2 ans pour faciliter vos remboursements.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
