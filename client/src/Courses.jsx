import { useEffect, useState } from 'react'
import api, { getError } from './api'

const emptyCourse = { code: '', name: '', instructor: '' }

function Courses() {
  const [courses, setCourses] = useState([])
  const [form, setForm] = useState(emptyCourse)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    api.get('/courses').then(response => {
      if (active) setCourses(response.data)
    }).catch(error => {
      if (active) setError(getError(error))
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [])

  function changeField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  function editCourse(course) {
    setEditingId(course._id)
    setForm({ code: course.code, name: course.name, instructor: course.instructor || '' })
    setError('')
    setMessage('')
    document.getElementById('course-code').focus()
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyCourse)
    setError('')
  }

  async function saveCourse(event) {
    event.preventDefault()
    const data = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value.trim()]))
    if (!data.code || !data.name) {
      setError('Course code and name are required.')
      return
    }
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const response = editingId ? await api.put(`/courses/${editingId}`, data) : await api.post('/courses', data)
      setCourses(current => {
        const updated = editingId ? current.map(course => course._id === editingId ? response.data : course) : [...current, response.data]
        return updated.sort((a, b) => a.code.localeCompare(b.code))
      })
      setMessage(editingId ? 'Course updated.' : 'Course added.')
      setEditingId(null)
      setForm(emptyCourse)
    } catch (error) {
      setError(getError(error))
    } finally {
      setBusy(false)
    }
  }

  async function deleteCourse(course) {
    if (!window.confirm(`Delete "${course.name}"? Existing resources will remain.`)) return
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await api.delete(`/courses/${course._id}`)
      setCourses(current => current.filter(item => item._id !== course._id))
      if (editingId === course._id) cancelEdit()
      setMessage('Course deleted.')
    } catch (error) {
      setError(getError(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <h1>Courses</h1>
      <p>Add or update courses used for sharing study resources.</p>
      <p className="muted">Changing or deleting a course does not change existing resources.</p>
      {error && <p className="error" role="alert">{error}</p>}
      {message && <p className="success" role="status">{message}</p>}
      <form className="panel" onSubmit={saveCourse}>
        <h2>{editingId ? 'Edit Course' : 'Add Course'}</h2>
        <fieldset disabled={busy || loading}>
          <div className="course-fields">
            <label>
              Course code *
              <input id="course-code" name="code" value={form.code} onChange={changeField} maxLength={20} placeholder="CS 1050" required />
            </label>
            <label>
              Course name *
              <input name="name" value={form.name} onChange={changeField} maxLength={100} placeholder="Intro to Programming" required />
            </label>
            <label>
              Instructor
              <input name="instructor" value={form.instructor} onChange={changeField} maxLength={100} />
            </label>
          </div>
          <div className="actions">
            <button type="submit">{busy ? 'Please wait...' : editingId ? 'Save Changes' : 'Add Course'}</button>
            {editingId && <button className="secondary" type="button" onClick={cancelEdit}>Cancel</button>}
          </div>
        </fieldset>
      </form>
      {loading ? <p role="status">Loading courses...</p> : (
        <>
          {courses.length === 0 && !error && <p>No courses have been added yet.</p>}
          <div className="course-list">
            {courses.map(course => (
              <article className="card course-row" key={course._id}>
                <div>
                  <h2>{course.code}: {course.name}</h2>
                  <p className="muted">{course.instructor || 'No instructor listed'}</p>
                </div>
                <div className="actions">
                  <button className="secondary" onClick={() => editCourse(course)} disabled={busy}>Edit<span className="sr-only"> {course.code}</span></button>
                  <button className="danger" onClick={() => deleteCourse(course)} disabled={busy}>Delete<span className="sr-only"> {course.code}</span></button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </>
  )
}

export default Courses
