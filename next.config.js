const path = require('path')

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
  // Configure Turbopack root to silence warning about multiple lockfiles
  turbopack: {
    root: path.resolve(__dirname),
  },
}

// Set port to 17010 for development
if (process.env.NODE_ENV === 'development') {
  process.env.PORT = '17010'
}

module.exports = nextConfig

