import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { 
  Save, 
  Layout, 
  Monitor, 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  ArrowLeft,
  GraduationCap,
  Smartphone,
  Eye,
  Sparkles,
  ExternalLink,
  Instagram,
  User,
  Info,
  Award,
  Move,
  RotateCcw
} from 'lucide-react'
import { settingsApi } from '../../../lib/api/settings'
import { logsApi } from '../../../lib/api/logs'
import { useSettings } from '../../../context/SettingsContext'
import { getHomeInstagramPosts } from '../../../lib/instagram'
import { getHeroImagePosition, getHeroImagePositionValues } from '../../../site/config'
import ImageUploader from '../../components/ui/ImageUploader'
import toast from 'react-hot-toast'

export default function HomeEditor() {
  const navigate = useNavigate()
  const { settings: currentSettings, refreshSettings } = useSettings()
  const [activeTab, setActiveTab] = useState('hero')
  const [saving, setSaving] = useState(false)
  const [device, setDevice] = useState('desktop')
  
  const [formData, setFormData] = useState({
    general: { name: '', shortName: '', slogan: '', description: '' },
    contact: { email: '', phone: '', address: '' },
    socials: { facebook: '', instagram: '', twitter: '', youtube: '', whatsapp: '' },
    colors: { primary: '#181818', secondary: '#ded4c5', accent: '#8c8173' },
    hero: { title: '', titleAccent: '', ctaPrimary: '', ctaSecondary: '', hero_image_url: '', hero_image_pos_x: 50, hero_image_pos_y: 36, ctaSecondaryUrl: '', photoSub: '', badge1: '', badge2: '' },
    nav: { sticky: true, showContactButton: true },
    footer: { copyrightText: '', showTransparencyLink: false, links: [] },
    leadForm: { title: '', titleAccent: '', subtitle: '', buttonText: '', successTitle: '', successMessage: '', redirectUrl: '' },
    projects: { subtitle: '', title: '', titleAccent: '', listTitle: '', listDescription: '' },
    coursesPage: { eyebrow: '', title: '', description: '', sectionTitle: '', homeEyebrow: '', homeTitle: '', showOnHome: true, note: '' },
    portfolioInstagram: { enabled: false, showOnHome: true, title: 'Olhares no Instagram', homeTitle: '', homeSubtitle: '', homeLimit: 6, posts: [] }
  })

  const [isInitialized, setIsInitialized] = useState(false)

  useEffect(() => {
    if (currentSettings && !isInitialized) {
      setFormData(prev => ({
        ...prev,
        ...currentSettings,
        general: { ...prev.general, ...currentSettings.general },
        contact: { ...prev.contact, ...currentSettings.contact },
        socials: { ...prev.socials, ...currentSettings.socials },
        colors: { ...prev.colors, ...currentSettings.colors },
        hero: { ...prev.hero, ...currentSettings.hero },
        nav: { ...prev.nav, ...currentSettings.nav },
        footer: { ...prev.footer, ...currentSettings.footer },
        leadForm: { ...prev.leadForm, ...currentSettings.leadForm },
        projects: { ...prev.projects, ...currentSettings.projects },
        coursesPage: { ...prev.coursesPage, ...currentSettings.coursesPage },
        portfolioInstagram: { ...prev.portfolioInstagram, ...currentSettings.portfolioInstagram }
      }))
      setIsInitialized(true)
    }
  }, [currentSettings, isInitialized])

  const handleInputChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }))
  }

  const setHeroImagePosition = (x, y) => {
    setFormData(prev => ({
      ...prev,
      hero: {
        ...prev.hero,
        hero_image_pos_x: Math.min(100, Math.max(0, Math.round(x))),
        hero_image_pos_y: Math.min(100, Math.max(0, Math.round(y)))
      }
    }))
  }

  const updateFocalPointFromPointer = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    setHeroImagePosition(x, y)
  }

  const heroPos = getHeroImagePositionValues(formData.hero)

  const handleSave = async (e) => {
    if (e) e.preventDefault()
    setSaving(true)
    const toastId = toast.loading('Publicando alterações na página inicial...')
    try {
      await settingsApi.updateMultiple(formData)
      toast.success('Página inicial atualizada com sucesso!', { id: toastId })
      refreshSettings()
      logsApi.logAction('Atualizou Página Inicial', 'page', 'home')
    } catch (err) {
      console.error(err)
      toast.error('Erro ao salvar alterações: ' + (err.message || 'Erro de conexão'), { id: toastId })
    } finally {
      setSaving(false)
    }
  }

  const tabs = [
    { id: 'hero', label: 'Destaque (Hero)', icon: Layout },
    { id: 'projects', label: 'Seção de Portfólio', icon: Award },
    { id: 'instagram', label: 'Seção do Instagram', icon: Instagram },
    { id: 'courses', label: 'Seção de Cursos', icon: GraduationCap }
  ]

  if (!currentSettings) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="animate-spin text-patriotic-green" size={40} />
      </div>
    )
  }

  return (
    <div className="space-y-8 max-w-[1700px] mx-auto animate-slide-in px-4 md:px-6">
      {/* Premium Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-200">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/admin/pages')}
            className="p-3 bg-slate-100 hover:bg-slate-200 rounded-2xl transition-colors text-slate-500"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Editor do Estúdio</span>
              <div className="w-1 h-1 rounded-full bg-slate-200"></div>
              <span className="text-[10px] font-black text-patriotic-green uppercase tracking-[0.3em]">Página Principal</span>
            </div>
            <h1 className="text-3xl font-display font-black text-slate-900 tracking-tight">Editar Página Inicial</h1>
          </div>
        </div>
        
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center justify-center gap-2.5 px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-slate-900/10 disabled:opacity-50"
        >
          {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
          Publicar Alterações
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Forms (7 columns) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Segmented Selector for Tabs */}
          <div className="bg-slate-100 p-1.5 rounded-[22px] flex flex-wrap items-center border border-slate-200/50 shadow-inner">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-[16px] text-xs font-black uppercase tracking-wider transition-all duration-300 min-w-[120px]
                  ${activeTab === tab.id 
                    ? 'bg-white text-slate-900 shadow-md border border-slate-200/30' 
                    : 'text-slate-500 hover:text-slate-700'}
                `}
              >
                <tab.icon size={16} className={activeTab === tab.id ? 'text-patriotic-green' : ''} />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Form Content Area */}
          <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden text-left">
            <div className="p-8">
              <form onSubmit={handleSave} className="space-y-6">
                
                {/* HERO TAB */}
                {activeTab === 'hero' && (
                  <div className="space-y-6">
                    <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl flex gap-3 text-slate-600">
                      <Sparkles size={20} className="text-patriotic-green shrink-0 mt-0.5" />
                      <div className="text-xs font-semibold leading-relaxed">
                        Defina o topo da página (Hero). Use textos impactantes e uma imagem profissional de destaque.
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Título Principal (Hero)</label>
                      <input 
                        type="text" 
                        value={formData.hero.title || ''}
                        onChange={(e) => handleInputChange('hero', 'title', e.target.value)}
                        className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-patriotic-green focus:bg-white rounded-2xl outline-none transition-all font-bold text-lg text-slate-800"
                        placeholder="Ex: Seu olhar,"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Complemento do título</label>
                      <input 
                        type="text" 
                        value={formData.hero.titleAccent || ''}
                        onChange={(e) => handleInputChange('hero', 'titleAccent', e.target.value)}
                        className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-patriotic-green focus:bg-white rounded-2xl outline-none transition-all font-bold text-lg text-slate-800"
                        placeholder="Ex: sua essência."
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Texto Botão Primário</label>
                        <input 
                          type="text" 
                          value={formData.hero.ctaPrimary || ''}
                          onChange={(e) => handleInputChange('hero', 'ctaPrimary', e.target.value)}
                          className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-patriotic-green focus:bg-white rounded-2xl outline-none transition-all font-semibold"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Texto Botão Secundário</label>
                        <input 
                          type="text" 
                          value={formData.hero.ctaSecondary || ''}
                          onChange={(e) => handleInputChange('hero', 'ctaSecondary', e.target.value)}
                          className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-patriotic-green focus:bg-white rounded-2xl outline-none transition-all font-semibold"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Link do Botão Secundário</label>
                      <input 
                        type="url" 
                        value={formData.hero.ctaSecondaryUrl || ''}
                        onChange={(e) => handleInputChange('hero', 'ctaSecondaryUrl', e.target.value)}
                        className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-patriotic-green focus:bg-white rounded-2xl outline-none transition-all font-mono text-sm"
                        placeholder="https://instagram.com/perfil"
                      />
                    </div>

                    <div className="pt-4 border-t border-slate-100 space-y-6">
                      <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                        <User size={16} className="text-patriotic-green" />
                        Legenda da imagem de destaque
                      </h4>

                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Frase sobre a imagem</label>
                        <input 
                          type="text" 
                          value={formData.hero.photoSub || ''}
                          onChange={(e) => handleInputChange('hero', 'photoSub', e.target.value)}
                          className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-patriotic-green focus:bg-white rounded-2xl outline-none transition-all font-semibold text-sm"
                          placeholder="Ex: A beleza de ser você"
                        />
                      </div>

                    </div>

                    <div className="pt-4 border-t border-slate-100 space-y-5">
                      <ImageUploader 
                        label="Imagem de Destaque (Hero)"
                        value={formData.hero.hero_image_url}
                        onChange={(url) => handleInputChange('hero', 'hero_image_url', url)}
                        imageStyle={{ objectPosition: getHeroImagePosition(formData.hero) }}
                      />

                      <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                              <Move size={16} className="text-patriotic-green" />
                              Posicionamento da Imagem de Destaque
                            </h4>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Clique ou arraste na imagem abaixo ou ajuste os controles para definir o enquadramento.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setHeroImagePosition(50, 36)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors"
                          >
                            <RotateCcw size={13} />
                            Restaurar padrão
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-5 items-center">
                          <div
                            role="slider"
                            tabIndex={0}
                            aria-label="Ponto focal da imagem de destaque"
                            aria-valuetext={`${heroPos.x}% horizontal, ${heroPos.y}% vertical`}
                            onPointerDown={(e) => {
                              e.currentTarget.setPointerCapture?.(e.pointerId)
                              updateFocalPointFromPointer(e)
                            }}
                            onPointerMove={(e) => {
                              if (e.buttons === 1) updateFocalPointFromPointer(e)
                            }}
                            className="relative h-48 w-full max-w-[170px] mx-auto rounded-2xl overflow-hidden border border-slate-300 cursor-crosshair select-none touch-none bg-slate-200"
                          >
                            <img
                              src={formData.hero.hero_image_url || '/images/beauty-editorial.jpg'}
                              alt="Ponto focal da imagem de destaque"
                              draggable={false}
                              className="w-full h-full object-cover pointer-events-none"
                              style={{ objectPosition: getHeroImagePosition(formData.hero) }}
                            />
                            <span
                              aria-hidden="true"
                              className="absolute w-5 h-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-slate-900/70 shadow-md pointer-events-none"
                              style={{ left: `${heroPos.x}%`, top: `${heroPos.y}%` }}
                            />
                          </div>

                          <div className="space-y-4">
                            <div className="flex flex-wrap gap-2">
                              {[
                                { label: 'Topo', x: 50, y: 15 },
                                { label: 'Olhar / Rosto', x: 50, y: 36 },
                                { label: 'Centro', x: 50, y: 50 },
                                { label: 'Base', x: 50, y: 85 },
                              ].map((preset) => {
                                const active = heroPos.x === preset.x && heroPos.y === preset.y
                                return (
                                  <button
                                    key={preset.label}
                                    type="button"
                                    onClick={() => setHeroImagePosition(preset.x, preset.y)}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                                      active
                                        ? 'bg-slate-900 text-white border-slate-900'
                                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                                    }`}
                                  >
                                    {preset.label}
                                  </button>
                                )
                              })}
                            </div>

                            <label className="block space-y-1.5">
                              <div className="flex justify-between text-xs font-bold text-slate-600">
                                <span>Horizontal (Esquerda / Direita)</span>
                                <span className="font-mono">{heroPos.x}%</span>
                              </div>
                              <input
                                type="range"
                                min="0"
                                max="100"
                                value={heroPos.x}
                                onChange={(e) => setHeroImagePosition(Number(e.target.value), heroPos.y)}
                                className="w-full accent-slate-900"
                              />
                            </label>

                            <label className="block space-y-1.5">
                              <div className="flex justify-between text-xs font-bold text-slate-600">
                                <span>Vertical (Topo / Base)</span>
                                <span className="font-mono">{heroPos.y}%</span>
                              </div>
                              <input
                                type="range"
                                min="0"
                                max="100"
                                value={heroPos.y}
                                onChange={(e) => setHeroImagePosition(heroPos.x, Number(e.target.value))}
                                className="w-full accent-slate-900"
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* PROJECTS TAB */}
                {activeTab === 'projects' && (
                  <div className="space-y-6">
                    <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-2xl flex gap-3 text-slate-600">
                      <Award size={20} className="text-amber-600 shrink-0 mt-0.5" />
                      <div className="text-xs font-semibold leading-relaxed">
                        Personalize a apresentação dos trabalhos de lash design.
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="font-bold text-slate-800 text-sm">Na Página Inicial</h4>

                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Subtítulo Superior (Home)</label>
                        <input 
                          type="text" 
                          value={formData.projects.subtitle || ''}
                          onChange={(e) => handleInputChange('projects', 'subtitle', e.target.value)}
                          className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-patriotic-green focus:bg-white rounded-2xl outline-none transition-all font-semibold"
                          placeholder="Ex: Arte em cada fio"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Título da Seção (Home)</label>
                        <input 
                          type="text" 
                          value={formData.projects.title || ''}
                          onChange={(e) => handleInputChange('projects', 'title', e.target.value)}
                          className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-patriotic-green focus:bg-white rounded-2xl outline-none transition-all font-bold"
                          placeholder="Ex: Trabalho que Transforma."
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Palavra de Destaque (Home)</label>
                        <input 
                          type="text" 
                          value={formData.projects.titleAccent || ''}
                          onChange={(e) => handleInputChange('projects', 'titleAccent', e.target.value)}
                          className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-patriotic-green focus:bg-white rounded-2xl outline-none transition-all font-bold"
                          placeholder="Ex: Transforma."
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 space-y-4">
                      <h4 className="font-bold text-slate-800 text-sm">Na Página de Listagem (/projetos)</h4>

                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Título da Página</label>
                        <input 
                          type="text" 
                          value={formData.projects.listTitle || ''}
                          onChange={(e) => handleInputChange('projects', 'listTitle', e.target.value)}
                          className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-patriotic-green focus:bg-white rounded-2xl outline-none transition-all font-bold"
                          placeholder="Ex: Nosso Trabalho"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Descrição Explicativa</label>
                        <textarea 
                          rows="3"
                          value={formData.projects.listDescription || ''}
                          onChange={(e) => handleInputChange('projects', 'listDescription', e.target.value)}
                          className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-patriotic-green focus:bg-white rounded-2xl outline-none transition-all font-medium resize-none text-sm"
                          placeholder="Conheça os trabalhos e detalhes das técnicas de lash design."
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* INSTAGRAM TAB */}
                {activeTab === 'instagram' && (
                  <div className="space-y-6">
                    <div className="p-4 bg-pink-50/60 border border-pink-100 rounded-2xl flex gap-3 text-slate-600">
                      <Instagram size={20} className="text-pink-600 shrink-0 mt-0.5" />
                      <div className="text-xs font-semibold leading-relaxed">
                        Configure a seção do Instagram na página inicial. Os links das publicações são gerenciados em{' '}
                        <Link to="/admin/projects" className="underline text-slate-900">Meu Portfólio</Link>.
                      </div>
                    </div>

                    <label className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 cursor-pointer">
                      <div>
                        <span className="block text-sm font-bold text-slate-800">Exibir seção do Instagram na Home</span>
                        <span className="text-xs text-slate-500">Mostra os posts publicados ou o convite para o perfil oficial.</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={formData.portfolioInstagram?.showOnHome !== false}
                        onChange={(e) => handleInputChange('portfolioInstagram', 'showOnHome', e.target.checked)}
                        className="w-4 h-4 accent-patriotic-green"
                      />
                    </label>

                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Título da Seção (Home)</label>
                      <input
                        type="text"
                        value={formData.portfolioInstagram?.homeTitle || ''}
                        onChange={(e) => handleInputChange('portfolioInstagram', 'homeTitle', e.target.value)}
                        className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-patriotic-green focus:bg-white rounded-2xl outline-none transition-all font-bold"
                        placeholder={formData.portfolioInstagram?.title || 'Olhares no Instagram'}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Descrição da Seção</label>
                      <textarea
                        rows="3"
                        value={formData.portfolioInstagram?.homeSubtitle || ''}
                        onChange={(e) => handleInputChange('portfolioInstagram', 'homeSubtitle', e.target.value)}
                        className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-patriotic-green focus:bg-white rounded-2xl outline-none transition-all font-medium resize-none text-sm"
                        placeholder="Bastidores, resultados reais e inspirações para o seu próximo olhar."
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Quantidade de publicações na Home</label>
                      <select
                        value={String(formData.portfolioInstagram?.homeLimit ?? 6)}
                        onChange={(e) => handleInputChange('portfolioInstagram', 'homeLimit', Number(e.target.value))}
                        className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-patriotic-green focus:bg-white rounded-2xl outline-none transition-all font-semibold text-sm"
                      >
                        <option value="3">Até 3 publicações</option>
                        <option value="6">Até 6 publicações</option>
                        <option value="0">Todas as publicações</option>
                      </select>
                    </div>

                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="text-xs text-slate-600">
                        <strong className="block text-sm text-slate-800">
                          {getHomeInstagramPosts({ ...formData.portfolioInstagram, showOnHome: true, homeLimit: 0 }).length} publicação(ões) publicada(s)
                        </strong>
                        {formData.portfolioInstagram?.showOnHome !== false
                          ? 'Adicione, ordene ou publique novos links na página Meu Portfólio.'
                          : 'Ative "Exibir seção do Instagram na Home" acima para mostrar essas publicações.'}
                      </div>
                      <Link
                        to="/admin/projects"
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold whitespace-nowrap"
                      >
                        Gerenciar posts <ExternalLink size={14} />
                      </Link>
                    </div>
                  </div>
                )}

                {/* COURSES TAB */}
                {activeTab === 'courses' && (
                  <div className="space-y-6">
                    <div className="p-4 bg-amber-50/60 border border-amber-100 rounded-2xl flex gap-3 text-slate-600">
                      <GraduationCap size={20} className="text-amber-600 shrink-0 mt-0.5" />
                      <div className="text-xs font-semibold leading-relaxed">
                        Personalize a seção de cursos na página inicial. Os cursos exibidos são cadastrados na aba{' '}
                        <Link to="/admin/courses" className="underline text-slate-900">Cursos</Link>.
                      </div>
                    </div>

                    <label className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 cursor-pointer">
                      <div>
                        <span className="block text-sm font-bold text-slate-800">Exibir seção de cursos na Home</span>
                        <span className="text-xs text-slate-500">Mostra os cursos em destaque ou o convite para a página de cursos.</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={formData.coursesPage?.showOnHome !== false}
                        onChange={(e) => handleInputChange('coursesPage', 'showOnHome', e.target.checked)}
                        className="w-4 h-4 accent-patriotic-green"
                      />
                    </label>

                    <div className="space-y-4">
                      <h4 className="font-bold text-slate-800 text-sm">Na Página Inicial</h4>

                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Subtítulo Superior (Home)</label>
                        <input
                          type="text"
                          value={formData.coursesPage?.homeEyebrow || ''}
                          onChange={(e) => handleInputChange('coursesPage', 'homeEyebrow', e.target.value)}
                          className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-patriotic-green focus:bg-white rounded-2xl outline-none transition-all font-semibold"
                          placeholder="05 / CURSOS & MENTORIA"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Título da Seção (Home)</label>
                        <input
                          type="text"
                          value={formData.coursesPage?.homeTitle || ''}
                          onChange={(e) => handleInputChange('coursesPage', 'homeTitle', e.target.value)}
                          className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-patriotic-green focus:bg-white rounded-2xl outline-none transition-all font-bold"
                          placeholder="Cursos para transformar sua carreira."
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 space-y-4">
                      <h4 className="font-bold text-slate-800 text-sm">Na Página de Cursos (/cursos)</h4>

                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Título da Página</label>
                        <input
                          type="text"
                          value={formData.coursesPage?.title || ''}
                          onChange={(e) => handleInputChange('coursesPage', 'title', e.target.value)}
                          className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-patriotic-green focus:bg-white rounded-2xl outline-none transition-all font-bold"
                          placeholder="Aprenda a técnica por trás de cada olhar."
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Descrição Explicativa</label>
                        <textarea
                          rows="3"
                          value={formData.coursesPage?.description || ''}
                          onChange={(e) => handleInputChange('coursesPage', 'description', e.target.value)}
                          className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-patriotic-green focus:bg-white rounded-2xl outline-none transition-all font-medium resize-none text-sm"
                          placeholder="Cursos pensados para quem deseja iniciar no lash design ou aperfeiçoar sua entrega."
                        />
                      </div>
                    </div>

                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-4">
                      <span className="text-xs text-slate-600">Cadastre turmas, carga horária e valores na aba dedicada.</span>
                      <Link
                        to="/admin/courses"
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold whitespace-nowrap"
                      >
                        Gerenciar cursos <ExternalLink size={14} />
                      </Link>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
          <div className="flex justify-between items-center"><span className="studio-eyebrow">PRÉVIA DO CONTEÚDO</span><div className="flex gap-2"><button type="button" onClick={() => setDevice('desktop')} aria-label="Prévia desktop" aria-pressed={device === 'desktop'}><Monitor size={18}/></button><button type="button" onClick={() => setDevice('mobile')} aria-label="Prévia celular" aria-pressed={device === 'mobile'}><Smartphone size={18}/></button></div></div>
          <div className={`studio-editor-preview ${device === 'mobile' ? 'is-mobile' : ''}`}>
            <span className="studio-eyebrow">{formData.general.name} · LASH DESIGN</span>
            {activeTab === 'hero' ? <><h2>{formData.hero.title}<br/><em>{formData.hero.titleAccent}</em></h2><p>{formData.general.description}</p><span className="preview-cta">{formData.hero.ctaPrimary}</span><img src={formData.hero.hero_image_url || '/images/beauty-editorial.jpg'} alt="Prévia da imagem de destaque" style={{ objectPosition: getHeroImagePosition(formData.hero) }}/><small>{formData.hero.photoSub}</small></> : activeTab === 'instagram' ? <><h2>{formData.portfolioInstagram?.homeTitle || formData.portfolioInstagram?.title || 'Olhares no Instagram'}</h2><p>{formData.portfolioInstagram?.homeSubtitle || 'Bastidores, resultados reais e inspirações para o seu próximo olhar.'}</p><div className="preview-content-slot">{formData.portfolioInstagram?.showOnHome === false ? 'Seção oculta na página inicial.' : `${getHomeInstagramPosts(formData.portfolioInstagram).length} publicação(ões) do Instagram pronta(s) para exibição na Home.`}</div></> : activeTab === 'courses' ? <><h2>{formData.coursesPage?.homeTitle || 'Cursos para transformar sua carreira.'}</h2><p>{formData.coursesPage?.homeEyebrow || '05 / CURSOS & MENTORIA'}</p><div className="preview-content-slot">{formData.coursesPage?.showOnHome === false ? 'Seção oculta na página inicial.' : 'Os cursos publicados em destaque aparecem nesta seção.'}</div><h3>{formData.coursesPage?.title}</h3><p>{formData.coursesPage?.description}</p></> : <><h2>{formData[activeTab].title}</h2><p>{formData[activeTab].subtitle}</p><div className="preview-content-slot">Os trabalhos publicados no portfólio aparecem nesta seção.</div><h3>{formData[activeTab].listTitle}</h3><p>{formData[activeTab].listDescription}</p></>}
          </div><p className="text-xs text-slate-500 leading-relaxed">Prévia simplificada dos textos. Salve e abra o portal para conferir a composição final.</p><a href="/" target="_blank" rel="noreferrer" className="studio-view-site">Abrir portal <ExternalLink size={14}/></a>
        </aside>
      </div>
    </div>
  )
}
