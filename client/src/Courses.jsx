import { useEffect, useState } from 'react'
import api, { getError } from './api'
import { trimValues } from './helpers'

// what the add/edit course form starts as, and goes back to after saving or cancelling
const emptyCourse = { code: '', name: '', instructor: '' }

// the courses page: a form to add or edit a course on top, and the list of all courses below it
function Courses() {
  const [courses, setCourses] = useState([])
  const [form, setForm] = useState(emptyCourse)
  // editingId is null when the form is adding a new course, or the course's _id when editing one
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  // busy is true while a save or delete request is in flight, which disables the form and buttons
  const [busy, setBusy] = useState(false)

  // loads the course list once, when the page first opens
  useEffect(() => {
    // active turns false if we leave the page mid request, so an old answer gets ignored
    let active = true
    api.get('/courses').then(response => {
      if (active) setCourses(response.data)
    }).catch(requestError => {
      if (active) setError(getError(requestError))
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [])

  // keeps the form in step with typing. each input's name says which field changed
  function changeField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  // edit button: fills the form with that course and jumps the cursor into it
  function editCourse(course) {
    setEditingId(course._id)
    setForm({ code: course.code, name: course.name, instructor: course.instructor || '' })
    setError('')
    setMessage('')
    document.getElementById('course-code').focus()
  }

  // cancel button: back to an empty add form
  function cancelEdit() {
    setEditingId(null)
    setForm(emptyCourse)
    setError('')
  }

  // what the submit button says right now: busy, saving an existing course, or adding a new one
  function getSubmitLabel() {
    if (busy) {
      return 'Please wait...'
    }
    if (editingId) {
      return 'Save Changes'
    }
    return 'Add Course'
  }

  // submit: checks the required fields, then sends a PUT (editing) or a POST (adding)
  // and updates the list on screen with the answer, so we don't need to reload it
  async function saveCourse(event) {
    event.preventDefault()
    const data = trimValues(form)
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
    } catch (requestError) {
      setError(getError(requestError))
    } finally {
      setBusy(false)
    }
  }

  // delete button: asks first, then removes the course from the server and from the list on screen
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
    } catch (requestError) {
      setError(getError(requestError))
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
      {/* the fieldset locks every input and button inside it while something is loading or saving */}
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
            <button type="submit">{getSubmitLabel()}</button>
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
                {/* the hidden text after Edit and Delete tells screen reader users which course the button is for */}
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
