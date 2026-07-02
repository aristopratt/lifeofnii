/** @type {import('next').NextConfig} */
const nextConfig = {
  // Serve the finished dashboard (public/index.html) at "/".
  // login.html does location.href='/' after a successful sign-in, and the
  // static file otherwise only lives at /index.html. beforeFiles ensures this
  // wins over routing without needing an app/page.js.
  async rewrites() {
    return {
      beforeFiles: [{ source: '/', destination: '/index.html' }],
      afterFiles: [],
      fallback: [],
    };
  },
};

module.exports = nextConfig;
