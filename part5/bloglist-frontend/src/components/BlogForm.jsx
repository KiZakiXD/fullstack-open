import { useState } from 'react'
import styled from 'styled-components'

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 420px;
`

const Input = styled.input`
  padding: 6px;
  width: 100%;
`

const Button = styled.button`
  background: Bisque;
  font-size: 1em;
  padding: 0.25em 1em;
  border: 2px solid Chocolate;
  border-radius: 3px;
  align-self: flex-start;
`

const BlogForm = ({ createBlog }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')

  const addBlog = (event) => {
    event.preventDefault()
    createBlog({ title, author, url })
    setTitle('')
    setAuthor('')
    setUrl('')
  }

  return (
    <div>
      <h2>create new</h2>
      <Form onSubmit={addBlog}>
        <div>
          <label htmlFor="title">title</label>{' '}
          <Input
            id="title"
            type="text"
            value={title}
            name="Title"
            placeholder="write blog title here"
            onChange={({ target }) => setTitle(target.value)}
          />
        </div>
        <div>
          <label htmlFor="author">author</label>{' '}
          <Input
            id="author"
            type="text"
            value={author}
            name="Author"
            placeholder="write blog author here"
            onChange={({ target }) => setAuthor(target.value)}
          />
        </div>
        <div>
          <label htmlFor="url">url</label>{' '}
          <Input
            id="url"
            type="text"
            value={url}
            name="Url"
            placeholder="write blog url here"
            onChange={({ target }) => setUrl(target.value)}
          />
        </div>
        <Button type="submit">create</Button>
      </Form>
    </div>
  )
}

export default BlogForm
