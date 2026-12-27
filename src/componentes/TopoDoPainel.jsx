// Título de uma seção que, no celular, vira painel com botão de fechar.
export default function TopoDoPainel({ id, className, titulo, rotuloFechar }) {
  return (
    <div className="painel-topo">
      <h2 id={id} className={className}>{titulo}</h2>
      <button type="button" className="painel-fechar" aria-label={rotuloFechar}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
