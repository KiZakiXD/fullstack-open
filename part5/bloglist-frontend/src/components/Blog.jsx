import styled from 'styled-components'

const Button = styled.button`
  background: Bisque;
  font-size: 1em;
  padding: 0.25em 1em;
  border: 2px solid Chocolate;
  border-radius: 3px;
  margin-right: 8px;
`

const Blog = ({ blog, user, likeBlog, deleteBlog }) => {
  if (!blog) {
    return null
  }

  const isCreator =
    user && blog.user && user.username === blog.user.username

  return (
    <div className="blog">
      <h2>
        {blog.title} {blog.author}
      </h2>
      <div>
        <a href={blog.url}>{blog.url}</a>
      </div>
      <div>
        likes {blog.likes}{' '}
        {user && <Button onClick={() => likeBlog(blog)}>like</Button>}
      </div>
      <div>added by {blog.user ? blog.user.name : 'unknown'}</div>
      {isCreator && (
        <Button onClick={() => deleteBlog(blog)}>remove</Button>
      )}
    </div>
  )
}

export default Blog
