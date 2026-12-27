import { Suspense } from 'react';
import { useTema } from '../temas/useTema.js';

// Fundo próprio do tema, quando ele tem um. Baixado sob demanda, sem segurar o jogo.
export default function FundoDoTema() {
  const { Fundo } = useTema().tema;
  if (!Fundo) return null;
  return (
    <div className="fundo-do-tema" aria-hidden="true">
      <Suspense fallback={null}><Fundo /></Suspense>
    </div>
  );
}
