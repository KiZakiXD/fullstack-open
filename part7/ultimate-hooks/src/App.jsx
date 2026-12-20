import { useAnecdotes, useField, useResource } from './hooks'

const App = () => {
  const { reset: resetName, ...name } = useField('text')
  const { reset: resetBorn, ...born } = useField('date')
  const { reset: resetHeight, ...height } = useField('number')
  const { reset: resetCountry, ...country } = useField('text')
  const { reset: resetCapital, ...capital } = useField('text')
  const { reset: resetPopulation, ...population } = useField('number')
  const { reset: resetNote, ...note } = useField('text')
  const { reset: resetAnecdote, ...anecdote } = useField('text')

  const [notes, noteService] = useResource('http://localhost:3005/notes')
  const [anecdotes, anecdoteService] = useAnecdotes()

  const handlePersonSubmit = (event) => {
    event.preventDefault()
    console.log(name.value, born.value, height.value)
    resetName()
    resetBorn()
    resetHeight()
  }

  const handleCountrySubmit = (event) => {
    event.preventDefault()
    console.log(country.value, capital.value, population.value)
    resetCountry()
    resetCapital()
    resetPopulation()
  }

  const handleNoteSubmit = async (event) => {
    event.preventDefault()
    await noteService.create({ content: note.value })
    resetNote()
  }

  const handleAnecdoteSubmit = async (event) => {
    event.preventDefault()
    await anecdoteService.create({ content: anecdote.value, votes: 0 })
    resetAnecdote()
  }

  const vote = async (anecdoteToVote) => {
    await anecdoteService.update({
      ...anecdoteToVote,
      votes: anecdoteToVote.votes + 1,
    })
  }

  return (
    <div>
      <form onSubmit={handlePersonSubmit}>
        name <input {...name} /> <br />
        birthdate <input {...born} /> <br />
        height <input {...height} /> <br />
        <button>submit</button>
      </form>
      <form onSubmit={handleCountrySubmit}>
        country <input {...country} /> <br />
        capital <input {...capital} /> <br />
        population <input {...population} /> <br />
        <button>submit</button>
      </form>
      <h2>notes</h2>
      <form onSubmit={handleNoteSubmit}>
        <input {...note} />
        <button>create</button>
      </form>
      {notes.map((n) => (
        <div key={n.id}>{n.content}</div>
      ))}
      <h2>anecdotes</h2>
      <form onSubmit={handleAnecdoteSubmit}>
        <input {...anecdote} />
        <button>create</button>
      </form>
      {[...anecdotes]
        .sort((a, b) => b.votes - a.votes)
        .map((a) => (
          <div key={a.id}>
            <div>{a.content}</div>
            <div>
              has {a.votes} <button onClick={() => vote(a)}>vote</button>
            </div>
          </div>
        ))}
    </div>
  )
}

export default App
