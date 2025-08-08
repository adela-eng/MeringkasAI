import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
  // Mark 'pdf-parse' as an external package to be handled at runtime
  // This is the definitive fix for the ENOENT error with Next.js/Turbopack
  serverComponentsExternalPackages: ['pdf-parse'],
  webpack: (config, { isServer }) => {
    if (isServer) {
        config.externals.push('pdf-parse');
    }
    return config;
  }
};

export default nextConfig;
