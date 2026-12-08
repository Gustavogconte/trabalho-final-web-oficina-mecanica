import type { Metadata } from "next"
import { LoginScreen } from "@/modules/auth"

export const metadata: Metadata = {
  title: "Entrar",
}

type LoginPageProps = {
  searchParams: Promise<{ destino?: string | string[] }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { destino } = await searchParams
  return <LoginScreen destino={typeof destino === "string" ? destino : undefined} />
}
