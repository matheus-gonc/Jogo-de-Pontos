import { createContext, useContext, useSyncExternalStore } from 'react';

export const ControleDeTema = createContext(null);

// { tema, escolhido, falhou }. Só redesenha o componente que chama: use nos pequenos
// (símbolo, botão, fundo), nunca nos que têm partes mudadas pelo motor.
export function useTema() {
  const controle = useContext(ControleDeTema);
  return useSyncExternalStore(controle.assinar, controle.ler);
}
