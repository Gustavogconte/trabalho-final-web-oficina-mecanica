import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Fixa a raiz do projeto na pasta frontend/. Sem isso, o Next.js pode
  // escolher um package-lock.json de uma pasta acima como raiz do workspace.
  turbopack: {
    root: __dirname,
  },
  experimental: {
    serverActions: {
      // padrão é 1 MB; o diagnóstico leva até 3 fotos de 2 MB, além do texto
      bodySizeLimit: "7mb",
    },
  },
}

export default nextConfig
