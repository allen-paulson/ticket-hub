'use server'
import { cookies } from 'next/headers'

export async function setCity(city: string) {
  const cookieStore = await cookies()
  cookieStore.set('tickethub_city', city, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  })
}

export async function getCity(): Promise<string> {
  const cookieStore = await cookies()
  return cookieStore.get('tickethub_city')?.value ?? 'Kochi'
}
