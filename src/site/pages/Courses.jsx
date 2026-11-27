import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, GraduationCap } from 'lucide-react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import SEO from '../components/SEO'
import CourseCards from '../components/CourseCards'
import { useSettings } from '../../context/SettingsContext'
import { getPublishedCourses } from '../../lib/courses'

export default function Courses() {
  const { settings } = useSettings()
  const courses = getPublishedCourses(settings.courses)
  const page = settings.coursesPage

  return (
    <div className="lash-site services-portal">
      <SEO title="Cursos" description={page.description} />
      <Header />
      <main>
        <section className="services-page-hero">
          <div className="lash-container">
            <span className="eyebrow">{page.eyebrow}</span>
            <h1>{page.title}</h1>
            <p>{page.description}</p>
            <a href="#cursos" className="text-link">
              Conheça os cursos disponíveis<span>↓</span>
            </a>
            <GraduationCap className="services-hero-decoration" strokeWidth={0.5} aria-hidden="true" />
          </div>
        </section>

        <section id="cursos" className="lash-container services-catalog">
          <div className="section-heading">
            <div>
              <span className="eyebrow">FORMAÇÃO COM IDENTIDADE</span>
              <h2>{page.sectionTitle}</h2>
            </div>
            <p>Aprenda com acompanhamento próximo, técnica atualizada e foco em resultados reais.</p>
          </div>
          {courses.length ? (
            <CourseCards courses={courses} />
          ) : (
            <div className="content-state">
              <p>Novas turmas e mentorias serão divulgadas por aqui em breve. Entre em contato para saber sobre as próximas datas.</p>
              <Link to="/agendar" className="text-link">
                Consultar próximas turmas<ArrowUpRight size={16} />
              </Link>
            </div>
          )}
          {page.note && <p className="services-page-note">{page.note}</p>}
        </section>

        <section className="services-help">
          <div className="lash-container">
            <div>
              <span className="eyebrow">MENTORIA & EVOLUÇÃO</span>
              <h2>
                Em dúvida sobre<br />
                <em>qual curso escolher?</em>
              </h2>
              <p>Conte sua experiência atual e descubra a formação mais indicada para os seus objetivos.</p>
            </div>
            <Link to="/agendar" className="lash-button">
              Conversar sobre cursos<ArrowUpRight size={18} />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
