// Original two-colour citrus sleeve, drawn at print resolution for the 3D jacket.
export function sleeveArt() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 768;
  const c = canvas.getContext('2d');
  c.fillStyle = '#fc6732';
  c.fillRect(0, 0, 768, 768);
  const ink = '#173e34', paper = '#ffe9ac';
  c.fillStyle = ink;
  c.font = 'bold 22px Georgia, serif';
  c.fillText('PAPER VINYL', 38, 54);
  c.font = '20px sans-serif';
  c.fillText('SIDE A', 658, 54);
  c.fillRect(38, 73, 692, 3);
  c.font = 'bold 116px Georgia, serif';
  c.fillText('Day Press', 30, 179);
  c.save();
  c.translate(394, 444);
  c.rotate(-0.31);
  c.scale(1.07, 0.9);
  c.beginPath();
  c.arc(0, 0, 218, 0, Math.PI * 2);
  c.fillStyle = ink;
  c.fill();
  c.fillStyle = paper;
  c.beginPath();
  c.arc(0, 0, 199, 0, Math.PI * 2);
  c.fill();
  for (let i = 0; i < 10; i++) {
    c.save();
    c.rotate(i * Math.PI / 5);
    c.beginPath();
    c.moveTo(17, 4);
    c.quadraticCurveTo(43, 0, 167, 7);
    c.quadraticCurveTo(197, 12, 158, 86);
    c.quadraticCurveTo(150, 99, 134, 87);
    c.lineTo(19, 13);
    c.closePath();
    c.fillStyle = i % 3 === 0 ? '#fb9a2d' : '#ef642b';
    c.fill();
    c.fillStyle = paper;
    for (let j = 0; j < 7; j++) {
      const x = 62 + (j * 29 + i * 17) % 92;
      c.beginPath();
      c.ellipse(x, 16 + (j * 9) % (x * .32), 6, 1.8, .25, 0, 2 * Math.PI);
      c.fill();
    }
    c.restore();
  }
  c.restore();
  c.fillStyle = ink;
  c.beginPath();
  c.moveTo(450, 263);
  c.bezierCurveTo(456, 168, 557, 192, 635, 183);
  c.bezierCurveTo(601, 248, 547, 291, 450, 263);
  c.fill();
  c.fillRect(38, 689, 692, 3);
  c.font = 'bold 24px sans-serif';
  c.fillText('THE CITRUS WORKS', 38, 733);
  c.font = '20px Georgia, serif';
  c.fillText('S t e r e o', 644, 733);
  // Seeded ink flecks keep exported frames and browser previews identical.
  let seed = 19;
  const rand = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 2**32);
  for (let i = 0; i < 27000; i++) {
    c.fillStyle = i % 3 ? 'rgba(255,234,180,.12)' : 'rgba(23,49,41,.12)';
    c.fillRect(rand() * 768, rand() * 768, 1.5, 1);
  }
  return canvas;
}
