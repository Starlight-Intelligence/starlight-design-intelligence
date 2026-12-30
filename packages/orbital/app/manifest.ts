import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Orbital by Starlight',
    short_name: 'Orbital',
    description: 'The design kit for companies run with agents.',
    start_url: '/',
    display: 'standalone',
    background_color: '#04070e',
    theme_color: '#04070e',
    icons: [
      { src: '/orbital/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/orbital/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
  }
}
