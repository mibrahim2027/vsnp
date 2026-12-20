import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { About } from '../src/pages/About'
import { Emergency } from '../src/pages/Emergency'

describe('Emergency and About pages (T8b)', () => {
  afterEach(() => {
    cleanup()
  })

  it('Emergency page puts Find an open vet now first and includes the required warning sentence', () => {
    render(
      <MemoryRouter>
        <Emergency />
      </MemoryRouter>,
    )

    const links = screen.getAllByRole('link')
    expect(links[0].textContent).toBe('Find an open vet now')
    expect(links[0].getAttribute('href')).toBe('/find?kind=vet&open=1')
    expect(
      screen.getByText('Do not give food, medicine or home remedies unless a vet tells you to.'),
    ).toBeTruthy()
  })

  it('About page describes aim, GFN, and links to suggest a place', () => {
    render(
      <MemoryRouter>
        <About />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'About VSNP' })).toBeTruthy()
    expect(screen.getByText(/GFN/)).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Suggest a place' }).getAttribute('href')).toBe('/report?type=new')
  })
})
