import React, { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileText, Loader2 } from 'lucide-react'

interface Props {
  onFile: (file: File) => void
  loading: boolean
  loadingStep?: string
}

export default function UploadZone({ onFile, loading, loadingStep }: Props) {
  const onDrop = useCallback((files: File[]) => {
    if (files[0]) onFile(files[0])
  }, [onFile])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
    },
    multiple: false,
    disabled: loading,
  })

  return (
    <div
      {...getRootProps()}
      className={`
        border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all
        ${isDragActive ? 'border-brand-500 bg-brand-50' : 'border-gray-300 hover:border-brand-500 hover:bg-gray-100'}
        ${loading ? 'opacity-60 cursor-not-allowed' : ''}
      `}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center gap-4">
        {loading ? (
          <>
            <Loader2 className="w-12 h-12 text-brand-500 animate-spin" />
            <p className="text-lg font-medium text-gray-700">{loadingStep || 'Обрабатываю...'}</p>
            <p className="text-sm text-gray-500">Обычно занимает 30–60 секунд</p>
          </>
        ) : (
          <>
            {isDragActive
              ? <FileText className="w-12 h-12 text-brand-500" />
              : <Upload className="w-12 h-12 text-gray-400" />
            }
            <div>
              <p className="text-lg font-medium text-gray-700">
                {isDragActive ? 'Отпустите файл' : 'Загрузите корпоративный документ'}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Перетащите или нажмите · PDF, DOCX, TXT · до 20 МБ
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
