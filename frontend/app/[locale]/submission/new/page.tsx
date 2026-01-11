"use client"

import { useState, useEffect } from "react"
import { useTranslations } from "next-intl"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, FileText, Info, ArrowRight, Upload, AlertCircle } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import Link from "next/link"

import { useRouter } from "next/navigation"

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

export default function NewSubmissionPage() {
  const t = useTranslations("Submission") 
  const router = useRouter()
  
  const [config, setConfig] = useState<ConfigResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<string>("")
  const [selectedProcedure, setSelectedProcedure] = useState<string>("")
  const [estimatedCost, setEstimatedCost] = useState<number>(0)
  const [description, setDescription] = useState<string>("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    fetch("http://127.0.0.1:5000/api/v1/submissions/config")
      .then(res => res.json())
      .then(data => {
        if(data.data) {
           setConfig(data.data)
        } else {
           console.error("Invalid config format", data)
        }
        setLoading(false)
      })
      .catch(err => {
        console.error("Failed to load config", err)
        setLoading(false)
      })
  }, [])

  const handleCategoryChange = (val: string) => {
    setSelectedCategory(val)
    setSelectedProcedure("")
  }



  const handleCreateSubmission = async () => {
      setIsSubmitting(true)
      try {
          // Token should include in headers if auth needed. Assuming global fetch interceptor or local storage
           const token = localStorage.getItem('token') // Example auth

          const res = await fetch("http://127.0.0.1:5000/api/v1/submissions/", {
              method: "POST",
              headers: {
                  "Content-Type": "application/json",
                  "Authorization": `Bearer ${token}` 
              },
              body: JSON.stringify({
                  category: selectedCategory,
                  procedure_type: selectedProcedure,
                  estimated_cost: estimatedCost,
                  description: description
              })
          })
          
          if(res.ok) {
              const data = await res.json()
              const subId = data.data.submission_id
              router.push(`/submission/${subId}/upload`)
          } else {
              alert("Error creating submission")
          }
      } catch(e) {
          console.error(e)
          alert("Network error")
      } finally {
          setIsSubmitting(false)
      }
  }
  const getProcedureDetails = () => {
    if (!config || !selectedCategory || !selectedProcedure) return null
    return config[selectedCategory][selectedProcedure]
  }

  const procedure = getProcedureDetails()

  if (loading) return <div className="p-8 text-center">Loading procedures...</div>

  return (
    <div className="container mx-auto py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Nouvelle Demande Administrative</h1>
        <p className="text-muted-foreground">
          Remplissez le formulaire ci-dessous pour créer votre dossier.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
         {/* Left Column: Form */}
         <div className="space-y-6">
             <Card>
                <CardHeader>
                    <CardTitle>Détails de la demande</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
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
                      <>
                        <div className="space-y-2">
                            <Label>Coût total estimé (TND)</Label>
                            <Input 
                                type="number" 
                                placeholder="0.000"
                                value={estimatedCost}
                                onChange={(e) => setEstimatedCost(parseFloat(e.target.value) || 0)}
                            />
                            <p className="text-xs text-muted-foreground">
                                Montant total affiché sur la facture ou le devis.
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Label>Description / Commentaires</Label>
                            <Input
                                placeholder="Détails supplémentaires (optionnel)..." 
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </div>
                      </>
                    )}
                </CardContent>
             </Card>
             
             {procedure && (
                 <Button className="w-full" size="lg" onClick={handleCreateSubmission} disabled={isSubmitting}>
                    {isSubmitting ? "Création en cours..." : "Créer le dossier"} <ArrowRight className="ml-2 h-4 w-4" />
                 </Button>
             )}
         </div>

         {/* Right Column: Info & Checklist */}
         <div className="space-y-6">
            {procedure ? (
                <Card className="bg-slate-50 border-slate-200">
                    <CardHeader>
                        <CardTitle className="text-lg text-primary">{procedure.label}</CardTitle>
                        <CardDescription>{procedure.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                         {procedure.max_amount > 0 && (
                            <div className="flex items-center gap-2 p-3 bg-blue-100/50 text-blue-700 rounded-lg text-sm font-medium">
                                <Info className="h-4 w-4" />
                                Plafond: {procedure.max_amount} TND
                            </div>
                         )}

                         <div>
                             <h4 className="font-semibold mb-3 flex items-center gap-2">
                                <FileText className="h-4 w-4" /> Documents Requis
                             </h4>
                             <div className="space-y-3">
                                {procedure.required_docs.map((doc, idx) => (
                                    <div key={idx} className="bg-white p-3 rounded-md border text-sm">
                                        <div className="font-medium text-slate-900">{doc.name}</div>
                                        <div className="text-slate-500 text-xs mt-1">{doc.description}</div>
                                        {doc.template_url && (
                                            <div className="mt-2">
                                                <a href={doc.template_url} className="text-blue-600 hover:underline text-xs" target="_blank" rel="noreferrer">
                                                    Télécharger modèle
                                                </a>
                                            </div>
                                        )}
                                    </div>
                                ))}
                             </div>
                         </div>
                         
                         <Alert>
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>Note Importante</AlertTitle>
                            <AlertDescription className="text-xs">
                                Préparez les scans de ces documents pour l'étape suivante.
                            </AlertDescription>
                         </Alert>
                    </CardContent>
                </Card>
            ) : (
                <div className="h-full flex items-center justify-center text-slate-400 border-2 border-dashed rounded-lg p-8">
                    Sélectionnez une procédure pour voir les détails.
                </div>
            )}
         </div>
      </div>
    </div>
  )
}
