import { expect, test } from 'vitest'
import { toLinkAddress } from './link-address'

test.each([
  ['https://a.example/x', 'https://a.example/x'],
  [' a.example ', 'https://a.example'],
  ['localhost:8080/x', 'https://localhost:8080/x'],
  ['mailto:shop@a.example', 'mailto:shop@a.example'],
])('accepts %s', (text, address) => {
  expect(toLinkAddress(text)).toBe(address)
})

test.each(['', 'two words', 'javascript:alert(1)', 'data:text/html,x'])('rejects "%s"', (text) => {
  expect(toLinkAddress(text)).toBeNull()
})
