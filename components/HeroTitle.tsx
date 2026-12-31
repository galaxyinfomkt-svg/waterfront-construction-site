import Typeset from "./Typeset";
import { heroAccent } from "./HeroActions";

/** Hero H1 text: Typeset, plus the light brand blue on the words before " in " below lg. textContent is unchanged. */
export default function HeroTitle({ text, plain = false }: { text: string; plain?: boolean }) {
  const [key, rest] = heroAccent(text);
  return <>{key && <span className="hero-key">{plain ? key : <Typeset text={key} />}</span>}{plain ? rest : <Typeset text={rest} />}</>;
}
