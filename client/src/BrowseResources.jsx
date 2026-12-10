import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { getError } from './api'
import { CATEGORIES, trimValues } from './helpers'

// what the filter boxes start as, and what they go back to when you hit Clear
const emptyFilters = { search: '', course: '', category: '' }

// the browse page: a search and filter form on top, then a card for every matching resource
function BrowseResources() {
  const [resources, setResources] = useState([])
  const [courses, setCourses] = useState([])
  // filters = what's typed in the boxes right now. query = what we last searched for.
  // keeping them separate means typing doesn't send a request until you hit Search
  const [filters, setFilters] = useState(emptyFilters)
  const [query, setQuery] = useState(emptyFilters)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // runs on the first load and again whenever the query changes.
  // it gets the matching resources, plus the course list for the course suggestions
  useEffect(() => {
    // active turns false if we leave the page mid request, so an old answer gets ignored
    let active = true
    Promise.all([
      api.get('/resources', { params: query }),
      api.get('/courses'),
    ]).then(([resourceResponse, courseResponse]) => {
      if (active) {
        setResources(resourceResponse.data)
        setCourses(courseResponse.data)
      }
    }).catch(requestError => {
      if (active) setError(getError(requestError))
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [query])

  // search button: trim what was typed and save it as the new query, which triggers the effect above
  function search(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    setQuery(trimValues(filters))
  }

  // clear button: empty the boxes and search again with no filters
  function clearFilters() {
    setFilters(emptyFilters)
    setError('')
    setLoading(true)
    setQuery({ ...emptyFilters })
  }

  // keeps the filters in step with typing. each input's name says which field changed
  function changeFilter(event) {
    setFilters({ ...filters, [event.target.name]: event.target.value })
  }

  return (
    <>
      <div className="page-heading">
        <h1>Browse Resources</h1>
        <Link className="button" to="/resources/new">Add Resource</Link>
      </div>
      {/* course and category suggest values as you type, but you can still type anything */}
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
          {CATEGORIES.map(category => <option key={category} value={category} />)}
        </datalist>
        <div className="actions">
          <button type="submit">Search</button>
          <button className="secondary" type="button" onClick={clearFilters}>Clear</button>
        </div>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      {/* one of three things shows below: the loading text, the results, or the "nothing found" box */}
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
                  {/* long descriptions get cut off at 160 characters on the card */}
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
