"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from '@/contexts/AuthContext';
import Container from '@/components/layout/Container';
import apiClient from "@/lib/api/client";
import { API_ROUTES } from "@/lib/utils/constants";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from '@/components/ui/textarea'
import { CheckCircle2, FileText, Info, ArrowRight, Upload, AlertCircle, ArrowLeft, Loader2, X, Download } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import Link from "next/link"

// Types based on the new Rich Config
interface DocumentRequirement {
  code: string
  name: string
  description: string
  source: string
  template_url?: string | null
}

interface ProcedureConfig {
  label: string
  description: string
  coverage_rate: number
  max_amount: number
  required_docs: DocumentRequirement[]
}

interface ConfigResponse {
  [category: string]: {
    [procedure_type: string]: ProcedureConfig
  }
}

export default function NewProcedurePage() {
  const router = useRouter()
  const { user } = useAuth()
  
  const [config, setConfig] = useState<ConfigResponse | null>(null)
  const [loading, setLoading] = useState(true)
  
  // Form State
  const [selectedCategory, setSelectedCategory] = useState<string>("")
  const [selectedProcedure, setSelectedProcedure] = useState<string>("")
  const [estimatedCost, setEstimatedCost] = useState<string>("")
  const [description, setDescription] = useState<string>("")
  
  // Files State
  const [files, setFiles] = useState<Record<string, File>>({})
  
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Fetch Config
  useEffect(() => {
    const fetchConfig = async () => {
        try {
            const { data } = await apiClient.get(API_ROUTES.SUBMISSIONS.CONFIG)
            if(data.data) {
                setConfig(data.data)
             } else {
                console.error("Invalid config format", data)
             }
        } catch (err) {
            console.error("Failed to load config", err)
        } finally {
            setLoading(false)
        }
    }
    fetchConfig()
  }, [])

  const handleCategoryChange = (val: string) => {
    setSelectedCategory(val)
    setSelectedProcedure("")
    setFiles({})
  }

  const handleFileChange = (docCode: string, file: File | undefined) => {
    setFiles(prev => {
        const newFiles = { ...prev }
        if (file) {
            newFiles[docCode] = file
        } else {
            delete newFiles[docCode]
        }
        return newFiles
    })
  }

  const getProcedureDetails = () => {
    if (!config || !selectedCategory || !selectedProcedure) return null
    return config[selectedCategory][selectedProcedure]
  }

  const procedure = getProcedureDetails()

  const handleSubmit = async () => {
      if (!procedure) return

      // Validation
      const missingDocs = procedure.required_docs.filter(doc => !files[doc.code])
      if (missingDocs.length > 0) {
          alert(`Documents manquants: ${missingDocs.map(d => d.name).join(", ")}`)
          return
      }

      setIsSubmitting(true)
      try {
           // 1. Create Submission
           const { data: subData } = await apiClient.post(API_ROUTES.SUBMISSIONS.CREATE, {
                  category: selectedCategory,
                  procedure_type: selectedProcedure,
                  estimated_cost: 0, 
                  description: "Standard Submission"
           })
          
           const subId = subData.data.submission_id

           // 2. Upload Files
           await Promise.all(Object.entries(files).map(async ([code, file]) => {
               const docReq = procedure.required_docs.find(d => d.code === code)
               
               await apiClient.post(API_ROUTES.SUBMISSIONS.UPLOAD(subId), {
                      document_name: docReq ? docReq.name : code,
                      file_name: file.name
               })
           }))

           // Success
           router.push('/dashboard')

      } catch(e: any) {
          console.error(e)
          const errorMsg = e.response?.data?.message || e.response?.data?.error || e.message || "Erreur inconnue"
          alert(`Erreur détaillée: ${errorMsg}`)
      } finally {
          setIsSubmitting(false)
      }
  }

  if (loading) {
      return (
        <Container className="py-10 flex items-center justify-center min-h-[400px]">
             <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </Container>
      )
  }

  return (
    <Container className="py-10 max-w-5xl space-y-8 animate-in fade-in duration-500">
      <div className="space-y-4">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-primary font-medium hover:underline">
          <ArrowLeft className="h-4 w-4" />
          Retour au tableau de bord
        </Link>
        
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Nouvelle Demande</h1>
          <p className="text-slate-500 mt-2">Soumettez une demande de prise en charge ou de remboursement</p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
         {/* Left Column: Form Details */}
         <div className="space-y-6">
             <Card className="border-slate-200 shadow-sm">
                <CardHeader>
                    <CardTitle>Détails de la demande</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label>Catégorie</Label>
                        <Select value={selectedCategory} onValueChange={handleCategoryChange}>
                            <SelectTrigger>
                                <SelectValue placeholder="Choisir une catégorie..." />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="reimbursement">Remboursement de frais</SelectItem>
                                <SelectItem value="prior_approval">Accord Préalable (AP)</SelectItem>
                                <SelectItem value="benefits">Indemnités (Maladie/Maternité)</SelectItem>
                                <SelectItem value="apci">APCI (Maladie Chronique)</SelectItem>
                                <SelectItem value="atmp">Accident de Travail</SelectItem>
                                <SelectItem value="care_pathway">Filière de Soins</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {selectedCategory && config && config[selectedCategory] && (
                        <div className="space-y-2">
                            <Label>Type de procédure</Label>
                            <Select value={selectedProcedure} onValueChange={setSelectedProcedure}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Choisir le type de procédure..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.entries(config[selectedCategory]).map(([key, proc]) => (
                                        <SelectItem key={key} value={key}>
                                            {proc.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    {procedure && (
                      <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                           <h4 className="flex items-center gap-2 text-blue-900 font-semibold mb-1">
                             <Info className="h-4 w-4" /> Info
                           </h4>
                           <p className="text-sm text-blue-800">
                             {procedure.description}
                           </p>
                           {procedure.max_amount > 0 && (
                               <Badge className="mt-2 bg-blue-200 text-blue-900 hover:bg-blue-300">
                                  Plafond: {procedure.max_amount} TND
                               </Badge>
                           )}
                        </div>
                    )}
                </CardContent>
             </Card>
         </div>

         {/* Right Column: Documents Checklist */}
         <div className="space-y-6">
            {procedure ? (
                <Card className="border-slate-200 shadow-lg bg-slate-50">
                    <CardHeader className="bg-white border-b border-slate-100">
                        <CardTitle className="text-lg flex items-center gap-2">
                           <FileText className="h-5 w-5 text-primary" />
                           Documents Requis
                        </CardTitle>
                        <CardDescription>
                           Veuillez joindre les documents numérisés ci-dessous.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-6 space-y-6">
                         
                         <div className="space-y-4">
                            {procedure.required_docs.map((doc, idx) => {
                                const file = files[doc.code]
                                return (
                                    <div key={idx} className={`p-4 rounded-lg border transition-all ${file ? "bg-green-50 border-green-200" : "bg-white border-slate-200"}`}>
                                        <div className="flex justify-between items-start mb-3">
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                   <span className="font-bold text-base text-slate-800">{doc.name}</span>
                                                   <Badge variant="outline" className="text-[10px] h-5 bg-slate-100 text-slate-600 border-slate-200">{doc.source}</Badge>
                                                </div>
                                                <p className="text-sm text-slate-500 leading-relaxed">{doc.description}</p>
                                                
                                                {/* Explicit Template Link */}
                                                {doc.template_url && (
                                                    <div className="mt-2">
                                                        <a 
                                                            href={doc.template_url} 
                                                            target="_blank" 
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline bg-primary/5 px-2 py-1 rounded-md"
                                                        >
                                                            <Download className="h-3 w-3" />
                                                            Télécharger le modèle (PDF)
                                                        </a>
                                                    </div>
                                                )}
                                            </div>
                                            {file && <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />}
                                        </div>
                                        
                                        <div className="flex items-center gap-2 mt-3">
                                            {!file ? (
                                                <div className="relative w-full">
                                                    <Input 
                                                        type="file" 
                                                        className="cursor-pointer text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                                                        onChange={(e) => handleFileChange(doc.code, e.target.files?.[0])}
                                                    />
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-between w-full bg-white p-2 rounded border border-green-100 shadow-sm">
                                                    <div className="flex items-center gap-2 overflow-hidden">
                                                        <FileText className="h-4 w-4 text-green-600" />
                                                        <span className="text-sm truncate font-medium text-slate-700">{file.name}</span>
                                                    </div>
                                                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => handleFileChange(doc.code, undefined)}>
                                                        <X className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                         </div>

                         <div className="pt-4 border-t border-slate-200">
                             <Button className="w-full shadow-lg shadow-primary/20" size="lg" onClick={handleSubmit} disabled={isSubmitting}>
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Traitement...
                                    </>
                                ) : (
                                    <>
                                        Confirmer la demande <ArrowRight className="ml-2 h-4 w-4" />
                                    </>
                                )}
                             </Button>
                         </div>
                    </CardContent>
                </Card>
            ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl p-12 bg-slate-50/50">
                    <FileText className="h-12 w-12 mb-4 opacity-20" />
                    <p className="font-medium">Sélectionnez une procédure</p>
                    <p className="text-sm">La liste des documents requis s'affichera ici.</p>
                </div>
            )}
         </div>
      </div>
    </Container>
  )
}
