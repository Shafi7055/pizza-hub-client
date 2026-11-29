const apiOrigin = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:3002").replace(/\/$/, "");

module.exports = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiOrigin}/api/:path*`,
      },
    ];
  },
};
