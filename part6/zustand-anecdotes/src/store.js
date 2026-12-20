import { create } from 'zustand'
import anecdoteService from './services/anecdotes'

export const useNotificationStore = create((set, get) => ({
  message: '',
  timeoutId: null,
  setNotification: (message, seconds = 5) => {
    const previousTimeout = get().timeoutId
    if (previousTimeout) {
      clearTimeout(previousTimeout)
    }
    const timeoutId = setTimeout(() => {
      set({ message: '', timeoutId: null })
    }, seconds * 1000)
    set({ message, timeoutId })
  },
  clearNotification: () => {
    const timeoutId = get().timeoutId
    if (timeoutId) {
      clearTimeout(timeoutId)
    }
    set({ message: '', timeoutId: null })
  },
}))

export const useFilterStore = create((set) => ({
  filter: '',
  setFilter: (filter) => set({ filter }),
}))

export const useAnecdoteStore = create((set, get) => ({
  anecdotes: [],
  setAnecdotes: (anecdotes) => set({ anecdotes }),
  initializeAnecdotes: async () => {
    const anecdotes = await anecdoteService.getAll()
    set({ anecdotes })
  },
  addAnecdote: async (content) => {
    const created = await anecdoteService.createNew(content)
    set((state) => ({ anecdotes: [...state.anecdotes, created] }))
    useNotificationStore
      .getState()
      .setNotification(`you created '${content}'`)
  },
  vote: async (id) => {
    const anecdote = get().anecdotes.find((a) => a.id === id)
    if (!anecdote) {
      return
    }
    const updated = await anecdoteService.update({
      ...anecdote,
      votes: anecdote.votes + 1,
    })
    set((state) => ({
      anecdotes: state.anecdotes.map((a) => (a.id === id ? updated : a)),
    }))
    useNotificationStore
      .getState()
      .setNotification(`you voted '${updated.content}'`)
  },
}))

export default useAnecdoteStore
