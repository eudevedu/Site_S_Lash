export function getPublishedCourses(courses) {
  return Array.isArray(courses)
    ? courses.filter(
        (course) =>
          course &&
          typeof course.name === 'string' &&
          course.name.trim() &&
          (course.status == null || course.status === 'published')
      )
    : []
}

export function normalizeCourseUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return ''
  try {
    const url = new URL(value.trim())
    if (url.protocol !== 'https:' || url.username || url.password) return null
    return url.toString()
  } catch {
    return null
  }
}

export function courseInquiryPath(course) {
  return `/agendar?curso=${encodeURIComponent(course.id || course.name)}`
}

export function selectedCourse(courses, value) {
  if (!value) return null
  return getPublishedCourses(courses).find((course) => course.id === value || course.name === value) || null
}

export function courseContactUrl(contactUrl, courseName) {
  if (!courseName) return contactUrl
  try {
    const url = new URL(contactUrl)
    if (
      url.protocol !== 'https:' ||
      !['wa.me', 'api.whatsapp.com', 'web.whatsapp.com'].includes(url.hostname) ||
      url.username ||
      url.password
    ) {
      return contactUrl
    }
    url.searchParams.set(
      'text',
      `Olá! Tenho interesse no curso ${courseName}. Gostaria de consultar próximas turmas, conteúdo e investimento.`
    )
    return url.toString()
  } catch {
    return contactUrl
  }
}

export function prepareCourses(courses) {
  return (courses || []).map((course, index) => {
    if (!course?.name?.trim() || !course?.description?.trim()) {
      throw new Error(`Curso ${index + 1}: preencha o nome e a descrição.`)
    }
    const enrollmentUrl = normalizeCourseUrl(course.enrollmentUrl || '')
    if (enrollmentUrl === null) {
      throw new Error(`Curso ${index + 1}: informe um link HTTPS válido para inscrição ou deixe em branco.`)
    }
    return {
      ...course,
      name: course.name.trim(),
      tag: course.tag?.trim() || '',
      description: course.description.trim(),
      duration: course.duration?.trim() || '',
      price: course.price?.trim() || '',
      details: course.details?.trim() || '',
      enrollmentUrl,
      status: course.status === 'draft' ? 'draft' : 'published',
      featured: course.featured !== false,
    }
  })
}
