import React, { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, X, FolderOpen, Loader2 } from 'lucide-react'
import { mediaApi } from '../../../lib/api/media'
import MediaGalleryModal from './MediaGalleryModal'

export default function ImageUploader({
  value,
  onChange,
  label = 'Imagem de Capa',
  allowLibrary = true,
  imageStyle,
}) {
  const [loading, setLoading] = useState(false)
  const [galleryOpen, setGalleryOpen] = useState(false)

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0]
    if (!file) return

    setLoading(true)
    try {
      const data = await mediaApi.upload(file)
      onChange(data.url)
    } catch (err) {
      alert('Erro no upload: ' + err.message)
    } finally {
      setLoading(false)
    }
  }, [onChange])

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: false,
    noClick: false,
  })

  return (
    <div className="space-y-3">
      {label && <label className="block text-sm font-medium text-slate-700">{label}</label>}

      {value ? (
        <div className="space-y-2.5">
          <div {...getRootProps({ onClick: (e) => e.stopPropagation() })} className="relative group rounded-2xl overflow-hidden border border-slate-200 aspect-video bg-slate-50">
            <input {...getInputProps()} />
            <img src={value} alt="Preview" className="w-full h-full object-cover" style={imageStyle} />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              {allowLibrary && (
                <button
                  type="button"
                  onClick={() => setGalleryOpen(true)}
                  className="px-3 py-2 bg-white text-slate-900 rounded-xl hover:bg-slate-100 transition-colors shadow-md text-xs font-bold flex items-center gap-1.5"
                >
                  <FolderOpen size={15} />
                  Galeria
                </button>
              )}
              <button
                type="button"
                onClick={open}
                className="px-3 py-2 bg-white text-slate-900 rounded-xl hover:bg-slate-100 transition-colors shadow-md text-xs font-bold flex items-center gap-1.5"
              >
                <Upload size={15} />
                Upload
              </button>
              <button
                type="button"
                aria-label="Remover imagem"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  onChange('')
                }}
                className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-md border border-red-600 flex items-center justify-center"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {allowLibrary && (
              <button
                type="button"
                onClick={() => setGalleryOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors"
              >
                <FolderOpen size={14} />
                Escolher da galeria
              </button>
            )}
            <button
              type="button"
              onClick={open}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
              {loading ? 'Enviando...' : 'Fazer upload'}
            </button>
            <button
              type="button"
              onClick={() => onChange('')}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-red-600 hover:bg-red-50 rounded-xl text-xs font-bold transition-colors ml-auto"
            >
              <X size={14} />
              Remover
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          <div
            {...getRootProps()}
            className={`
              border-2 border-dashed rounded-2xl p-8 transition-all cursor-pointer flex flex-col items-center justify-center gap-3
              ${isDragActive ? 'border-patriotic-green bg-patriotic-green/5' : 'border-slate-200 hover:border-slate-300 bg-slate-50'}
              ${loading ? 'opacity-50 pointer-events-none' : ''}
            `}
          >
            <input {...getInputProps()} />
            <div className="p-3 bg-white rounded-xl shadow-sm text-slate-400">
              {loading ? <Loader2 size={24} className="animate-spin" /> : <Upload size={24} />}
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-slate-700">
                {loading ? 'Enviando...' : 'Arraste uma imagem ou clique para fazer upload'}
              </p>
              <p className="text-xs text-slate-500">PNG, JPG até 5MB</p>
            </div>
          </div>

          {allowLibrary && (
            <button
              type="button"
              onClick={() => setGalleryOpen(true)}
              className="w-full py-2.5 px-4 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <FolderOpen size={15} />
              Escolher arquivo ou imagem da galeria de mídia
            </button>
          )}
        </div>
      )}

      {allowLibrary && (
        <MediaGalleryModal
          isOpen={galleryOpen}
          onClose={() => setGalleryOpen(false)}
          selectedUrl={value}
          onSelect={(item) => onChange(item.url)}
        />
      )}
    </div>
  )
}
