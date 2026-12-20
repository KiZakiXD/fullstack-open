import { useState, useEffect } from 'react'

import personService from './services/persons.js'
import { Filter, PersonForm, Persons, Notification } from './components.jsx'

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [notification, setNotification] = useState(null)
  const [isError, setIsError] = useState(false)

  useEffect(() => {
    personService.getAll().then((initialPersons) => {
      setPersons(initialPersons)
    })
  }, [])

  const showNotification = (message, error = false) => {
    setNotification(message)
    setIsError(error)
    setTimeout(() => {
      setNotification(null)
    }, 5000)
  }

  const addPerson = (event) => {
    event.preventDefault()

    const existing = persons.find(
      (person) => person.name.toLowerCase() === newName.toLowerCase()
    )

    if (existing) {
      const confirmed = window.confirm(
        `${newName} is already added to phonebook, replace the old number with a new one?`
      )
      if (!confirmed) {
        return
      }

      const changedPerson = { ...existing, number: newNumber }
      personService
        .update(existing.id, changedPerson)
        .then((returnedPerson) => {
          setPersons(
            persons.map((person) =>
              person.id === existing.id ? returnedPerson : person
            )
          )
          setNewName('')
          setNewNumber('')
          showNotification(`Updated ${returnedPerson.name}`)
        })
        .catch((error) => {
          if (error.response && error.response.data && error.response.data.error) {
            showNotification(error.response.data.error, true)
          } else {
            showNotification(
              `Information of ${existing.name} has already been removed from server`,
              true
            )
            setPersons(persons.filter((person) => person.id !== existing.id))
          }
        })
      return
    }

    const personObject = { name: newName, number: newNumber }

    personService
      .create(personObject)
      .then((returnedPerson) => {
        setPersons(persons.concat(returnedPerson))
        setNewName('')
        setNewNumber('')
        showNotification(`Added ${returnedPerson.name}`)
      })
      .catch((error) => {
        showNotification(error.response.data.error, true)
      })
  }

  const deletePerson = (person) => {
    const confirmed = window.confirm(`Delete ${person.name}?`)
    if (!confirmed) {
      return
    }

    personService.remove(person.id).then(() => {
      setPersons(persons.filter((p) => p.id !== person.id))
      showNotification(`Deleted ${person.name}`)
    })
  }

  const personsToShow = persons.filter((person) =>
    person.name.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div>
      <h2>Phonebook</h2>
      <Notification message={notification} isError={isError} />
      <Filter
        value={filter}
        onChange={(event) => setFilter(event.target.value)}
      />
      <h3>Add a new</h3>
      <PersonForm
        onSubmit={addPerson}
        newName={newName}
        onNameChange={(event) => setNewName(event.target.value)}
        newNumber={newNumber}
        onNumberChange={(event) => setNewNumber(event.target.value)}
      />
      <h3>Numbers</h3>
      <Persons persons={personsToShow} onDelete={deletePerson} />
    </div>
  )
}

export default App
