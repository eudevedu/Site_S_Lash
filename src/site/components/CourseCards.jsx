import React from 'react'
import { Link } from 'react-router-dom'
import { GraduationCap, Sparkles, Award, ArrowUpRight, Clock3 } from 'lucide-react'
import { courseInquiryPath, normalizeCourseUrl } from '../../lib/courses'

export default function CourseCards({ courses }) {
  return (
    <div className="service-card-grid">
      {courses.map((course, index) => {
        const Icon = [GraduationCap, Sparkles, Award][index % 3]
        const externalUrl = normalizeCourseUrl(course.enrollmentUrl)
        return (
          <article className="service-card" key={course.id || `${course.name}-${index}`}>
            {course.image_url && (
              <img
                className="service-card-photo"
                src={course.image_url}
                alt={course.name}
                loading="lazy"
                decoding="async"
              />
            )}
            <div className="service-card-body">
              <div className="service-card-top">
                <Icon size={27} strokeWidth={1.2} />
                <span>{String(index + 1).padStart(2, '0')}</span>
              </div>
              {course.tag && <span className="eyebrow">{course.tag}</span>}
              <h3>{course.name}</h3>
              <p>{course.description}</p>
              {(course.duration || course.price) && (
                <div className="service-card-meta">
                  {course.duration && (
                    <span>
                      <Clock3 size={14} />
                      {course.duration}
                    </span>
                  )}
                  {course.price && <strong>{course.price}</strong>}
                </div>
              )}
              {course.details && (
                <details className="service-card-details">
                  <summary>Conteúdo do curso</summary>
                  <p>{course.details}</p>
                </details>
              )}
              {externalUrl ? (
                <a
                  href={externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="service-card-link"
                  aria-label={`Inscrever-se em ${course.name}`}
                >
                  Garantir vaga
                  <ArrowUpRight size={17} />
                </a>
              ) : (
                <Link
                  to={courseInquiryPath(course)}
                  className="service-card-link"
                  aria-label={`Consultar ${course.name}`}
                >
                  Consultar turmas e valores
                  <ArrowUpRight size={17} />
                </Link>
              )}
            </div>
          </article>
        )
      })}
    </div>
  )
}
