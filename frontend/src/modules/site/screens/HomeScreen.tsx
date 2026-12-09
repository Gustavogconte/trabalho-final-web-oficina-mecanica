import ChamadaCadastro from "../components/ChamadaCadastro"
import ComoFunciona from "../components/ComoFunciona"
import Hero from "../components/Hero"
import Perfis from "../components/Perfis"

export default function HomeScreen() {
  return (
    <>
      <Hero />
      <ComoFunciona />
      <Perfis />
      <ChamadaCadastro />
    </>
  )
}