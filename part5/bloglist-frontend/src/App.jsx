import { useState, useEffect } from 'react'
import { Routes, Route, Link, useNavigate, useMatch } from 'react-router-dom'
import styled from 'styled-components'
import Blog from './components/Blog'
import BlogForm from './components/BlogForm'
import LoginForm from './components/LoginForm'
import Notification from './components/Notification'
import blogService from './services/blogs'
import loginService from './services/login'

const Page = styled.div`
  padding: 1em;
  background: papayawhip;
  min-height: 100vh;
`

const Navigation = styled.div`
  background: BurlyWood;
  padding: 1em;
  display: flex;
  gap: 1em;
  align-items: center;
`

const NavLink = styled(Link)`
  color: black;
  text-decoration: none;
  font-weight: bold;
`

const Button = styled.button`
  background: Bisque;
  font-size: 1em;
  padding: 0.25em 1em;
  border: 2px solid Chocolate;
  border-radius: 3px;
`

const BlogItem = styled.div`
  padding-top: 10px;
  padding-left: 2px;
  border: solid;
  border-width: 1px;
  margin-bottom: 5px;
  background: white;
`

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [notification, setNotification] = useState({
    message: null,
    type: 'success',
  })
  const navigate = useNavigate()

  const notify = (message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => {
      setNotification({ message: null, type: 'success' })
    }, 5000)
  }

  useEffect(() => {
    blogService.getAll().then((initialBlogs) => setBlogs(initialBlogs))
  }, [])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogappUser')
    if (loggedUserJSON) {
      const loggedUser = JSON.parse(loggedUserJSON)
      setUser(loggedUser)
      blogService.setToken(loggedUser.token)
    }
  }, [])

  const handleLogin = async (event) => {
    event.preventDefault()
    try {
      const loggedUser = await loginService.login({ username, password })
      window.localStorage.setItem(
        'loggedBlogappUser',
        JSON.stringify(loggedUser)
      )
      blogService.setToken(loggedUser.token)
      setUser(loggedUser)
      setUsername('')
      setPassword('')
      navigate('/')
    } catch {
      notify('wrong username or password', 'error')
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogappUser')
    blogService.setToken(null)
    setUser(null)
    navigate('/')
  }

  const addBlog = async (blogObject) => {
    try {
      const returnedBlog = await blogService.create(blogObject)
      setBlogs(blogs.concat(returnedBlog))
      notify(
        `a new blog ${returnedBlog.title} by ${returnedBlog.author} added`
      )
      navigate('/')
    } catch {
      notify('creating a blog failed', 'error')
    }
  }

  const likeBlog = async (blog) => {
    const updatedBlog = await blogService.update(blog.id, {
      ...blog,
      user: blog.user ? blog.user.id : undefined,
      likes: blog.likes + 1,
    })
    const blogWithUser = { ...updatedBlog, user: blog.user }
    setBlogs(blogs.map((b) => (b.id === blog.id ? blogWithUser : b)))
  }

  const deleteBlog = async (blog) => {
    if (window.confirm(`Remove blog ${blog.title} by ${blog.author}?`)) {
      await blogService.remove(blog.id)
      setBlogs(blogs.filter((b) => b.id !== blog.id))
      notify(`blog ${blog.title} removed`)
      navigate('/')
    }
  }

  const match = useMatch('/blogs/:id')
  const blog = match ? blogs.find((b) => b.id === match.params.id) : null
  const sortedBlogs = [...blogs].sort((a, b) => b.likes - a.likes)

  return (
    <Page>
      <Navigation>
        <NavLink to="/">blogs</NavLink>
        {user ? (
          <>
            <NavLink to="/create">create new</NavLink>
            <span>{user.name} logged in</span>
            <Button onClick={handleLogout}>logout</Button>
          </>
        ) : (
          <NavLink to="/login">login</NavLink>
        )}
      </Navigation>

      <h2>blog app</h2>
      <Notification message={notification.message} type={notification.type} />

      <Routes>
        <Route
          path="/"
          element={
            <div>
              {sortedBlogs.map((blog) => (
                <BlogItem key={blog.id} className="blog">
                  <Link to={`/blogs/${blog.id}`}>
                    {blog.title} {blog.author}
                  </Link>
                </BlogItem>
              ))}
            </div>
          }
        />
        <Route
          path="/login"
          element={
            <LoginForm
              handleSubmit={handleLogin}
              username={username}
              password={password}
              setUsername={setUsername}
              setPassword={setPassword}
            />
          }
        />
        <Route
          path="/create"
          element={
            user ? (
              <BlogForm createBlog={addBlog} />
            ) : (
              <p>you need to log in to create a blog</p>
            )
          }
        />
        <Route
          path="/blogs/:id"
          element={
            <Blog
              blog={blog}
              user={user}
              likeBlog={likeBlog}
              deleteBlog={deleteBlog}
            />
          }
        />
      </Routes>
    </Page>
  )
}

export default App
