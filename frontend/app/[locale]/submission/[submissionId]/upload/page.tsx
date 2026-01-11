"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { CheckCircle2, Clock, Upload, FileText, ArrowLeft } from "lucide-react"

interface DocumentRequirement {
  code: string
  name: string
  description: string
}

interface Submission {
  id: string
  status: string
  category: string
  procedure_type: string
  created_at: string
}

interface ProcedureConfig {
  required_docs: DocumentRequirement[]
}

export default function DocumentUploadPage() {
  const params = useParams()
  const router = useRouter()
  const submissionId = params.submissionId as string
  
  const [submission, setSubmission] = useState<Submission | null>(null)
  const [requirements, setRequirements] = useState<DocumentRequirement[]>([])
  const [uploadedDocs, setUploadedDocs] = useState<Set<string>>(new Set())
  const [uploading, setUploading] = useState<string | null>(null) // doc code currently uploading
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const token = localStorage.getItem('token')
        // 1. Get Submission
        const subRes = await fetch(`http://127.0.0.1:5000/api/v1/submissions/${submissionId}`, {
           headers: { "Authorization": `Bearer ${token}` }
        })
        const subData = await subRes.json()
        if (subData.data) {
           setSubmission(subData.data)
           
           // 2. Get Config to know requirements
           const configRes = await fetch("http://127.0.0.1:5000/api/v1/submissions/config")
           const configData = await configRes.json()
           const allConfig = configData.data
           
           if (allConfig && subData.data.category && subData.data.procedure_type) {
              const proc = allConfig[subData.data.category][subData.data.procedure_type]
              setRequirements(proc.required_docs || [])
           }
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    
    if(submissionId) fetchDetails()
  }, [submissionId])

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>, docCode: string, docName: string) => {
    const file = event.target.files?.[0]
    if (!file) return
    
    setUploading(docCode)
    
    // Simulate upload delay
    setTimeout(async () => {
        try {
            const token = localStorage.getItem('token')
            // Using the new upload endpoint
            const res = await fetch(`http://127.0.0.1:5000/api/v1/submissions/${submissionId}/documents`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}` 
                },
                body: JSON.stringify({
                    document_name: docName,
                    file_name: file.name
                })
            })
            
            if(res.ok) {
                setUploadedDocs(prev => new Set(prev).add(docCode))
            }
        } catch(e) {
            console.error(e)
        } finally {
            setUploading(null)
        }
    }, 1500)
  }

  const handleFinalize = () => {
      // Logic to finalize submission? 
      // Currently backend simulation auto-processes, but visually we can redirect to dashboard
      router.push("/dashboard")
  }

  if (loading) return <div className="p-8 text-center">Chargement du dossier...</div>
  if (!submission) return <div className="p-8 text-center text-red-500">Dossier introuvable</div>

  const progress = Math.round((uploadedDocs.size / requirements.length) * 100)
  const isComplete = uploadedDocs.size === requirements.length

  return (
    <div className="container mx-auto py-8 max-w-3xl">
      <Button variant="ghost" onClick={() => router.back()} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" /> Retour
      </Button>

      <Card className="mb-8">
        <CardHeader>
          <div className="flex justify-between items-start">
             <div>
                <CardTitle>Dépôt des pièces justificatives</CardTitle>
                <CardDescription>Dossier N° {submissionId.slice(0,8)}</CardDescription>
             </div>
             <Badge variant="secondary">{submission.category} / {submission.procedure_type}</Badge>
          </div>
        </CardHeader>
        <CardContent>
           <div className="mb-6 space-y-2">
             <div className="flex justify-between text-sm mb-1">
               <span>Progression</span>
               <span>{progress}%</span>
             </div>
             <Progress value={progress} className="h-2" />
           </div>

           <div className="space-y-4">
             {requirements.map((req, idx) => {
                const isUploaded = uploadedDocs.has(req.code)
                const isUploading = uploading === req.code
                
                return (
                   <div key={idx} className={`flex items-center justify-between p-4 border rounded-lg ${isUploaded ? "bg-green-50 border-green-200" : "bg-card"}`}>
                      <div className="flex items-center gap-3">
                         <div className={`p-2 rounded-full ${isUploaded ? "bg-green-100 text-green-600" : "bg-muted text-muted-foreground"}`}>
                            {isUploaded ? <CheckCircle2 className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
                         </div>
                         <div>
                            <h4 className={`font-medium ${isUploaded ? "text-green-900" : ""}`}>{req.name}</h4>
                            <p className="text-sm text-muted-foreground">{req.description}</p>
                         </div>
                      </div>
                      
                      <div>
                         {isUploaded ? (
                             <Badge className="bg-green-600">Reçu</Badge>
                         ) : (
                             <div className="relative">
                                <Input 
                                  type="file" 
                                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" 
                                  onChange={(e) => handleFileUpload(e, req.code, req.name)}
                                  disabled={isUploading}
                                />
                                <Button variant="outline" disabled={isUploading}>
                                   {isUploading ? <Clock className="animate-spin h-4 w-4" /> : <Upload className="mr-2 h-4 w-4" />}
                                   {isUploading ? "Envoi..." : "Téléverser"}
                                </Button>
                             </div>
                         )}
                      </div>
                   </div>
                )
             })}
           </div>
        </CardContent>
        <CardFooter className="flex justify-end pt-6 border-t">
           <Button size="lg" disabled={!isComplete} onClick={handleFinalize}>
              Confirmer et Soumettre le dossier
           </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
