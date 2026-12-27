// Face de uma peça 3D em tapete tufado: fundo, motivo e fios de costura por cima.
// cores: { centro, borda, losango, fioClaro }. Devolve o desenharFace do contrato de tema.
export function faceTufada(cores) {
  return async (c, lado, motivo) => {
    const fundo = c.createRadialGradient(lado / 2, lado * 0.38, 0, lado / 2, lado * 0.38, lado * 0.72);
    fundo.addColorStop(0, cores.centro);
    fundo.addColorStop(1, cores.borda);
    c.fillStyle = fundo;
    c.fillRect(0, 0, lado, lado);

    if (motivo) {
      const margem = lado * 0.1;
      c.drawImage(await motivo, margem, margem, lado - margem * 2, lado - margem * 2);
    } else {
      c.save();
      c.translate(lado / 2, lado / 2);
      c.rotate(Math.PI / 4);
      c.fillStyle = cores.losango;
      c.beginPath();
      c.roundRect(-28, -28, 56, 56, 8);
      c.fill();
      c.restore();
    }

    // Pontos do tapete: tracinhos alternados, claros e escuros.
    c.lineWidth = 1.5;
    for (let y = 4, linha = 0; y < lado; y += 7, linha++) {
      for (let x = linha % 2 ? 0 : 5; x < lado; x += 10) {
        c.strokeStyle = 'rgba(0, 0, 0, 0.2)';
        c.beginPath(); c.moveTo(x, y + 2); c.lineTo(x + 6, y + 4); c.stroke();
        c.strokeStyle = cores.fioClaro;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6, y + 2); c.stroke();
      }
    }
  };
}
