/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  serverExternalPackages: ['mongoose', 'sanitize-html'],
  experimental: {
    cpus: 2,
  },
}

export default nextConfig
