import { useEffect, useState } from 'react'

export const useField = (type) => {
  const [value, setValue] = useState('')

  const onChange = (event) => {
    setValue(event.target.value)
  }

  const reset = () => {
    setValue('')
  }

  return {
    type,
    value,
    onChange,
    reset,
  }
}

export const useResource = (baseUrl) => {
  const [resources, setResources] = useState([])

  useEffect(() => {
    const fetchResources = async () => {
      const response = await fetch(baseUrl)
      if (response.ok) {
        const data = await response.json()
        setResources(data)
      }
    }
    fetchResources()
  }, [baseUrl])

  const create = async (newResource) => {
    const response = await fetch(baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newResource),
    })
    if (!response.ok) {
      throw new Error('Failed to create resource')
    }
    const created = await response.json()
    setResources((current) => [...current, created])
    return created
  }

  const update = async (resource) => {
    const response = await fetch(`${baseUrl}/${resource.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(resource),
    })
    if (!response.ok) {
      throw new Error('Failed to update resource')
    }
    const updated = await response.json()
    setResources((current) =>
      current.map((r) => (r.id === updated.id ? updated : r)),
    )
    return updated
  }

  return [resources, { create, update }]
}

export const useAnecdotes = () =>
  useResource('http://localhost:3005/anecdotes')
