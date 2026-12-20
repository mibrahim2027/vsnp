import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { submitReport } from '../src/lib/submit'
import { Report } from '../src/pages/Report'

describe('Report form and submitReport (T8a)', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('blocks empty body submission without calling onSubmit', async () => {
    const onSubmit = vi.fn()
    render(
      <MemoryRouter>
        <Report onSubmit={onSubmit} />
      </MemoryRouter>,
    )

    expect(screen.getByText(/Only our team can see this/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Send privately' }))

    expect(await screen.findByRole('alert')).toBeTruthy()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('honeypot blocks bots without sending fetch', async () => {
    const fetcher = vi.fn()
    const res = await submitReport(
      { type: 'report', body: 'Spam message', website: 'https://spam.example' },
      fetcher as unknown as typeof fetch,
      { url: 'https://example.supabase.co', anonKey: 'anon-key-only' },
    )

    expect(res).toEqual({ ok: true, blocked: true })
    expect(fetcher).not.toHaveBeenCalled()
  })

  it('shows private confirmation on success', async () => {
    const onSubmit = vi.fn().mockResolvedValue({ ok: true })
    render(
      <MemoryRouter initialEntries={['/report?type=correction&listing=f01']}>
        <Report onSubmit={onSubmit} />
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByLabelText('Details'), { target: { value: 'Phone number changed' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send privately' }))

    expect(await screen.findByText('Sent privately to the team')).toBeTruthy()
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'correction', listingId: 'f01', body: 'Phone number changed' }),
    )
  })

  it('keeps typed text when submission fails', async () => {
    const onSubmit = vi.fn().mockResolvedValue({ ok: false, error: 'Could not send right now.' })
    render(
      <MemoryRouter>
        <Report onSubmit={onSubmit} />
      </MemoryRouter>,
    )

    const textarea = screen.getByLabelText('Details') as HTMLTextAreaElement
    fireEvent.change(textarea, { target: { value: 'Clinic closed permanently' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send privately' }))

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toBe('Could not send right now.')
    })
    expect(textarea.value).toBe('Clinic closed permanently')
  })
})
