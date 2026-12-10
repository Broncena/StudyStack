import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api, { getError } from './api'

const emptyResource = { title: '', courseName: '', category: '', description: '', content: '', url: '' }

function ResourceForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(emptyResource)
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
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
    }).catch(error => {
      if (active) setLoadError(getError(error))
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [id])

  function changeField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function saveResource(event) {
    event.preventDefault()
    const data = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value.trim()]))
    if (!data.title || !data.courseName || !data.category) {
      setError('Title, course, and category are required.')
      return
    }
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
    } catch (error) {
      setError(getError(error))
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
              {['Notes', 'Study Guide', 'Practice Problems', 'Helpful Link'].map(category => <option key={category} value={category} />)}
            </datalist>
            <label>
              Description
              <textarea name="description" value={form.description} onChange={changeField} rows={3} maxLength={1000} />
            </label>
            <label>
              Study material
              <textarea name="content" value={form.content} onChange={changeField} rows={8} />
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
