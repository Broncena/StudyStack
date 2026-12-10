import { BrowserRouter, Link, NavLink, Route, Routes } from 'react-router-dom'
import Home from './Home'
import BrowseResources from './BrowseResources'
import ResourceDetails from './ResourceDetails'
import ResourceForm from './ResourceForm'
import Courses from './Courses'
import './App.css'

// the frame around every page (header, nav, footer) plus the list of routes.
// React Router swaps the page inside <main> based on the address bar
function App() {
  return (
    <BrowserRouter>
      {/* lets keyboard users jump past the nav straight to the page content */}
      <a className="skip-link" href="#main">Skip to content</a>
      <header>
        <div className="header-content">
          <Link className="brand" to="/">StudyStack</Link>
          <nav aria-label="Main navigation">
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/resources" end>Browse Resources</NavLink>
            <NavLink to="/resources/new">Add Resource</NavLink>
            <NavLink to="/courses">Courses</NavLink>
          </nav>
        </div>
      </header>
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/resources" element={<BrowseResources />} />
          {/* add and edit share one form component. the different keys make React start a fresh form when you switch between them */}
          <Route path="/resources/new" element={<ResourceForm key="new" />} />
          <Route path="/resources/:id" element={<ResourceDetails />} />
          <Route path="/resources/:id/edit" element={<ResourceForm key="edit" />} />
          <Route path="/courses" element={<Courses />} />
          {/* anything that doesn't match above lands here */}
          <Route path="*" element={<><h1>Page not found</h1><Link to="/">Back to home</Link></>} />
        </Routes>
      </main>
      <footer>StudyStack · Course Resource Sharing</footer>
    </BrowserRouter>
  )
}

export default App
