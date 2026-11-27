import React, { useState, useEffect } from 'react'
import { Save, Plus, Trash2, ArrowUp, ArrowDown, ExternalLink } from 'lucide-react'
import toast from 'react-hot-toast'
import { useSettings } from '../../context/SettingsContext'
import { settingsApi } from '../../lib/api/settings'
import { logsApi } from '../../lib/api/logs'
import ImageUploader from '../components/ui/ImageUploader'
import { prepareCourses } from '../../lib/courses'

function editableCourses(items) {
  return (items || []).map((item) => ({
    ...item,
    id: item.id || crypto.randomUUID(),
    status: item.status || 'published',
    featured: item.featured !== false,
  }))
}

export default function CoursesSettings() {
  const { settings, loading, refreshSettings } = useSettings()
  const [items, setItems] = useState(() => editableCourses(settings.courses))
  const [page, setPage] = useState(settings.coursesPage)
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!dirty && !saving) {
      setItems(editableCourses(settings.courses))
      setPage(settings.coursesPage)
    }
  }, [settings.courses, settings.coursesPage, dirty, saving])

  function update(id, field, value) {
    setDirty(true)
    setItems((current) => current.map((item) => (item.id === id ? { ...item, [field]: value } : item)))
  }

  function updatePage(field, value) {
    setDirty(true)
    setPage((current) => ({ ...current, [field]: value }))
  }

  function move(index, delta) {
    setDirty(true)
    setItems((current) => {
      const next = [...current]
      ;[next[index], next[index + delta]] = [next[index + delta], next[index]]
      return next
    })
  }

  async function save(event) {
    event.preventDefault()
    let courses
    try {
      courses = prepareCourses(items)
    } catch (error) {
      toast.error(error.message)
      return
    }
    setSaving(true)
    try {
      await settingsApi.updateMultiple({ courses, coursesPage: page })
      await refreshSettings()
      setDirty(false)
      toast.success('Cursos atualizados no portal!')
      logsApi.logAction('Atualizou cursos do portal', 'settings', 'courses').catch(() => {})
    } catch {
      toast.error('Não foi possível salvar. Suas alterações continuam no editor; tente novamente.')
    } finally {
      setSaving(false)
    }
  }

  function input(item, field, label, placeholder, type = 'text') {
    return (
      <label className="block text-sm text-slate-600">
        {label}
        <input
          type={type}
          className="input-field mt-2"
          value={item[field] || ''}
          placeholder={placeholder}
          onChange={(event) => update(item.id, field, event.target.value)}
        />
      </label>
    )
  }

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="studio-page-heading">
        <div>
          <span className="studio-eyebrow">FORMAÇÃO & MENTORIA</span>
          <h1>Cursos</h1>
          <p>Cadastre cursos, mentorias e especializações para exibir na página Cursos e na página inicial.</p>
        </div>
        <div className="flex gap-3">
          <a className="studio-view-site" href="/cursos" target="_blank" rel="noreferrer">
            Ver cursos<ExternalLink size={15} />
          </a>
          <button className="studio-primary" disabled={saving || loading}>
            <Save size={16} />
            {saving ? 'Salvando…' : 'Salvar cursos'}
          </button>
        </div>
      </div>

      <fieldset disabled={saving || loading} className="grid xl:grid-cols-[1.5fr_1fr] gap-6">
        <div className="space-y-6">
          {!items.length && (
            <div className="studio-empty">Ainda não há cursos cadastrados. Adicione o primeiro curso abaixo.</div>
          )}

          {items.map((item, index) => (
            <fieldset key={item.id} className="studio-panel space-y-5">
              <legend className="px-2 text-xs text-slate-500">Curso {index + 1}</legend>
              <div className="flex flex-wrap gap-3 items-center justify-between">
                <label className="flex gap-2 items-center text-xs">
                  Visibilidade
                  <select
                    className="input-field"
                    aria-label={`Visibilidade do curso ${index + 1}`}
                    value={item.status}
                    onChange={(event) => update(item.id, 'status', event.target.value)}
                  >
                    <option value="published">Publicado</option>
                    <option value="draft">Rascunho</option>
                  </select>
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="p-2 border rounded"
                    aria-label={`Mover curso ${index + 1} para cima`}
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                  >
                    <ArrowUp size={16} />
                  </button>
                  <button
                    type="button"
                    className="p-2 border rounded"
                    aria-label={`Mover curso ${index + 1} para baixo`}
                    disabled={index === items.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <ArrowDown size={16} />
                  </button>
                  <button
                    type="button"
                    className="p-2 text-red-600"
                    aria-label={`Remover curso ${index + 1}`}
                    onClick={() => {
                      setDirty(true)
                      setItems((current) => current.filter((course) => course.id !== item.id))
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <label className="block text-sm text-slate-600">
                Nome do curso
                <input
                  className="input-field mt-2"
                  value={item.name || ''}
                  required
                  onChange={(event) => update(item.id, 'name', event.target.value)}
                  placeholder="Ex.: Formação Completa em Lash Design"
                />
              </label>

              {input(item, 'tag', 'Modalidade / público (opcional)', 'Ex.: PRESENCIAL · INICIANTE')}

              <label className="block text-sm text-slate-600">
                Descrição
                <textarea
                  className="input-field mt-2"
                  rows={3}
                  value={item.description || ''}
                  required
                  onChange={(event) => update(item.id, 'description', event.target.value)}
                  placeholder="Explique o objetivo do curso, para quem é indicado e os diferenciais da formação."
                />
              </label>

              <div className="grid sm:grid-cols-2 gap-4">
                {input(item, 'duration', 'Carga horária (opcional)', 'Ex.: 2 dias · 16h')}
                {input(item, 'price', 'Investimento (opcional)', 'Ex.: Sob consulta')}
              </div>

              <label className="block text-sm text-slate-600">
                Conteúdo programático / o que inclui (opcional)
                <textarea
                  className="input-field mt-2"
                  rows={3}
                  value={item.details || ''}
                  onChange={(event) => update(item.id, 'details', event.target.value)}
                  placeholder="Liste módulos, prática em modelo, apostila, certificado ou suporte pós-curso."
                />
              </label>

              {input(
                item,
                'enrollmentUrl',
                'Link externo de inscrição (opcional)',
                'https://... (deixe vazio para usar o atendimento do estúdio)',
                'url'
              )}

              <ImageUploader
                label="Imagem de capa do curso (opcional)"
                value={item.image_url || ''}
                onChange={(url) => update(item.id, 'image_url', url)}
              />

              <label className="flex gap-3 items-center text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={item.featured !== false}
                  onChange={(event) => update(item.id, 'featured', event.target.checked)}
                />
                Destacar na página inicial
              </label>
            </fieldset>
          ))}

          <button
            type="button"
            className="studio-view-site"
            onClick={() => {
              setDirty(true)
              setItems((current) => [
                ...current,
                {
                  id: crypto.randomUUID(),
                  name: '',
                  tag: '',
                  description: '',
                  duration: '',
                  price: '',
                  details: '',
                  enrollmentUrl: '',
                  image_url: '',
                  status: 'draft',
                  featured: true,
                },
              ])
            }}
          >
            <Plus size={17} />
            Adicionar curso
          </button>
        </div>

        <aside className="space-y-6">
          <section className="studio-panel space-y-5">
            <div className="studio-section-heading">
              <div>
                <span className="studio-eyebrow">APRESENTAÇÃO DA PÁGINA</span>
                <h2>Textos de Cursos</h2>
              </div>
            </div>
            <label className="flex gap-3 items-center text-sm text-slate-600">
              <input
                type="checkbox"
                checked={page.showOnHome !== false}
                onChange={(event) => updatePage('showOnHome', event.target.checked)}
              />
              Exibir seção de cursos na página inicial (Home)
            </label>
            {[
              ['eyebrow', 'Chamada de abertura'],
              ['title', 'Título principal (/cursos)'],
              ['sectionTitle', 'Título do catálogo (/cursos)'],
              ['homeTitle', 'Título da seção na Home'],
            ].map(([field, label]) => (
              <label key={field} className="block text-sm text-slate-600">
                {label}
                <input
                  className="input-field mt-2"
                  value={page[field] || ''}
                  onChange={(event) => updatePage(field, event.target.value)}
                />
              </label>
            ))}
            {[
              ['description', 'Descrição de abertura'],
              ['note', 'Observação abaixo dos cursos'],
            ].map(([field, label]) => (
              <label key={field} className="block text-sm text-slate-600">
                {label}
                <textarea
                  rows={3}
                  className="input-field mt-2"
                  value={page[field] || ''}
                  onChange={(event) => updatePage(field, event.target.value)}
                />
              </label>
            ))}
          </section>
          <div className="studio-data-notice">
            Os três primeiros cursos publicados marcados como destaque aparecem na página inicial. A aba Cursos apresenta todos os cursos publicados.
          </div>
        </aside>
      </fieldset>
      {dirty && (
        <p className="text-xs text-slate-500" role="status">
          Você tem alterações ainda não salvas.
        </p>
      )}
    </form>
  )
}
