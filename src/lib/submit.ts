export type SubmissionType = 'new' | 'correction' | 'report'

export type SubmissionInput = {
  type: SubmissionType
  listingId?: string | null
  body: string
  contact?: string
  website?: string
}

export type SubmitResult = { ok: true; blocked?: boolean } | { ok: false; error: string }

type SubmitEnv = {
  url: string | undefined
  anonKey: string | undefined
}

const MAX_BODY_LENGTH = 2000

/** Insert a private report, correction, or suggestion into Supabase submissions using the anon key only. */
export async function submitReport(
  input: SubmissionInput,
  fetcher: typeof fetch = fetch,
  env: SubmitEnv = {
    url: import.meta.env.VITE_SUPABASE_URL as string | undefined,
    anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined,
  },
): Promise<SubmitResult> {
  if (input.website?.trim()) {
    return { ok: true, blocked: true }
  }

  const trimmed = input.body.trim()
  if (!trimmed || trimmed.length > MAX_BODY_LENGTH) {
    return { ok: false, error: 'Please write a message (up to 2000 characters).' }
  }

  if (!env.url || !env.anonKey) {
    return { ok: false, error: 'Could not send right now. Please try again later.' }
  }

  try {
    const headers: Record<string, string> = {
      apikey: env.anonKey,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    }
    if (!env.anonKey.startsWith('sb_')) {
      headers.Authorization = `Bearer ${env.anonKey}`
    }

    const res = await fetcher(`${env.url.replace(/\/+$/, '')}/rest/v1/submissions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        type: input.type,
        listing_id: input.listingId ?? null,
        body: trimmed,
        contact: input.contact?.trim() || null,
      }),
    })

    if (!res.ok) {
      return { ok: false, error: 'Could not send right now. Please try again.' }
    }
    return { ok: true }
  } catch {
    return { ok: false, error: 'Could not send right now. Please try again.' }
  }
}
