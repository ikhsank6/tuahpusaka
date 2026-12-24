import { TAU, clamp, smooth } from '../core/math.ts';
import { PACU } from '../game/data.ts';
import type { Enemy, Player } from '../game/world.ts';
import { headGelung } from './heads.ts';
import { INK, cel, col, limb2, limbPath, line, mat, type Mat } from './ink.ts';
import type { Pt } from './rig.ts';

type C2 = CanvasRenderingContext2D;
const hitam = mat('#383042','#161321'), surai = mat('#201b2b','#100c19'), emas = mat('#ffda80','#ab5720');
const besi = mat('#526074','#252339'), kulit = mat('#c58156','#81402e'), pelana = mat('#a03629','#50202a');
const P = (d: string) => new Path2D(d);
function bulat(c: C2, x: number, y: number, r: number, m: Mat) {
  const p = new Path2D(); p.arc(x,y,r,0,TAU); cel(c,p,m,1.8,-r*0.3,-r*0.4);
}
function gores(c: C2, d: string, warna: string, tebal: number) {
  c.strokeStyle = col(warna); c.lineWidth = tebal; c.lineCap = 'round'; c.stroke(P(d));
}

/** Telapak bertumpu selama separuh langkah. Kaki depan melipat ke depan,
 * sedangkan sendi loncat kaki belakang menekuk ke belakang. */
function kaki(c: C2, x: number, tanah: number, fase: number, laju: number, depan: boolean, jauh: boolean, angkat: number) {
  const langkah = Math.cos(fase) * laju, lipat = Math.max(0, -Math.sin(fase)) * laju;
  const pijak = (jauh ? -1 : 1) * (depan ? 10 : -10) * (1 - laju);
  const pangkal = {x, y: -6}, lutut = {x: x + (depan ? 5 : 14) + langkah * 22 + angkat * 21, y: 30 - lipat * 10 - angkat * 24};
  const tumit = {x: x + (depan ? 2 : -9) + langkah * 36 - lipat * 14, y: 58 - lipat * 20 - angkat * 16};
  const tapak = {x: x + pijak + (depan ? 4 : -9) + langkah * 51 - lipat * 12 - angkat * 7, y: tanah - 9 - lipat * 36 - angkat * 40};
  const bulu = jauh ? surai : hitam;
  limb2(c,pangkal,lutut,tumit,[depan ? 15 : 20,10,6],bulu,bulu,2.5);
  cel(c,limbPath(tumit,tapak,5.8,4.4),bulu,2,-2,-1);
  c.save(); c.translate(tapak.x,tapak.y); c.rotate(lipat * 0.65 + angkat * 0.7);
  cel(c,P('M-6 -3 L6 -4 L8 2 L-6 3Z'),emas,1.6);
  cel(c,P('M-6 2 L6 1 L13 8 Q5 11 -7 9Z'),besi,2); c.restore();
}

function kepalaKuda(c: C2, t: number, laju: number) {
  const kibas = Math.sin(t * 8) * (3 + laju * 5);
  cel(c,P(`M92 -113 Q61 -117 42 ${-84+kibas} L25 ${-80+kibas} L44 -76 Q30 -62 12 -62 Q28 -55 40 -60 L23 -46 Q60 -40 83 -76Z`),surai);
  cel(c,P('M32 -36 Q60 -102 91 -109 L86 -129 Q98 -126 104 -111 L117 -123 L115 -104 Q128 -95 143 -60 Q148 -47 135 -46 Q125 -45 109 -66 L96 -68 Q89 -22 67 3 L35 -5Z'),hitam,3,-8,-9);
  cel(c,P('M86 -104 Q107 -119 129 -89 L116 -94 L118 -84 Q103 -100 86 -96Z'),surai,1.8);
  gores(c,'M89 -109 Q96 -91 109 -68 L126 -54 M84 -98 L122 -88 M121 -54 L141 -66',INK,7);
  gores(c,'M89 -109 Q96 -91 109 -68 L126 -54 M84 -98 L122 -88 M121 -54 L141 -66',emas.lit,3.2);
  bulat(c,96,-95,5,emas); bulat(c,124,-55,5,emas);
  c.fillStyle = col('#ffcc7c'); c.fill(P('M102 -84 L116 -82 Q114 -74 102 -84Z'));
  c.fillStyle = col(INK); c.fill(P('M133 -56 Q135 -64 139 -57 L139 -53Z')); gores(c,'M132 -49 L141 -50',INK,2);
  gores(c,'M46 -53 Q54 -20 82 -10',INK,12); gores(c,'M46 -53 Q54 -20 82 -10',emas.shade,7);
  for (let i=0;i<4;i++) bulat(c,53+i*7,-37+7*i,i===2?7:3,emas);
  cel(c,P('M67 -19 L74 -2 L68 -6 L63 1 L62 -17Z'),pelana,1.6);
}

/** Penunggang mengikuti naik-turunnya pelana. Tangan depan memegang kendali. */
function wira(c: C2, t: number, condong: number, goyah: boolean, kekang: Pt) {
  c.save(); c.translate(-7,-42);
  cel(c,P('M-20 -10 L14 -10 L37 12 L11 19 L-15 12Z'),hitam);
  const kaki = {x: 13,y:65};
  limb2(c,{x:0,y:0},{x:32,y:23},kaki,[15,11,7],hitam,besi,2.4);
  cel(c,P('M6 56 L21 60 L24 65 Q40 67 38 74 L6 73Z'),hitam);
  gores(c,'M4 57 L4 74 L32 74 L34 67',emas.lit,3);
  cel(c,P('M-23 -12 Q6 -20 35 8 L32 30 L9 20 L-20 38 L-15 17 L-34 23Z'),mat('#914125','#471f26'),2.5);
  gores(c,'M-23 17 L-5 -9 M-18 28 L6 -5 M-5 23 L15 1 M9 13 L21 5 M17 16 L26 9 M26 20 L31 14','#f5c37e',3);
  c.rotate(condong);
  const bahu = {x:-20,y:-60}, siku = {x:-18,y:-24}, tangan = {x:27,y:-26};
  limb2(c,{x:18,y:-59},{x:33,y:-30},{x:39,y:-28},[10,8,6],kulit,besi);
  cel(c,P('M-10 -63 L-9 -85 L11 -85 L14 -62Z'),kulit);
  cel(c,P('M-26 -64 L-11 -71 Q2 -58 15 -70 L26 -63 L21 -34 L17 -5 L-19 -5 L-22 -33Z'),besi,3,-7,-7);
  gores(c,'M-20 -34 Q0 -44 21 -34 M-18 -22 Q2 -29 19 -21',INK,3);
  cel(c,P('M-2 -54 L2 -63 L8 -54 L19 -58 Q16 -46 7 -46 L3 -40 L-2 -46 Q-13 -46 -16 -58Z'),emas,1.7);
  cel(c,P('M-21 -17 L19 -17 L18 -6 L-19 -6Z'),hitam); bulat(c,3,-11,7,emas);
  c.save(); c.translate(1,-91); c.rotate(-condong * 0.65); c.scale(0.52,0.52);
  headGelung(c,{mood:goyah?'hurt':'angry',t,blink:t%3.2<0.09,big:false},true); c.restore();
  const bit = {x:(kekang.x+7)*Math.cos(condong)+(kekang.y+42)*Math.sin(condong),y:-(kekang.x+7)*Math.sin(condong)+(kekang.y+42)*Math.cos(condong)};
  const tali = [tangan,{x:(tangan.x+bit.x)/2,y:(tangan.y+bit.y)/2+21},bit];
  line(c,tali,INK,6); line(c,tali,'#c37d43',2.2);
  limb2(c,bahu,siku,tangan,[11,8,6],kulit,besi,2.6);
  cel(c,P('M-34 -57 Q-30 -76 -13 -69 L-9 -59Z'),besi); gores(c,'M-33 -57 L-11 -59 M-29 -45 L-10 -46',emas.lit,3);
  gores(c,'M-3 -30 L1 -19 M5 -31 L9 -20 M14 -32 L18 -20',emas.lit,2.6);
  bulat(c,27,-26,7,kulit); c.restore();
}

export function turangga(c: C2, e: Enemy, t: number) {
  const gerak = e.st === 'move' || e.st === 'act', laju = gerak ? clamp(Math.abs(e.vx)/220,0,1) : 0;
  const ancang = e.st === 'wind' ? smooth(clamp(e.animT/0.32,0,1)) : 0;
  const terjang = e.st === 'act' && e.strike ? Math.abs(e.vx) / e.strike.lunge : 0;
  const goyah = e.st === 'stun' || e.st === 'hurt' || e.st === 'dead';
  const fase = e.st === 'act' ? e.t * 22 : e.animT * 8;
  const { tanah, h } = kuda(c, t, laju, terjang, fase, ancang, goyah);
  c.save(); c.translate(0, -tanah);
  wira(c, t, 0.05 + terjang*0.42 - ancang*0.22 + (goyah ? 0.62 : 0) + Math.sin(t*3)*0.02, goyah, {x:124,y:h-55});
  c.restore();
}

/** Ketinggian pelana dipakai kembali oleh kerangka Panji dan Anjani. */
export function tunggangan(c: C2, p: Player, t: number) {
  const laju = clamp(Math.abs(p.vx) / PACU.speed, 0, 1);
  c.save(); c.translate(p.x,p.y); c.scale(p.face,1);
  const { tanah, h } = kuda(c, t, laju, laju, p.t * 18, 0, false);
  const tali = [{ x: 50, y: -tanah-62 }, { x: 89, y: -tanah-44 }, { x: 124, y: h-tanah-55 }];
  line(c,tali,INK,6); line(c,tali,'#86eeff',2.5);
  c.restore();
  return p.y - tanah - 42;
}

function kuda(c: C2, t: number, laju: number, terjang: number, fase: number, ancang: number, goyah: boolean) {
  const napas = Math.sin(t*3);
  // Derap diagonal saat berjalan, pasangan kaki menyusul berurutan saat berpacu.
  const selang = Math.PI - terjang * 2.05;
  const tanah = 98 + Math.sin(2*fase)*laju*4 + napas*1.5 - (goyah ? 12 : 0);
  c.save(); c.translate(0,-tanah);
  const ekor = 14*Math.sin(t*4) - 44*laju;
  cel(c,P(`M-69 -29 Q-105 -38 -118 ${20+ekor} Q-126 ${45+ekor} -145 ${48+ekor} Q-122 ${52+ekor} -110 ${34+ekor} L-119 ${59+ekor} Q-90 ${50+ekor} -82 3 L-62 -8Z`),surai,2.5);
  kaki(c,-55,tanah,fase+Math.PI-selang,laju,false,true,0); kaki(c,48,tanah,fase-selang,laju,true,true,ancang*0.4);
  cel(c,P('M-77 -20 Q-74 -51 -26 -41 Q9 -37 47 -52 Q78 -50 75 -12 Q72 28 14 21 Q-22 24 -62 15 Q-82 9 -77 -20Z'),hitam,3,-8,-10);
  kaki(c,-66,tanah,fase+Math.PI,laju,false,false,0); kaki(c,57,tanah,fase,laju,true,false,ancang);
  const h = 12*terjang - 10*ancang + napas*2 + (goyah ? 14 : 0) + Math.cos(fase)*laju*3;
  c.save(); c.translate(0,h); kepalaKuda(c,t,laju); c.restore();
  cel(c,P('M-55 -42 Q-6 -34 26 -48 L31 -5 L-26 10 L-50 -7Z'),pelana,3);
  gores(c,'M-50 -35 L-45 -10 L-26 4 L24 -9 L23 -35',emas.lit,3);
  for(let i=0;i<4;i++) bulat(c,-41+i*10,-14+Math.sin(i)*6,3,emas);
  cel(c,P('M-42 -51 Q-12 -36 18 -55 L24 -42 Q-9 -27 -43 -40Z'),hitam);
  c.restore();
  return { tanah, h };
}
