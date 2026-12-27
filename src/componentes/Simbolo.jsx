import { useTema } from '../temas/useTema.js';

// Mesmo desenho de svgDoSimbolo(), que o motor usa nas células e nos voos.
export default function Simbolo({ simbolo, className = 'motivo' }) {
  const { tema } = useTema();
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: tema.simbolos[simbolo] }}
    />
  );
}
