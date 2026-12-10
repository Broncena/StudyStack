import { Link } from 'react-router-dom'

// the landing page. nothing loads here, it just explains the app and links to the main pages
function Home() {
  return (
    <>
      <section className="intro">
        <h1>Study resources in one place.</h1>
        <p>Share notes, study guides, practice problems, and helpful links for class.</p>
        <div className="actions">
          <Link className="button" to="/resources">Browse Resources</Link>
          <Link className="button secondary" to="/resources/new">Add a Resource</Link>
        </div>
      </section>
      <div className="cards">
        <section className="card">
          <h2>Find materials</h2>
          <p>Search resources by keyword, course, or category.</p>
        </section>
        <section className="card">
          <h2>Share resources</h2>
          <p>Add study materials and update them as needed.</p>
        </section>
        <section className="card">
          <h2>Manage courses</h2>
          <p>Keep a list of course names, codes, and instructors.</p>
          <Link to="/courses">View courses</Link>
        </section>
      </div>
    </>
  )
}

export default Home
