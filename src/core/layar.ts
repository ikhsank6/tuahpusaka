/** Ukuran layar menurut permainan, bukan menurut perangkat. Semuanya lanskap: ponsel yang dipegang tegak diputar seperempat lingkaran. */
export const layar = { W: innerWidth, H: innerHeight, putar: false, /** Selama pembuka, ponsel tegak dibiarkan tegak. */ pembuka: false };
export const SENTUH = matchMedia('(pointer: coarse)').matches;
/** Jendela komputer yang lebih jangkung dari ini disisakan tepi atas dan bawahnya, supaya arena tetap mendatar. */
const TERJANGKUNG = 1.25;

export function ukur() {
  const w = innerWidth, h = innerHeight, akar = document.documentElement, k = akar.classList, p = SENTUH && w < h && !layar.pembuka, sisa = !p && !layar.pembuka && w / h < TERJANGKUNG; layar.putar = p; layar.W = p ? h : w; layar.H = p ? w : sisa ? Math.round(w / TERJANGKUNG) : h;
  k.toggle('putar', p); k.toggle('tegak', layar.pembuka && w < h); k.toggle('jangkung', sisa); k.toggle('sempit', layar.W <= 900); k.toggle('mungil', layar.W <= 740); k.toggle('pendek', layar.H <= 560); k.toggle('ceper', layar.H < 388); k.toggle('rapat', layar.H < 290); akar.style.setProperty('--lw', `${layar.W / 100}px`); akar.style.setProperty('--lh', `${layar.H / 100}px`);
}
/** Layar perangkat ke arah permainan: sesudah diputar, kanan permainan adalah bawah ponsel. */
export const arah = (dx: number, dy: number): [number, number] => (layar.putar ? [dy, -dx] : [dx, dy]);

type Kunci = ScreenOrientation & { lock?: (o: 'landscape') => Promise<void> };
export const penuh = () => !!document.fullscreenElement;
export const bisaPenuh = !!document.documentElement.requestFullscreen;
/** Layar penuh dan lanskap. Perlu sentuhan pengguna; peramban yang menolak kunci arah memakai putaran di atas. */
export async function layarPenuh(on = true) {
  try { if (!on) { if (penuh()) await document.exitFullscreen(); return; } if (!penuh()) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); if (SENTUH) await (screen.orientation as Kunci).lock?.('landscape'); } catch { /* tidak didukung: arena tetap memenuhi jendela dan diputar lewat CSS */ }
}

/** Halaman tidak bisa di-zoom: dua jari dipakai untuk menggerakkan tuas dan menyerang bersamaan. Safari mengabaikan `user-scalable`, jadi gerakan cubitnya ditahan di sini; Ctrl + roda adalah cubitan di trackpad. */
export function kunciZoom() {
  const tahan = (e: Event) => { if (e.cancelable) e.preventDefault(); }, opsi = { passive: false };
  for (const n of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(n, tahan, opsi);
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1) tahan(e); }, opsi); addEventListener('wheel', (e) => { if (e.ctrlKey) tahan(e); }, opsi);
}
