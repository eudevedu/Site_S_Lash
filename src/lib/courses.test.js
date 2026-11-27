import test from 'node:test'
import assert from 'node:assert/strict'
import {
  getPublishedCourses,
  courseInquiryPath,
  selectedCourse,
  courseContactUrl,
  prepareCourses,
} from './courses.js'

test('published courses exclude drafts and blank entries', () => {
  const list = [
    { id: 'c1', name: 'Iniciante Fio a Fio', description: 'Base completa', status: 'published' },
    { id: 'c2', name: 'Mentoria VIP', description: 'Prática guiada', status: 'draft' },
    { id: 'c3', name: '   ', description: 'Sem nome', status: 'published' },
  ]
  assert.deepEqual(
    getPublishedCourses(list).map((c) => c.id),
    ['c1']
  )
})

test('course inquiry links and WhatsApp prefill work safely', () => {
  const course = { id: 'c1', name: 'Volume Brasileiro', description: 'Curso completo', status: 'published' }
  assert.equal(courseInquiryPath(course), '/agendar?curso=c1')
  assert.equal(selectedCourse([course], 'c1')?.name, 'Volume Brasileiro')
  assert.equal(selectedCourse([course], 'Volume Brasileiro')?.id, 'c1')
  const wa = courseContactUrl('https://wa.me/5511999999999', course.name)
  assert.match(wa, /Volume\+Brasileiro|Volume%20Brasileiro/)
  assert.equal(courseContactUrl('https://example.com', course.name), 'https://example.com')
})

test('prepareCourses validates required fields and https enrollmentUrl', () => {
  const saved = prepareCourses([
    { id: '1', name: ' Curso VIP ', description: ' Treinamento ', enrollmentUrl: 'https://wa.me/5511999', status: 'published' },
  ])
  assert.equal(saved[0].name, 'Curso VIP')
  assert.equal(saved[0].description, 'Treinamento')
  assert.throws(() => prepareCourses([{ id: '1', name: '', description: 'desc' }]), /preencha o nome/)
  assert.throws(
    () => prepareCourses([{ id: '1', name: 'Curso', description: 'desc', enrollmentUrl: 'javascript:alert(1)' }]),
    /HTTPS válido/
  )
})
