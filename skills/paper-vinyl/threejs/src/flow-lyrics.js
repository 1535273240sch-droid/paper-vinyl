// Each caption has one entrance, a readable hold and a downward exit. Seek uses film time.
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => { const t = clamp(x); return t*t*(3-2*t); };

export function activeRows(lines, time) {
  let lo=0, hi=lines.length;
  while (lo < hi) {
    const mid=(lo+hi)>>>1;
    if (lines[mid].start <= time) lo=mid+1;
    else hi=mid;
  }
  const rows=[];
  for (let i=Math.max(0,lo-2); i<lo; i++) {
    const line=lines[i], next=lines[i+1];
    const end=line.end ?? next?.start ?? line.start+4;
    const release=next ? Math.min(next.start,end+.2) : Math.max(line.start+.08,end-.48);
    if (time < release) {
      const enter=Math.min(.36,(release-line.start)*.32);
      const elapsed=time-line.start;
      const y=-.55+.60*ease(elapsed/Math.max(.01,enter))+.09*clamp(elapsed/Math.max(.01,release-line.start));
      rows.push({text:line.text,y,alpha:.22+.78*ease(elapsed/Math.max(.01,enter)),current:true});
    } else {
      const continuous=next && next.start<=end+.80;
      const nextEnd=next?.end ?? (next ? next.start+4 : end);
      const tail=continuous ? nextEnd+(lines[i+2] ? .65 : -.48) : next ? release+1.15 : end+.35;
      const until=Math.min(tail, lines[i+2]?.start ?? Infinity);
      const length=until-release;
      if (length <= 0 || time>=until) continue;
      const elapsed=time-release, fraction=elapsed/length;
      const fadeLength=Math.min(.68,length*.45);
      const fade=ease((elapsed-length+fadeLength)/fadeLength);
      const y=.14+.79*ease(elapsed/Math.min(.46,length*.36))+.18*fraction+.35*fade;
      rows.push({text:line.text,y,alpha:(1-.27*ease(elapsed/.4))*(1-fade),current:false});
    }
  }
  return rows;
}

export function drawFlowLyrics(pen, width, height, lines, time) {
  const size=Math.min(width*.0325,height*.059);
  const row=size*1.67, left=width*.048, base=height*.513;
  pen.save();
  pen.textAlign='left';
  pen.textBaseline='middle';
  pen.font='500 '+size+'px "Noto Serif CJK SC","Songti SC","SimSun",serif';
  pen.beginPath();
  pen.rect(left-2,base-row*.82,width*.324,row*2.42);
  pen.clip();
  for (const line of activeRows(lines,time)) {
    pen.globalAlpha=line.alpha;
    pen.fillStyle=line.current ? '#fff2dc' : '#d7bf9a';
    pen.fillText(line.text,left,base+row*line.y,width*.315);
  }
  pen.restore();
}

export function validLines(lines) {
  return Array.isArray(lines) && lines.every((line,i) => line && typeof line.text==='string' &&
    line.text.trim().length>0 && Number.isFinite(line.start) && line.start>=0 &&
    (i===0 || line.start>lines[i-1].start) && (line.end===undefined || (Number.isFinite(line.end) && line.end>line.start)));
}

export function validCueSheet(cues) {
  const orderedTimes=a=>Array.isArray(a) && a.every((t,i)=>
    Number.isFinite(t) && t>=0 && (i===0 || t>=a[i-1]));
  return Boolean(cues && Number.isFinite(cues.land) && cues.land>=0 &&
    orderedTimes(cues.attacks) && orderedTimes(cues.replies) &&
    (cues.lines===undefined || validLines(cues.lines)) &&
    [cues.title,cues.artist].every(value=>value===undefined || typeof value==='string'));
}
