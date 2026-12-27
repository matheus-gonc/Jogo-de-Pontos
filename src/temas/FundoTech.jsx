import { useSyncExternalStore } from 'react';
import Lightfall from '../react-bits/Lightfall.jsx';

const CORES = ['#ffffff', '#c4d0ff', '#8b7bff'];
const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
const telaPequena = window.matchMedia('(max-width: 900px), (pointer: coarse)');

function useConsulta(consulta) {
  return useSyncExternalStore((avisar) => {
    consulta.addEventListener('change', avisar);
    return () => consulta.removeEventListener('change', avisar);
  }, () => consulta.matches);
}

// Chuva de luz atrás do jogo. Sem WebGL2, o canvas fica transparente e vale o --chao.
// Com movimento reduzido, é um quadro parado; com a aba oculta, não desenha.
export default function FundoTech() {
  const semMovimento = useConsulta(reduzirMovimento);
  const pequena = useConsulta(telaPequena);
  return (
    <Lightfall
      key={semMovimento ? 'parado' : 'em-movimento'} // ele só lê a preferência ao montar
      colors={CORES}
      backgroundColor="#4630ff"
      speed={0.5}
      streakCount={2}
      streakWidth={1}
      twinkle={1}
      backgroundGlow={0.18}
      headGlow={0.6}
      bloom={0.5}
      density={0.6}
      mouseInteraction={!pequena}
      holdToWarp={false} // segurar o clique não mexe no fundo durante o jogo
      dpr={Math.min(window.devicePixelRatio || 1, pequena ? 1 : 1.5)}
    />
  );
}
