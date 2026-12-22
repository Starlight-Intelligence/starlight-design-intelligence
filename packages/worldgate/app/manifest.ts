import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return { name: 'Worldgate', short_name: 'Worldgate', start_url: '/', display: 'standalone', background_color: '#0b0e1a', theme_color: '#0b0e1a', icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }] }
}
