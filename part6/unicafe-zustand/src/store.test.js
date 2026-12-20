import { beforeEach, describe, expect, test } from 'vitest'
import useFeedbackStore from './store'

describe('feedback store', () => {
  beforeEach(() => {
    useFeedbackStore.getState().reset()
  })

  test('initial state is zero', () => {
    const { good, ok, bad } = useFeedbackStore.getState()
    expect({ good, ok, bad }).toEqual({ good: 0, ok: 0, bad: 0 })
  })

  test('feedback can be increased', () => {
    const { increaseGood, increaseOk, increaseBad } =
      useFeedbackStore.getState()
    increaseGood()
    increaseGood()
    increaseOk()
    increaseBad()
    const { good, ok, bad } = useFeedbackStore.getState()
    expect({ good, ok, bad }).toEqual({ good: 2, ok: 1, bad: 1 })
  })

  test('feedback can be reset', () => {
    useFeedbackStore.getState().increaseGood()
    useFeedbackStore.getState().reset()
    expect(useFeedbackStore.getState().good).toBe(0)
  })
})
