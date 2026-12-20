import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { test, expect, vi } from 'vitest'
import Blog from './Blog'

const blog = {
  id: '1',
  title: 'Component testing is done with react-testing-library',
  author: 'Matti Luukkainen',
  url: 'https://example.com/component-testing',
  likes: 5,
  user: {
    id: 'u1',
    username: 'mluukkai',
    name: 'Matti Luukkainen',
  },
}

const creator = { username: 'mluukkai', name: 'Matti Luukkainen' }
const otherUser = { username: 'hellas', name: 'Arto Hellas' }

test('renders blog information and likes without buttons for unauthenticated user', () => {
  render(<Blog blog={blog} user={null} likeBlog={() => {}} deleteBlog={() => {}} />)

  expect(
    screen.getByText(
      'Component testing is done with react-testing-library Matti Luukkainen'
    )
  ).toBeDefined()
  expect(screen.getByText('https://example.com/component-testing')).toBeDefined()
  expect(screen.getByText(/likes 5/)).toBeDefined()
  expect(screen.queryByText('like')).toBeNull()
  expect(screen.queryByText('remove')).toBeNull()
})

test('authenticated non-creator sees only the like button', () => {
  render(
    <Blog blog={blog} user={otherUser} likeBlog={() => {}} deleteBlog={() => {}} />
  )

  expect(screen.getByText('like')).toBeDefined()
  expect(screen.queryByText('remove')).toBeNull()
})

test('creator sees like and remove buttons', () => {
  render(
    <Blog blog={blog} user={creator} likeBlog={() => {}} deleteBlog={() => {}} />
  )

  expect(screen.getByText('like')).toBeDefined()
  expect(screen.getByText('remove')).toBeDefined()
})

test('clicking like twice calls the handler twice', async () => {
  const likeBlog = vi.fn()
  const user = userEvent.setup()

  render(
    <Blog blog={blog} user={creator} likeBlog={likeBlog} deleteBlog={() => {}} />
  )

  const button = screen.getByText('like')
  await user.click(button)
  await user.click(button)

  expect(likeBlog.mock.calls).toHaveLength(2)
})
