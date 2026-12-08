import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Fixa a raiz do projeto na pasta frontend/. Sem isso, o Next.js pode
  // escolher um package-lock.json de uma pasta acima como raiz do workspace.
  turbopack: {
    root: __dirname,
  },
}

export default nextConfig
