import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { getError } from './api'

const emptyFilters = { search: '', course: '', category: '' }

function BrowseResources() {
  const [resources, setResources] = useState([])
  const [courses, setCourses] = useState([])
  const [filters, setFilters] = useState(emptyFilters)
  const [query, setQuery] = useState(emptyFilters)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([
      api.get('/resources', { params: query }),
      api.get('/courses'),
    ]).then(([resourceResponse, courseResponse]) => {
      if (active) {
        setResources(resourceResponse.data)
        setCourses(courseResponse.data)
      }
    }).catch(error => {
      if (active) setError(getError(error))
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [query])

  function search(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    setQuery(Object.fromEntries(Object.entries(filters).map(([key, value]) => [key, value.trim()])))
  }

  function clearFilters() {
    setFilters(emptyFilters)
    setError('')
    setLoading(true)
    setQuery({ ...emptyFilters })
  }

  function changeFilter(event) {
    setFilters({ ...filters, [event.target.name]: event.target.value })
  }

  return (
    <>
      <div className="page-heading">
        <h1>Browse Resources</h1>
        <Link className="button" to="/resources/new">Add Resource</Link>
      </div>
      <form className="panel filters" onSubmit={search}>
        <label>
          Search
          <input name="search" value={filters.search} onChange={changeFilter} placeholder="Search study materials" />
        </label>
        <label>
          Course
          <input name="course" list="filter-courses" value={filters.course} onChange={changeFilter} placeholder="All courses" />
        </label>
        <datalist id="filter-courses">
          {courses.map(course => <option key={course._id} value={course.name}>{course.code}</option>)}
        </datalist>
        <label>
          Category
          <input name="category" list="filter-categories" value={filters.category} onChange={changeFilter} placeholder="All categories" />
        </label>
        <datalist id="filter-categories">
          {['Notes', 'Study Guide', 'Practice Problems', 'Helpful Link'].map(category => <option key={category} value={category} />)}
        </datalist>
        <div className="actions">
          <button type="submit">Search</button>
          <button className="secondary" type="button" onClick={clearFilters}>Clear</button>
        </div>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      {loading ? <p role="status">Loading resources...</p> : !error && (
        <>
          <p className="muted" role="status">{resources.length} resource{resources.length === 1 ? '' : 's'} found</p>
          {resources.length === 0 ? (
            <div className="panel">
              <p>No resources found. Try a different search or add a resource.</p>
            </div>
          ) : (
            <div className="cards">
              {resources.map(resource => (
                <article className="card" key={resource._id}>
                  <span className="tag">{resource.category}</span>
                  <h2><Link to={`/resources/${resource._id}`}>{resource.title}</Link></h2>
                  <p className="muted">{resource.courseName}</p>
                  {resource.description && <p>{resource.description.length > 160 ? `${resource.description.slice(0, 160)}...` : resource.description}</p>}
                  <Link to={`/resources/${resource._id}`}>View resource</Link>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </>
  )
}

export default BrowseResources
