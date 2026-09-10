/** @type {import('next').NextConfig} */
const nextConfig = {
  // Ermöglicht Next.js als eigenständiger Server zu laufen
  // Nötig damit der Docker Container ohne extra Dependencies startet
  output: 'standalone',
};

export default nextConfig;