import type { NextConfig } from 'next'

/** Every page is static, so the finished site is a folder that any host can serve. */
const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: { root: import.meta.dirname },
}

export default config
