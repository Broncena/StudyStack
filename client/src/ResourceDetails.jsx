import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api, { getError } from './api'

function ResourceDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [resource, setResource] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let active = true
    api.get(`/resources/${id}`).then(response => {
      if (active) setResource(response.data)
    }).catch(error => {
      if (active) setError(getError(error))
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [id])

  async function deleteResource() {
    if (!window.confirm(`Delete "${resource.title}"? This cannot be undone.`)) return
    setDeleting(true)
    setError('')
    try {
      await api.delete(`/resources/${id}`)
      navigate('/resources')
    } catch (error) {
      setError(getError(error))
      setDeleting(false)
    }
  }

  return (
    <>
      <Link to="/resources">Back to resources</Link>
      {error && <p className="error" role="alert">{error}</p>}
      {loading && <p role="status">Loading resource...</p>}
      {!loading && resource && (
        <article className="panel resource-details">
          <span className="tag">{resource.category}</span>
          <h1>{resource.title}</h1>
          <p><strong>Course:</strong> {resource.courseName}</p>
          <p className="muted">Added {new Date(resource.submittedAt).toLocaleDateString()}</p>
          {resource.description && <><h2>Description</h2><p className="resource-text">{resource.description}</p></>}
          {resource.content && <><h2>Study material</h2><p className="resource-text">{resource.content}</p></>}
          {resource.url && /^https?:\/\//i.test(resource.url) && (
            <p><a href={resource.url} target="_blank" rel="noopener noreferrer">Open resource link (new tab)</a></p>
          )}
          {!resource.content && !resource.url && <p className="muted">No study material or link has been added yet.</p>}
          <div className="actions">
            {!deleting && <Link className="button" to={`/resources/${id}/edit`}>Edit Resource</Link>}
            <button className="danger" onClick={deleteResource} disabled={deleting}>{deleting ? 'Deleting...' : 'Delete Resource'}</button>
          </div>
        </article>
      )}
    </>
  )
}

export default ResourceDetails
