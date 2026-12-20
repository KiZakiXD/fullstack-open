import { useEffect } from 'react'
import {
  useAnecdoteStore,
  useFilterStore,
  useNotificationStore,
} from './store'

const Notification = () => {
  const message = useNotificationStore((state) => state.message)

  if (!message) {
    return null
  }

  const style = {
    border: 'solid',
    padding: 10,
    borderWidth: 1,
  }

  return <div style={style}>{message}</div>
}

const Filter = () => {
  const filter = useFilterStore((state) => state.filter)
  const setFilter = useFilterStore((state) => state.setFilter)

  return (
    <div>
      filter{' '}
      <input
        value={filter}
        onChange={(event) => setFilter(event.target.value)}
      />
    </div>
  )
}

const AnecdoteList = () => {
  const anecdotes = useAnecdoteStore((state) => state.anecdotes)
  const vote = useAnecdoteStore((state) => state.vote)
  const filter = useFilterStore((state) => state.filter)

  const visibleAnecdotes = anecdotes
    .filter((anecdote) =>
      anecdote.content.toLowerCase().includes(filter.toLowerCase()),
    )
    .sort((a, b) => b.votes - a.votes)

  return (
    <div>
      {visibleAnecdotes.map((anecdote) => (
        <div key={anecdote.id}>
          <div>{anecdote.content}</div>
          <div>
            has {anecdote.votes}{' '}
            <button onClick={() => vote(anecdote.id)}>vote</button>
          </div>
        </div>
      ))}
    </div>
  )
}

const AnecdoteForm = () => {
  const addAnecdote = useAnecdoteStore((state) => state.addAnecdote)

  const createAnecdote = async (event) => {
    event.preventDefault()
    const content = event.target.anecdote.value
    event.target.anecdote.value = ''
    await addAnecdote(content)
  }

  return (
    <div>
      <h2>create new</h2>
      <form onSubmit={createAnecdote}>
        <div>
          <input name="anecdote" />
        </div>
        <button type="submit">create</button>
      </form>
    </div>
  )
}

const App = () => {
  const initializeAnecdotes = useAnecdoteStore(
    (state) => state.initializeAnecdotes,
  )

  useEffect(() => {
    initializeAnecdotes()
  }, [initializeAnecdotes])

  return (
    <div>
      <h2>Anecdotes</h2>
      <Notification />
      <Filter />
      <AnecdoteList />
      <AnecdoteForm />
    </div>
  )
}

export default App
