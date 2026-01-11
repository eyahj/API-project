'use client';

import { CheckCircle2, Circle, FileText, Upload } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { UploadedFile } from './FileUpload';

export interface DocumentMapping {
  documentName: string;
  fileId?: string;
}

interface DocumentChecklistProps {
  requiredDocuments: string[];
  uploadedFiles: UploadedFile[];
  documentMappings: DocumentMapping[];
  onMapDocument: (documentName: string, fileId: string) => void;
  className?: string;
}

export function DocumentChecklist({
  requiredDocuments,
  uploadedFiles,
  documentMappings,
  onMapDocument,
  className
}: DocumentChecklistProps) {
  const validFiles = uploadedFiles.filter(f => !f.error);

  const isDocumentMapped = (documentName: string): boolean => {
    return documentMappings.some(m => m.documentName === documentName && m.fileId);
  };

  const getMappedFile = (documentName: string): UploadedFile | undefined => {
    const mapping = documentMappings.find(m => m.documentName === documentName);
    if (!mapping?.fileId) return undefined;
    return validFiles.find(f => f.id === mapping.fileId);
  };

  const getUnmappedFiles = (): UploadedFile[] => {
    const mappedFileIds = documentMappings.map(m => m.fileId).filter(Boolean);
    return validFiles.filter(f => !mappedFileIds.includes(f.id));
  };

  const completedCount = documentMappings.filter(m => m.fileId).length;
  const totalCount = requiredDocuments.length;
  const progressPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className={cn("space-y-4", className)}>
      {/* Header with Progress */}
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2">
          <FileText className="h-4 w-4 text-primary" />
          Documents requis
        </h4>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-500">
            {completedCount}/{totalCount} complétés
          </span>
          <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Document List */}
      <div className="space-y-3">
        {requiredDocuments.map((docName, index) => {
          const isMapped = isDocumentMapped(docName);
          const mappedFile = getMappedFile(docName);

          return (
            <div
              key={index}
              className={cn(
                "p-4 rounded-lg border transition-all",
                isMapped 
                  ? "border-green-200 bg-green-50/50" 
                  : "border-slate-200 bg-white"
              )}
            >
              <div className="flex items-start gap-3">
                {/* Checkbox Icon */}
                <div className="shrink-0 mt-0.5">
                  {isMapped ? (
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                  ) : (
                    <Circle className="h-5 w-5 text-slate-300" />
                  )}
                </div>

                {/* Document Info */}
                <div className="flex-1 min-w-0">
                  <p className={cn(
                    "text-sm font-medium mb-1",
                    isMapped ? "text-green-900" : "text-slate-700"
                  )}>
                    {docName}
                  </p>

                  {/* File Selection */}
                  {!isMapped && validFiles.length > 0 && (
                    <div className="mt-2">
                      <select
                        className="text-xs w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/20"
                        onChange={(e) => {
                          if (e.target.value) {
                            onMapDocument(docName, e.target.value);
                          }
                        }}
                        defaultValue=""
                      >
                        <option value="" disabled>
                          Sélectionner un fichier...
                        </option>
                        {getUnmappedFiles().map((file) => (
                          <option key={file.id} value={file.id}>
                            {file.file.name} ({(file.file.size / 1024).toFixed(0)} KB)
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Mapped File Display */}
                  {mappedFile && (
                    <div className="mt-2 flex items-center gap-2 text-xs text-green-700">
                      <FileText className="h-3.5 w-3.5" />
                      <span className="font-medium truncate">{mappedFile.file.name}</span>
                      <button
                        type="button"
                        onClick={() => onMapDocument(docName, '')}
                        className="ml-auto text-green-600 hover:text-green-700 underline"
                      >
                        Changer
                      </button>
                    </div>
                  )}

                  {/* No Files Available */}
                  {!isMapped && validFiles.length === 0 && (
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Téléchargez un fichier pour ce document</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary Message */}
      {totalCount > 0 && (
        <div className={cn(
          "p-3 rounded-lg text-xs",
          completedCount === totalCount
            ? "bg-green-50 text-green-700 border border-green-200"
            : "bg-blue-50 text-blue-700 border border-blue-200"
        )}>
          {completedCount === totalCount ? (
            <p className="font-medium">✓ Tous les documents requis ont été téléchargés</p>
          ) : (
            <p>
              <span className="font-medium">Attention:</span> Il reste {totalCount - completedCount} document(s) à télécharger
            </p>
          )}
        </div>
      )}
    </div>
  );
}
