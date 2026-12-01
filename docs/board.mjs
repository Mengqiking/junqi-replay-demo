import {sample} from './sample.mjs';
const BOARD = {...sample.board, byId:new Map(sample.board.nodes.map(n=>[n.id,n]))};

export const seats = {north:'北家',east:'东家',south:'南家',west:'西家'};
export const outcomes = {move:'移动',attacker:'攻方存活',defender:'守方存活',both:'双方阵亡'};
export const $ = id => document.getElementById(id);
export const nameOf = type => sample.names[type] ?? '暗子';
export function cell(id) {
  const n=BOARD.byId.get(id);
  return n ? (n.seat ? seats[n.seat][0] : '中') + String(n.row+1) + '·' + String(n.col+1) : '离盘';
}
export function el(tag,text,className) {
  const n=document.createElement(tag);
  if(text !== undefined) n.textContent=text;
  if(className) n.className=className;
  return n;
}
export function button(text,action,className) {
  const b=el('button',text,className);
  b.type='button';
  b.addEventListener('click',action);
  return b;
}
function center(n) {
  const x=n.seat?n.x:6+2*n.col, y=n.seat?n.y:6+2*n.row;
  return [(x+0.8)/17.6,(y+0.8)/17.6];
}
export function makeBoard(host,onSquare) {
  const canvas=el('canvas');
  canvas.width=canvas.height=1000;
  host.append(canvas);
  const ctx=canvas.getContext('2d');
  const point=id=>center(BOARD.byId.get(id)).map(x=>x*1000);
  function segment(a,b,color,width,dash=[]) {
    const [x,y]=point(a),[u,v]=point(b);
    ctx.beginPath();ctx.setLineDash(dash);ctx.strokeStyle=color;ctx.lineWidth=width;
    ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();ctx.setLineDash([]);
  }
  for(const line of BOARD.roads){const [a,b]=line.split('|');segment(a,b,'#91a591',1.9);}
  for(const line of BOARD.rails){
    const [a,b]=line.split('|');segment(a,b,'#788570',5);segment(a,b,'#dfe8d7',2,[4,5]);
  }
  const squares=new Map();
  for(const n of BOARD.nodes){
    const [x,y]=center(n),u=x*1000,v=y*1000;
    ctx.strokeStyle='#819680';ctx.fillStyle='#eaf0e3';ctx.lineWidth=2;
    ctx.beginPath();
    if(n.kind==='camp')ctx.arc(u,v,12,0,Math.PI*2);
    else ctx.rect(u-6,v-6,12,12);
    ctx.fill();ctx.stroke();
    const sq=button('',()=>onSquare(n.id),'square empty');
    sq.style.left=(100*x)+'%';sq.style.top=(100*y)+'%';sq.dataset.cell=n.id;
    sq.tabIndex=squares.size===0?0:-1;
    sq.addEventListener('focus',()=>{for(const item of squares.values())item.tabIndex=item===sq?0:-1;});
    host.append(sq);squares.set(n.id,sq);
  }
  host.addEventListener('keydown',event=>{
    const axes={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[1,-1],ArrowDown:[1,1]};
    if(!Object.hasOwn(axes,event.key)||!event.target.dataset?.cell)return;
    const [axis,sign]=axes[event.key],origin=point(event.target.dataset.cell);
    let best=null,shortest=Infinity;
    for(const node of BOARD.nodes){
      const to=point(node.id),ahead=(to[axis]-origin[axis])*sign,side=Math.abs(to[1-axis]-origin[1-axis]);
      if(ahead<=0)continue;
      const distance=ahead+side*2.3;
      if(distance<shortest){best=node.id;shortest=distance;}
    }
    event.preventDefault();event.stopPropagation();if(best)squares.get(best).focus();
  });
  for(const [txt,x,y] of [['北',29,8],['西',8,29],['东',89,65],['南',65,89]]){
    const mark=el('span',txt,'compass');mark.style.left=x+'%';mark.style.top=y+'%';host.append(mark);
  }
  return function draw(view,selected,targets=[],marks={}) {
    const byPos=new Map(view.pieces.filter(p=>p.position).map(p=>[p.position,p]));
    const unseen=new Set(view.unseen??[]);
    const last=view.history.at(-1);
    for(const [id,sq] of squares){
      const p=byPos.get(id), known=p?.candidates.length===1, unverified=unseen.has(id);
      const label=p?(known?nameOf(p.candidates[0]):seats[p.owner][0]):unverified?'?':'';
      sq.textContent=label;
      const badges=[['actual-from',marks.actual?.from,'实战起点'],['actual-to',marks.actual?.to,'实战终点'],
        ['recommended-from',marks.recommendation?.from,'候选起点'],['recommended-to',marks.recommendation?.to,'候选终点']]
        .filter(([,position])=>position===id);
      sq.className=['square',p?p.owner:'empty',unverified?'unseen':'',p&&!known?'unknown':'',p&&selected===p.id?'selected':'',id===last?.to?'destination':'',id===last?.from?'origin':'',targets.includes(id)?'target':'',...badges.map(([name])=>name)].filter(Boolean).join(' ');
      sq.setAttribute('aria-label',cell(id)+' '+(p?seats[p.owner]+' '+(known?label:'暗子'):unverified?'图外或未核实棋格':'空位'));
      if(badges.length)sq.setAttribute('aria-description',badges.map(([, ,text])=>text).join('，'));
      else sq.removeAttribute('aria-description');
      sq.setAttribute('aria-pressed',String(Boolean(p)&&selected===p.id));
    }
  };
}
export function showPiece(view,selected,onEvidence) {
  const p=view.pieces.find(p=>p.id===selected), panel=$('piece-info');
  panel.replaceChildren(); $('piece-owner').textContent=p?seats[p.owner]:'';
  if(!p){panel.append(el('p','点一枚棋子，可查看这个座位当前掌握的身份线索。','hint'));return;}
  panel.append(el('strong',(p.candidates.length===1?nameOf(p.candidates[0]):'身份待定')+' · '+cell(p.position)));
  const tags=el('div',undefined,'badges');
  for(const type of p.candidates)tags.append(el('span',nameOf(type),'badge'));
  panel.append(tags);
  const evidence=el('div',undefined,'evidence');
  for(const e of p.evidence)evidence.append(button((e.ply?'第 '+e.ply+' 手':view.format?'摆局时':'布阵')+' · '+e.text,()=>onEvidence(e.ply)));
  if(!evidence.children.length)evidence.append(el('p','暂时没有进一步的公开线索。','hint'));
  panel.append(evidence);
}
