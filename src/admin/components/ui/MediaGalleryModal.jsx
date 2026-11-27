import React, { useEffect, useMemo, useState } from 'react'
import { X, Search, Check, Loader2, FolderOpen, FileText, Upload, AlertCircle } from 'lucide-react'
import { mediaApi } from '../../../lib/api/media'

const IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif|svg|avif|bmp)$/i

function isImageItem(item) {
  if (item?.mime_type?.startsWith('image/')) return true
  return Boolean(item?.original_name && IMAGE_EXT_RE.test(item.original_name))
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function MediaGalleryModal({ isOpen, onClose, onSelect, selectedUrl = '' }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const loadMedia = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await mediaApi.getAll()
      setItems(data || [])
    } catch (err) {
      setError(err?.message || 'Não foi possível carregar a galeria de mídia.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!isOpen) return
    loadMedia()
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase()
    return items.filter((item) => {
      const matchesType =
        filter === 'all' ||
        (filter === 'images' && isImageItem(item)) ||
        (filter === 'files' && !isImageItem(item))
      const name = (item.original_name || item.filename || '').toLowerCase()
      return matchesType && (!query || name.includes(query))
    })
  }, [items, search, filter])

  const handleModalUpload = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploading(true)
    setError(null)
    try {
      const uploaded = await mediaApi.upload(file)
      setItems((prev) => [uploaded, ...prev])
      onSelect(uploaded)
      onClose()
    } catch (err) {
      setError('Erro no upload: ' + (err?.message || 'tente novamente.'))
    } finally {
      setUploading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-gallery-modal-title"
    >
      <div
        className="bg-white w-full max-w-4xl max-h-[85vh] rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-slate-100 rounded-xl text-slate-700">
              <FolderOpen size={20} />
            </div>
            <div>
              <h3 id="media-gallery-modal-title" className="text-lg font-bold text-slate-900">
                Galeria de Mídia
              </h3>
              <p className="text-xs text-slate-500">
                Escolha um arquivo ou imagem existente ou envie um novo arquivo.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label className={`inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold cursor-pointer hover:bg-slate-800 transition-colors ${uploading ? 'opacity-60 pointer-events-none' : ''}`}>
              {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
              {uploading ? 'Enviando…' : 'Novo upload'}
              <input type="file" accept="image/*,.pdf,.svg" className="sr-only" onChange={handleModalUpload} disabled={uploading} />
            </label>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar galeria de mídia"
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/70 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar arquivo ou imagem..."
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:border-slate-900"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl p-1">
            {[
              { id: 'all', label: 'Todos' },
              { id: 'images', label: 'Imagens' },
              { id: 'files', label: 'Arquivos' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  filter === tab.id ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center justify-between gap-3 text-xs text-red-700">
              <span className="flex items-center gap-2"><AlertCircle size={16} />{error}</span>
              <button type="button" onClick={loadMedia} className="font-bold underline">Tentar novamente</button>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
                <div key={idx} className="aspect-square rounded-2xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-16 text-center border-2 border-dashed border-slate-200 rounded-2xl">
              <FolderOpen size={36} className="mx-auto text-slate-300 mb-3" />
              <p className="text-sm font-bold text-slate-700">Nenhum item encontrado na galeria</p>
              <p className="text-xs text-slate-500 mt-1">
                {search ? 'Tente outro termo de busca ou altere o filtro.' : 'Faça o upload de uma imagem ou arquivo pelo botão acima.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {filteredItems.map((item) => {
                const isSelected = Boolean(selectedUrl && selectedUrl === item.url)
                const isImg = isImageItem(item)
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelect(item)
                      onClose()
                    }}
                    className={`group relative text-left rounded-2xl overflow-hidden border transition-all bg-slate-50 flex flex-col ${
                      isSelected
                        ? 'border-slate-900 ring-2 ring-slate-900/20'
                        : 'border-slate-200 hover:border-slate-400 hover:shadow-md'
                    }`}
                  >
                    <div className="aspect-square w-full bg-slate-100 overflow-hidden relative flex items-center justify-center">
                      {isImg ? (
                        <img
                          loading="lazy"
                          decoding="async"
                          src={item.url}
                          alt={item.original_name || 'Mídia'}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center gap-2 p-4 text-slate-500">
                          <FileText size={32} />
                          <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 bg-white rounded-md border border-slate-200">
                            {(item.original_name?.split('.').pop() || 'ARQUIVO').slice(0, 8)}
                          </span>
                        </div>
                      )}
                      {isSelected && (
                        <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center shadow">
                          <Check size={14} />
                        </span>
                      )}
                    </div>
                    <div className="p-2.5 bg-white border-t border-slate-100 w-full">
                      <p className="text-xs font-semibold text-slate-800 truncate">{item.original_name || item.filename}</p>
                      {item.size_bytes ? (
                        <p className="text-[10px] text-slate-400 mt-0.5">{formatBytes(item.size_bytes)}</p>
                      ) : null}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
