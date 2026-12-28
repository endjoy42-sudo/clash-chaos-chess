/** @type {import('next').NextConfig} */
const isCap = process.env.CAPACITOR_BUILD === 'true';
const nextConfig = {
  ...(isCap ? { output: 'export' } : {}),
  images: { unoptimized: true },
  typescript: { ignoreBuildErrors: true },
};
export default nextConfig;
