/** @type {import('next').NextConfig} */
const nextConfig = {
  // Deploy na Vercel: build nativo do Next.js (saída em .next).
  // Export estático em out/ (testes, pré-visualização local, hospedagem estática)
  // só quando STATIC_EXPORT=1 — use `npm run build:static`.
  ...(process.env.STATIC_EXPORT === "1" ? { output: "export" } : {}),
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};
export default nextConfig;
