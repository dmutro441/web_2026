import type { Metadata } from 'next'
import '@fontsource-variable/golos-text'
import '@fontsource-variable/montserrat'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'Орбита', template: '%s — Орбита' },
  icons: { icon: '/orbit.svg' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="ru"><body>{children}</body></html>
}
