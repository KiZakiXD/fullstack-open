// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import App from './App'
import {
  useAnecdoteStore,
  useFilterStore,
  useNotificationStore,
} from './store'

const initialAnecdotes = [
  { id: '1', content: 'If it hurts, do it more often', votes: 0 },
  { id: '2', content: 'Premature optimization is the root of all evil.', votes: 0 },
]

const jsonResponse = (data) => ({
  ok: true,
  json: async () => data,
})

describe('App', () => {
  beforeEach(() => {
    useAnecdoteStore.setState({ anecdotes: [] })
    useFilterStore.setState({ filter: '' })
    useNotificationStore.getState().clearNotification()

    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, options = {}) => {
        if (options.method === 'POST') {
          const body = JSON.parse(options.body)
          return jsonResponse({ id: '3', ...body })
        }
        if (options.method === 'PUT') {
          return jsonResponse(JSON.parse(options.body))
        }
        return jsonResponse(initialAnecdotes)
      }),
    )
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  test('renders anecdotes fetched from the backend', async () => {
    render(<App />)
    expect(
      await screen.findByText('If it hurts, do it more often'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Premature optimization is the root of all evil.'),
    ).toBeInTheDocument()
  })

  test('voting increases votes and shows a notification', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('If it hurts, do it more often')

    await user.click(screen.getAllByText('vote')[0])

    expect(await screen.findByText(/has 1/)).toBeInTheDocument()
    expect(
      screen.getByText("you voted 'If it hurts, do it more often'"),
    ).toBeInTheDocument()
  })

  test('filter limits the visible anecdotes', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    await screen.findByText('If it hurts, do it more often')

    const filterInput = container.querySelectorAll('input')[0]
    await user.type(filterInput, 'hurts')

    expect(screen.getByText('If it hurts, do it more often')).toBeInTheDocument()
    expect(
      screen.queryByText('Premature optimization is the root of all evil.'),
    ).not.toBeInTheDocument()
  })

  test('a new anecdote can be created', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    await screen.findByText('If it hurts, do it more often')

    const input = container.querySelector('input[name="anecdote"]')
    await user.type(input, 'A new anecdote for testing')
    await user.click(screen.getByText('create'))

    expect(
      await screen.findByText('A new anecdote for testing'),
    ).toBeInTheDocument()
    expect(
      screen.getByText("you created 'A new anecdote for testing'"),
    ).toBeInTheDocument()
  })
})
