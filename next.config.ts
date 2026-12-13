import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Produces the self-contained server used by the Dockerfile.
  output: "standalone",
  poweredByHeader: false,
  experimental: {
    serverActions: {
      // Fits a 4 MB source file. Vercel itself stops requests above 4.5 MB.
      bodySizeLimit: "4.4mb",
    },
  },
  // Keeps links from before the addresses were renamed working.
  async redirects() {
    return [
      ["teacher", "creator"],
      ["student", "participant"],
    ].flatMap(([from, to]) => [
      {
        source: `/${from}/exams/:path+`,
        destination: `/${to}/assessments/:path+`,
        permanent: true,
      },
      {
        source: `/${from}/submissions/:path+`,
        destination: `/${to}/attempts/:path+`,
        permanent: true,
      },
      { source: `/${from}`, destination: `/${to}`, permanent: true },
    ]);
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
