/** Motif batik yang dipakai bersama oleh pita seruan dan nama jurus. */
type C2 = CanvasRenderingContext2D;
/** Lereng parang setinggi 38: lekuk S miring yang sambung-menyambung, disela mlinjon. */
const parang = new Path2D('M-21,19 C-10,18 -11,7 -3,2 C5,-3 3,-14 13,-19 L25,-19 C14,-14 16,-2 7,3 C-1,8 1,15 -7,19Z'), isen = new Path2D('M-11,16 C-5,13 -6,8 1,3 C9,-2 7,-11 15,-16'), mlinjon = new Path2D('M18,2 L22.5,7 L18,12 L13.5,7Z');
/** Isi lajur parang dari x0 ke x1, berpusat di y = 0. Pemanggil yang memotong tepinya. */
export function lajurParang(c: C2, x0: number, x1: number, geser: number, dasar: string, motif: string, garis: string, titik = '#fff0c4') {
  c.fillStyle = dasar; c.fillRect(x0, -19, x1 - x0, 38); c.lineCap = 'round';
  for (let x = Math.floor(x0 / 34) * 34 - 34 + geser % 34; x < x1 + 34; x += 34) { c.save(); c.translate(x, 0); c.fillStyle = motif; c.fill(parang); c.fillStyle = titik; c.fill(mlinjon); c.strokeStyle = garis; c.lineWidth = 2.2; c.stroke(isen); c.restore(); }
}
