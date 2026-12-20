import { useEffect, useRef, useState } from 'react'
import {
  Link,
  Navigate,
  Route,
  Routes,
  useMatch,
  useNavigate,
} from 'react-router-dom'
import blogService from './services/blogs'
import loginService from './services/login'
import {
  useBlogStore,
  useNotificationStore,
  useUserStore,
  useUsersStore,
} from './store'

const Notification = () => {
  const notification = useNotificationStore((state) => state.notification)
  if (!notification) {
    return null
  }
  return (
    <div className={`notification ${notification.type}`}>
      {notification.message}
    </div>
  )
}

const LoginForm = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const setUser = useUserStore((state) => state.setUser)
  const setNotification = useNotificationStore(
    (state) => state.setNotification,
  )
  const navigate = useNavigate()

  const handleLogin = async (event) => {
    event.preventDefault()
    try {
      const user = await loginService.login({ username, password })
      window.localStorage.setItem('loggedBlogappUser', JSON.stringify(user))
      blogService.setToken(user.token)
      setUser(user)
      setUsername('')
      setPassword('')
      navigate('/')
    } catch (error) {
      setNotification('wrong username or password', 'error')
    }
  }

  return (
    <div>
      <h2>log in to application</h2>
      <form onSubmit={handleLogin}>
        <div>
          username
          <input
            type="text"
            value={username}
            name="Username"
            onChange={({ target }) => setUsername(target.value)}
          />
        </div>
        <div>
          password
          <input
            type="password"
            value={password}
            name="Password"
            onChange={({ target }) => setPassword(target.value)}
          />
        </div>
        <button type="submit">login</button>
      </form>
    </div>
  )
}

const BlogForm = () => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')
  const [visible, setVisible] = useState(false)
  const createBlog = useBlogStore((state) => state.createBlog)
  const setNotification = useNotificationStore(
    (state) => state.setNotification,
  )

  const addBlog = async (event) => {
    event.preventDefault()
    try {
      const createdBlog = await createBlog({ title, author, url })
      setNotification(
        `a new blog ${createdBlog.title} by ${createdBlog.author} added`,
      )
      setTitle('')
      setAuthor('')
      setUrl('')
      setVisible(false)
    } catch (error) {
      setNotification('failed to create blog', 'error')
    }
  }

  if (!visible) {
    return <button onClick={() => setVisible(true)}>new blog</button>
  }

  return (
    <div>
      <h2>create new</h2>
      <form onSubmit={addBlog}>
        <div>
          title:
          <input
            type="text"
            value={title}
            name="Title"
            onChange={({ target }) => setTitle(target.value)}
          />
        </div>
        <div>
          author:
          <input
            type="text"
            value={author}
            name="Author"
            onChange={({ target }) => setAuthor(target.value)}
          />
        </div>
        <div>
          url:
          <input
            type="text"
            value={url}
            name="Url"
            onChange={({ target }) => setUrl(target.value)}
          />
        </div>
        <button type="submit">create</button>
      </form>
      <button onClick={() => setVisible(false)}>cancel</button>
    </div>
  )
}

const BlogList = () => {
  const blogs = useBlogStore((state) => state.blogs)
  const sortedBlogs = [...blogs].sort((a, b) => b.likes - a.likes)

  return (
    <div>
      <h2>blogs</h2>
      <BlogForm />
      {sortedBlogs.map((blog) => (
        <div className="blog" key={blog.id}>
          <Link to={`/blogs/${blog.id}`}>
            {blog.title} {blog.author}
          </Link>
        </div>
      ))}
    </div>
  )
}

const Users = () => {
  const users = useUsersStore((state) => state.users)

  return (
    <div>
      <h2>Users</h2>
      <table>
        <thead>
          <tr>
            <th></th>
            <th>blogs created</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>
                <Link to={`/users/${user.id}`}>{user.name}</Link>
              </td>
              <td>{user.blogs.length}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const User = ({ user }) => {
  if (!user) {
    return null
  }

  return (
    <div>
      <h2>{user.name}</h2>
      <h3>added blogs</h3>
      <ul>
        {user.blogs.map((blog) => (
          <li key={blog.id}>
            <Link to={`/blogs/${blog.id}`}>{blog.title}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

const BlogView = ({ blog }) => {
  const [comment, setComment] = useState('')
  const user = useUserStore((state) => state.user)
  const likeBlog = useBlogStore((state) => state.likeBlog)
  const removeBlog = useBlogStore((state) => state.removeBlog)
  const addComment = useBlogStore((state) => state.addComment)
  const setNotification = useNotificationStore(
    (state) => state.setNotification,
  )
  const navigate = useNavigate()

  if (!blog) {
    return null
  }

  const handleLike = async () => {
    await likeBlog(blog)
  }

  const handleRemove = async () => {
    if (window.confirm(`Remove blog ${blog.title} by ${blog.author}?`)) {
      await removeBlog(blog.id)
      setNotification(`blog ${blog.title} removed`)
      navigate('/')
    }
  }

  const handleComment = async (event) => {
    event.preventDefault()
    await addComment(blog.id, comment)
    setComment('')
  }

  const ownBlog = blog.user && user && blog.user.username === user.username

  return (
    <div>
      <h2>
        {blog.title} {blog.author}
      </h2>
      <div>
        <a href={blog.url}>{blog.url}</a>
      </div>
      <div>
        {blog.likes} likes <button onClick={handleLike}>like</button>
      </div>
      <div>added by {blog.user ? blog.user.name : 'unknown'}</div>
      {ownBlog && <button onClick={handleRemove}>remove</button>}
      <h3>comments</h3>
      <form onSubmit={handleComment}>
        <input
          type="text"
          value={comment}
          onChange={({ target }) => setComment(target.value)}
        />
        <button type="submit">add comment</button>
      </form>
      <ul>
        {(blog.comments || []).map((commentText, index) => (
          <li key={index}>{commentText}</li>
        ))}
      </ul>
    </div>
  )
}

const Navigation = () => {
  const user = useUserStore((state) => state.user)
  const logout = useUserStore((state) => state.logout)
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="navigation">
      <Link to="/">blogs</Link>
      <Link to="/users">users</Link>
      {user ? (
        <span>
          {user.name} logged in <button onClick={handleLogout}>logout</button>
        </span>
      ) : (
        <Link to="/login">login</Link>
      )}
    </div>
  )
}

const App = () => {
  const user = useUserStore((state) => state.user)
  const setUser = useUserStore((state) => state.setUser)
  const blogs = useBlogStore((state) => state.blogs)
  const initializeBlogs = useBlogStore((state) => state.initializeBlogs)
  const users = useUsersStore((state) => state.users)
  const initializeUsers = useUsersStore((state) => state.initializeUsers)

  useEffect(() => {
    initializeBlogs()
    initializeUsers()
  }, [initializeBlogs, initializeUsers])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogappUser')
    if (loggedUserJSON) {
      const loggedUser = JSON.parse(loggedUserJSON)
      setUser(loggedUser)
      blogService.setToken(loggedUser.token)
    }
  }, [setUser])

  const userMatch = useMatch('/users/:id')
  const matchedUser = userMatch
    ? users.find((u) => u.id === userMatch.params.id)
    : null

  const blogMatch = useMatch('/blogs/:id')
  const matchedBlog = blogMatch
    ? blogs.find((b) => b.id === blogMatch.params.id)
    : null

  return (
    <div className="container">
      <Navigation />
      <Notification />
      <h1>blog app</h1>
      <Routes>
        <Route
          path="/"
          element={user ? <BlogList /> : <Navigate replace to="/login" />}
        />
        <Route path="/login" element={<LoginForm />} />
        <Route
          path="/users"
          element={user ? <Users /> : <Navigate replace to="/login" />}
        />
        <Route
          path="/users/:id"
          element={
            user ? <User user={matchedUser} /> : <Navigate replace to="/login" />
          }
        />
        <Route
          path="/blogs/:id"
          element={
            user ? (
              <BlogView blog={matchedBlog} />
            ) : (
              <Navigate replace to="/login" />
            )
          }
        />
      </Routes>
    </div>
  )
}

export default App
