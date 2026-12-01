import {sample} from './sample.mjs';
import {$, makeBoard, showPiece, cell, seats, outcomes} from './board.mjs';

const lessonPiece = sample.history[1].from;
let ply = 1;
let selected = lessonPiece;
let current;

const board = makeBoard($('board'), square => {
  selected = current.pieces.find(piece => piece.position === square)?.id ?? null;
  render();
});

function render() {
  const seat = $('seat').value;
  const byId = new Map();
  for (const changes of sample.views[seat].slice(0, ply + 1)) {
    for (const piece of changes) byId.set(piece.id, piece);
  }
  current = {seat, ply, pieces:[...byId.values()], history:sample.history.slice(0, ply)};
  const last = current.history.at(-1);
  $('count').textContent = '第 ' + ply + ' / ' + sample.history.length + ' 手';
  $('move').textContent = last
    ? seats[last.seat] + '从' + cell(last.from) + '走到' + cell(last.to) + '。' +
      (last.engineerTurn ? '这次铁路换线确定了工兵身份。' : outcomes[last.outcome] + '。')
    : '初始布阵，尚未走子。';
  $('prev').disabled = ply === 0;
  $('next').disabled = ply === sample.history.length;
  $('step').value = ply;
  board(current,selected);
  showPiece(current,selected,jump);
}

function jump(step) {
  ply = Math.max(0,Math.min(sample.history.length,Number(step)));
  render();
}

$('prev').addEventListener('click',()=>jump(ply-1));
$('next').addEventListener('click',()=>jump(ply+1));
$('step').addEventListener('input',event=>jump(event.target.value));
$('seat').addEventListener('change',render);
$('lesson').addEventListener('click',()=>{
  $('seat').value='south';
  selected=lessonPiece;
  jump(1);
});
render();
