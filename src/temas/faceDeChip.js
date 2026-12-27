// Face de uma peça 3D do Tech: vidro escuro sobre metal, com o símbolo aceso por dentro.
// O vidro é pintado: luz na diagonal, fio claro no contorno e um reflexo por cima.
// Margem em volta do símbolo, em fração da face. A eletricidade usa a mesma.
export const MARGEM_DO_CHIP = 0.13;

export async function faceDeChip(c, lado, motivo, cor) {
  const vidro = c.createLinearGradient(0, 0, lado * 0.7, lado);
  vidro.addColorStop(0, '#1C2446');
  vidro.addColorStop(0.55, '#0E1228');
  vidro.addColorStop(1, '#090B1A');
  c.fillStyle = vidro;
  c.fillRect(0, 0, lado, lado);

  // Contatos nas quatro bordas, como num chip.
  c.fillStyle = 'rgba(150, 168, 215, 0.3)';
  for (const p of [0.38, 0.5, 0.62]) {
    const x = p * lado - 3;
    c.fillRect(x, 0, 6, 11);
    c.fillRect(x, lado - 11, 6, 11);
    c.fillRect(0, x, 11, 6);
    c.fillRect(lado - 11, x, 11, 6);
  }

  if (motivo) {
    const imagem = await motivo;
    const margem = lado * MARGEM_DO_CHIP;
    const tamanho = lado - margem * 2;
    c.save();
    c.shadowColor = cor;
    for (const raio of [34, 12]) {
      c.shadowBlur = raio;
      c.drawImage(imagem, margem, margem, tamanho, tamanho);
    }
    c.restore();
  } else {
    c.strokeStyle = 'rgba(150, 168, 215, 0.4)';
    c.lineWidth = 6;
    c.beginPath();
    c.arc(lado / 2, lado / 2, 15, 0, Math.PI * 2);
    c.stroke();
  }

  const reflexo = c.createLinearGradient(0, 0, lado * 0.5, lado * 0.5);
  reflexo.addColorStop(0, 'rgba(214, 226, 255, 0.2)');
  reflexo.addColorStop(1, 'rgba(214, 226, 255, 0.02)');
  c.fillStyle = reflexo;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(lado * 0.72, 0);
  c.lineTo(0, lado * 0.72);
  c.fill();

  const fio = c.createLinearGradient(0, 0, lado, lado);
  fio.addColorStop(0, 'rgba(214, 226, 255, 0.75)');
  fio.addColorStop(0.45, 'rgba(120, 140, 200, 0.25)');
  fio.addColorStop(1, 'rgba(170, 188, 240, 0.45)');
  c.strokeStyle = fio;
  c.lineWidth = 4;
  c.beginPath();
  c.roundRect(4, 4, lado - 8, lado - 8, 32);
  c.stroke();
}
