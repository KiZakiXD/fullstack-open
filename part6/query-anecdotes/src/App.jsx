import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  useNotificationDispatch,
  useNotificationValue,
} from './NotificationContext'
import anecdoteService from './services/anecdotes'

const Notification = () => {
  const notification = useNotificationValue()

  if (!notification) {
    return null
  }

  const style = {
    border: 'solid',
    padding: 10,
    borderWidth: 1,
    marginBottom: 10,
  }

  return <div style={style}>{notification}</div>
}

const AnecdoteForm = () => {
  const queryClient = useQueryClient()
  const showNotification = useNotificationDispatch()

  const newAnecdoteMutation = useMutation({
    mutationFn: anecdoteService.createNew,
    onSuccess: (createdAnecdote) => {
      queryClient.invalidateQueries({ queryKey: ['anecdotes'] })
      showNotification(`you created '${createdAnecdote.content}'`)
    },
    onError: () => {
      showNotification('anecdote must have at least 5 characters')
    },
  })

  const createAnecdote = (event) => {
    event.preventDefault()
    const content = event.target.anecdote.value
    if (content.length < 5) {
      showNotification('anecdote must have at least 5 characters')
      return
    }
    event.target.anecdote.value = ''
    newAnecdoteMutation.mutate(content)
  }

  return (
    <div>
      <h3>create new</h3>
      <form onSubmit={createAnecdote}>
        <input name="anecdote" />
        <button type="submit">create</button>
      </form>
    </div>
  )
}

const AnecdoteList = ({ anecdotes }) => {
  const queryClient = useQueryClient()
  const showNotification = useNotificationDispatch()

  const voteMutation = useMutation({
    mutationFn: (anecdote) =>
      anecdoteService.update({ ...anecdote, votes: anecdote.votes + 1 }),
    onSuccess: (updatedAnecdote) => {
      queryClient.invalidateQueries({ queryKey: ['anecdotes'] })
      showNotification(`you voted '${updatedAnecdote.content}'`)
    },
  })

  const sortedAnecdotes = [...anecdotes].sort((a, b) => b.votes - a.votes)

  return (
    <div>
      {sortedAnecdotes.map((anecdote) => (
        <div key={anecdote.id}>
          <div>{anecdote.content}</div>
          <div>
            has {anecdote.votes}{' '}
            <button onClick={() => voteMutation.mutate(anecdote)}>vote</button>
          </div>
        </div>
      ))}
    </div>
  )
}

const App = () => {
  const result = useQuery({
    queryKey: ['anecdotes'],
    queryFn: anecdoteService.getAll,
    retry: 1,
  })

  if (result.isLoading) {
    return <div>loading data...</div>
  }

  if (result.isError) {
    return <div>anecdote service not available due to problems in server</div>
  }

  return (
    <div>
      <h3>Anecdote app</h3>
      <Notification />
      <AnecdoteForm />
      <AnecdoteList anecdotes={result.data} />
    </div>
  )
}

export default App
