import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const sql = readFileSync('supabase/schema.sql', 'utf8')
const tables = [...sql.matchAll(/create table (?:if not exists )?(?:public\.)?(\w+)/gi)].map((m) => m[1])

describe('schema.sql', () => {
  it('defines listings, submissions, reports', () => {
    expect(tables).toEqual(expect.arrayContaining(['listings', 'submissions', 'reports']))
  })
  it('enables RLS on every table', () => {
    for (const t of tables) {
      expect(sql).toMatch(new RegExp(`alter table (?:public\\.)?${t} enable row level security`, 'i'))
    }
  })
  it('anon gets insert on submissions only, never select', () => {
    expect(sql).toMatch(/create policy \w+ on (?:public\.)?submissions\s+for insert\s+to anon/i)
    expect(sql).not.toMatch(/for (select|all|update|delete)\s+to\s+(anon|public)/i)
    expect(sql).not.toMatch(/to\s+public/i)
    expect(sql).toMatch(/revoke all on all tables in schema public from anon/i)
    expect(sql).toMatch(/grant insert on (?:public\.)?submissions to anon/i)
    expect(sql).not.toMatch(/grant\s+(?!insert on (?:public\.)?submissions)[^;]*\bto\s+(anon|public)/i)
    expect(sql).not.toMatch(/create (or replace )?view/i)
  })
  it('limits body length to 2000 and types to new/correction/report', () => {
    expect(sql).toMatch(/length\(body\) <= 2000/i)
    expect(sql).toMatch(/type in \('new', ?'correction', ?'report'\)/i)
  })
  it('limits contact to 200 chars and status to pending/accepted/rejected', () => {
    expect(sql).toMatch(/contact text check \(char_length\(contact\) <= 200\)/i)
    expect(sql).toMatch(/status text not null default 'pending' check \(status in \('pending', ?'accepted', ?'rejected'\)\)/i)
  })
  it('keeps private fields on listings only as private columns', () => {
    expect(sql).toMatch(/private_comment/i)
    expect(sql).toMatch(/consent boolean not null default false/i)
    expect(sql).toMatch(/published boolean not null default false/i)
    expect(sql).not.toMatch(/\brating\b/i)
  })
  it('has no real-looking phone numbers', () => {
    expect(sql).not.toMatch(/(\+92|\b03\d{2}|\b0\d{2})[\s-]?\d{7}/)
  })
})
