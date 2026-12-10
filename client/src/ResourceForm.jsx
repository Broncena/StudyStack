import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api, { getError } from './api'
import { CATEGORIES, STUDY_MATERIAL_MAX, trimValues } from './helpers'

// what the form starts as when adding a new resource
const emptyResource = { title: '', courseName: '', category: '', description: '', content: '', url: '' }

// one form for both adding and editing. if the address has an id we're editing, otherwise we're adding
function ResourceForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(emptyResource)
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  // loadError is for problems getting the page ready. error is for problems saving
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  // gets the course list for the suggestions, and when editing also gets the resource to fill the form with
  useEffect(() => {
    // active turns false if we leave the page mid request, so an old answer gets ignored
    let active = true
    Promise.all([
      api.get('/courses'),
      id ? api.get(`/resources/${id}`) : Promise.resolve(null),
    ]).then(([courseResponse, resourceResponse]) => {
      if (active) {
        setCourses(courseResponse.data)
        if (resourceResponse) {
          const resource = resourceResponse.data
          setForm(Object.fromEntries(Object.keys(emptyResource).map(key => [key, resource[key] || ''])))
        }
      }
    }).catch(requestError => {
      if (active) setLoadError(getError(requestError))
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [id])

  // keeps the form in step with typing. each input's name says which field changed
  function changeField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  // submit: checks the required fields and the link, then sends a PUT (editing) or a POST (adding).
  // on success it goes to that resource's page
  async function saveResource(event) {
    event.preventDefault()
    const data = trimValues(form)
    if (!data.title || !data.courseName || !data.category) {
      setError('Title, course, and category are required.')
      return
    }
    // the link is optional, but if there is one it has to be a real http or https address
    if (data.url) {
      try {
        const url = new URL(data.url)
        if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Invalid URL')
      } catch {
        setError('Enter a valid link starting with http:// or https://.')
        return
      }
    }
    setSaving(true)
    setError('')
    try {
      const response = id ? await api.put(`/resources/${id}`, data) : await api.post('/resources', data)
      navigate(`/resources/${response.data._id}`)
    } catch (requestError) {
      setError(getError(requestError))
      setSaving(false)
    }
  }

  return (
    <>
      <h1>{id ? 'Edit Resource' : 'Add Resource'}</h1>
      <p>Share notes, practice problems, a study guide, or a helpful link.</p>
      {loading && <p role="status">Loading form...</p>}
      {loadError && <p className="error" role="alert">{loadError} <Link to="/resources">Back to resources</Link></p>}
      {!loading && !loadError && (
        <form className="panel resource-form" onSubmit={saveResource}>
          <p className="muted">Fields marked * are required.</p>
          {error && <p className="error" role="alert">{error}</p>}
          {/* the fieldset locks every input and button inside it while the save is in flight */}
          <fieldset disabled={saving}>
            <label>
              Title *
              <input name="title" value={form.title} onChange={changeField} maxLength={120} required />
            </label>
            <label>
              Course *
              <input name="courseName" list="resource-courses" value={form.courseName} onChange={changeField} maxLength={100} required />
              <small>Choose an existing course or enter a course name.</small>
            </label>
            <datalist id="resource-courses">
              {courses.map(course => <option key={course._id} value={course.name}>{course.code}</option>)}
            </datalist>
            <label>
              Category *
              <input name="category" list="resource-categories" value={form.category} onChange={changeField} maxLength={60} required />
            </label>
            <datalist id="resource-categories">
              {CATEGORIES.map(category => <option key={category} value={category} />)}
            </datalist>
            <label>
              Description
              <textarea name="description" value={form.description} onChange={changeField} rows={3} maxLength={1000} />
            </label>
            <label>
              Study material
              <textarea name="content" value={form.content} onChange={changeField} rows={8} maxLength={STUDY_MATERIAL_MAX} />
              <small>Up to {STUDY_MATERIAL_MAX.toLocaleString()} characters.</small>
            </label>
            <label>
              Resource link
              <input type="url" name="url" value={form.url} onChange={changeField} placeholder="https://example.com" />
            </label>
            <div className="actions">
              <button type="submit">{saving ? 'Saving...' : 'Save Resource'}</button>
              {!saving && <Link to={id ? `/resources/${id}` : '/resources'}>Cancel</Link>}
            </div>
          </fieldset>
        </form>
      )}
    </>
  )
}

export default ResourceForm
