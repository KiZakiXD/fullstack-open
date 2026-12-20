import { create } from 'zustand'

const useFeedbackStore = create((set) => ({
  good: 0,
  ok: 0,
  bad: 0,
  increaseGood: () => set((state) => ({ good: state.good + 1 })),
  increaseOk: () => set((state) => ({ ok: state.ok + 1 })),
  increaseBad: () => set((state) => ({ bad: state.bad + 1 })),
  reset: () => set({ good: 0, ok: 0, bad: 0 }),
}))

export default useFeedbackStore
