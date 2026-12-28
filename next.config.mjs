/** @type {import('next').NextConfig} */
const isCap = process.env.CAPACITOR_BUILD === 'true';
const nextConfig = {
  ...(isCap ? { output: 'export' } : {}),
  images: { unoptimized: true },
  typescript: { ignoreBuildErrors: true },
  async headers() {
    return [{ source: '/:path*', headers: [{ key: 'Cache-Control', value: 'no-store, must-revalidate' }] }];
  },
};
export default nextConfig;
