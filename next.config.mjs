import path from "node:path";

const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  outputFileTracingRoot: path.resolve(process.cwd()),
};

export default nextConfig;
