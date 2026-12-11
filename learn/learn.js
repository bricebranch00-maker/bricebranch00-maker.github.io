/* Iron Roots & Co. Learn hub: vanilla JS, no libraries, works offline. */
(function(){
  'use strict';
  var d=document;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id){return d.getElementById(id);}
  function el(tag,cls,txt){var e=d.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
  var NS='http://www.w3.org/2000/svg';
  function sv(tag,attrs){var e=d.createElementNS(NS,tag);for(var k in attrs){e.setAttribute(k,attrs[k]);}return e;}

  /* ---------- 1. Fun tip of the day ---------- */
  var TIPS=[
    'The Penny Black, issued in Britain in 1840, is generally called the world\u2019s first adhesive postage stamp. It had no perforations: clerks cut the stamps apart with scissors.',
    'Stamps from Britain do not show the country\u2019s name. The monarch\u2019s portrait stands in for it, because Britain issued the very first stamps.',
    'The word \u201cphilately\u201d was coined in 1864 by a French collector, Georges Herpin, from Greek words meaning roughly \u201clove\u201d and \u201cfree of charge.\u201d A stamp shows the postage has already been paid.',
    'Collecting matchbooks and matchbox labels has its own name: phillumeny.',
    'A first day cover is an envelope with a new stamp on it, canceled on the stamp\u2019s first day of issue.',
    '\u201cSe-tenant\u201d is a French term for stamps of different designs that are printed joined together. Collectors often keep them as a connected strip or block.',
    'In 1918 the United States issued a 24-cent airmail stamp, and a single sheet of 100 was printed with the airplane upside down. It became famous as the \u201cInverted Jenny.\u201d',
    'Some stamp paper has a watermark, a design pressed into the paper while it was made. It is often visible only with a bright backlight or a few drops of watermark fluid made for stamps.',
    'Four well-known stamp catalogs: Scott (United States), Stanley Gibbons (Britain), Michel (Germany) and Yvert et Tellier (France). Many public libraries keep one in their reference section.',
    'On a used stamp, the postmark can tell you where and when it was mailed, if you can read it. A clear, light cancel is a nice find.',
    'Handle trading cards by the edges, then slide them into a soft sleeve and a rigid holder. Fingerprints and bent corners are the most common damage.',
    'Flip antiques over. The bottom or back often carries a maker\u2019s mark, a number or a date that points to who made it.'
  ];
  var tipText=$('tip-text'),tipBtn=$('tip-next'),tipCount=$('tip-count');
  if(tipText&&tipBtn){
    var now=new Date();
    var dayNum=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
    var ti=dayNum%TIPS.length;
    var showTip=function(){tipText.textContent=TIPS[ti];if(tipCount)tipCount.textContent='Tip '+(ti+1)+' of '+TIPS.length;};
    showTip();tipBtn.hidden=false;
    tipBtn.addEventListener('click',function(){ti=(ti+1)%TIPS.length;showTip();});
  }

  /* ---------- 2. Perforation gauge ---------- */
  var range=$('gauge-range'),gsvg=$('gauge-svg'),gout=$('gauge-out'),gread=$('gauge-readout');
  function fmtGauge(g){return (g%1===0)?String(g):String(Math.floor(g))+'\u00BD';}
  function drawGauge(){
    var g=parseFloat(range.value);
    var W=640,x0=40,mm=28,span=20*mm;           /* 2 cm window = 560 px */
    while(gsvg.lastChild&&gsvg.lastChild.nodeName!=='title'){gsvg.removeChild(gsvg.lastChild);}
    var defs=sv('defs',{});var cp=sv('clipPath',{id:'gauge-clip'});cp.appendChild(sv('rect',{x:x0,y:0,width:span,height:190}));defs.appendChild(cp);gsvg.appendChild(defs);
    /* stamp strip */
    gsvg.appendChild(sv('rect',{x:10,y:14,width:W-20,height:64,rx:4,fill:'#fff6e3',stroke:'#13201f','stroke-width':3}));
    gsvg.appendChild(sv('rect',{x:34,y:38,width:W-68,height:28,rx:2,fill:'#d3f1ec',stroke:'#0a6a66','stroke-width':2.5}));
    var gh=sv('g',{'clip-path':'url(#gauge-clip)'});
    var s=span/g;                                  /* spacing in px */
    var r=Math.max(3,Math.min(9,s*0.27));
    var n=0;
    for(var i=0;i<g+1;i++){var cx=x0+(i+0.5)*s;if(cx-r>=x0+span)break;gh.appendChild(sv('circle',{cx:cx,cy:14,r:r,fill:'#d3f1ec',stroke:'#13201f','stroke-width':2}));n++;}
    gsvg.appendChild(gh);
    /* ruler */
    var ry=118;
    gsvg.appendChild(sv('line',{x1:x0,y1:ry,x2:x0+span,y2:ry,stroke:'#13201f','stroke-width':3}));
    for(var m=0;m<=20;m++){var tx=x0+m*mm;var big=(m%10===0);var h=big?22:(m%5===0?15:9);gsvg.appendChild(sv('line',{x1:tx,y1:ry,x2:tx,y2:ry+h,stroke:'#13201f','stroke-width':big?3:2}));}
    [['0',0],['1 cm',10],['2 cm',20]].forEach(function(l){var t=sv('text',{x:x0+l[1]*mm,y:ry+42,'text-anchor':'middle','font-family':'Karla,Arial,sans-serif','font-size':'18','font-weight':'700',fill:'#13201f'});t.textContent=l[0];gsvg.appendChild(t);});
    /* brackets showing the 2 cm window */
    gsvg.appendChild(sv('path',{d:'M'+x0+' 92 V104 M'+(x0+span)+' 92 V104 M'+x0+' 98 H'+(x0+span),stroke:'#c2301c','stroke-width':3,fill:'none','stroke-linecap':'round'}));
    var sp=(20/g).toFixed(2);
    gout.textContent=fmtGauge(g);
    range.setAttribute('aria-valuetext','Gauge '+fmtGauge(g));
    var holes=(g%1===0)?(g+' holes'):(fmtGauge(g)+' holes');
    gread.textContent='Perf '+fmtGauge(g)+': '+holes+' fit in 2 cm, so each hole sits about '+sp+' mm from the next. '+(g<=9?'Big holes, wide apart.':(g>=14?'Holes packed close together.':'A middle-of-the-road gauge.'));
  }
  if(range&&gsvg){range.addEventListener('input',drawGauge);drawGauge();}

  /* ---------- 3. Condition checkup ---------- */
  var form=$('checkup-form');
  if(form){
    var qBack=$('q-back'),qCancel=$('q-cancel'),qPerfs=$('q-perfs'),qFaults=$('q-faults');
    var LBL={
      center:{strong:'Centering: even margins',ok:'Centering: a bit off, design clear of the perforations',check:'Centering: the design touches or is cut by the perforations'},
      back:{strong:'Back: full gum, no hinge sign',ok:'Back: gum with a hinge or hinge mark',check1:'Back: gum partly gone, creased or stained',check2:'Back: no gum'},
      cancel:{strong:'Cancellation: light and neat',ok:'Cancellation: heavier, most of the design shows',check:'Cancellation: heavy, covers much of the design'},
      perfs:{strong:'Perforations: all complete',ok:'Perforations: one or two short or pulled',check:'Perforations: several short or missing'},
      faults:{strong:'Faults: none seen',ok:'Faults: a faint stain or soft crease',check:'Faults: a clear tear, thin, hard crease or stain'}
    };
    var WORDS={
      center:{strong:'well centered',ok:'slightly off-center',check:'poorly centered'},
      back:{strong:'mint never hinged (MNH)',ok:'mint hinged (MH)',check1:'unused, gum disturbed',check2:'unused, no gum'},
      cancel:{strong:'used, light cancel',ok:'used, heavier cancel',check:'used, heavy cancel'},
      perfs:{strong:'complete perforations',ok:'a few short perfs',check:'several short perfs'},
      faults:{strong:'no faults noted',ok:'a minor fault noted',check:'faults noted'}
    };
    var SCORE={strong:2,ok:1,check:0,check1:0,check2:0};
    var NOTE={
      strong:'looks strong',ok:'is fine, with something to note',check:'deserves a closer look',check1:'deserves a closer look',check2:'deserves a closer look'
    };
    var val=function(n){var c=form.querySelector('input[name="'+n+'"]:checked');return c?c.value:null;};
    var update=function(){
      var kind=val('kind');
      var used=kind==='used',unused=kind==='unused';
      qBack.hidden=!unused;qCancel.hidden=!used;qPerfs.hidden=!kind;qFaults.hidden=!kind;
      var keys=(unused?['back']:(used?['cancel']:[])).concat(['center'],kind?['perfs','faults']:[]);
      var answered=keys.filter(function(k){return val(k);});
      var empty=$('result-empty'),body=$('result-body');
      if(!kind||answered.length===0){empty.hidden=false;body.hidden=true;empty.textContent=kind?'Answer the questions on the left. Your results show up here.':'Start with question 1. Your results show up here.';return;}
      empty.hidden=true;body.hidden=false;
      var total=keys.length,strong=0;
      var list=$('result-list');list.textContent='';
      var meter=$('meter');meter.textContent='';
      var words=[];
      keys.forEach(function(k){
        var v=val(k);var li=el('li','');
        if(v){
          if(SCORE[v]===2)strong++;
          var tag=el('span','badge '+(SCORE[v]===2?'b-strong':(SCORE[v]===1?'b-ok':'b-check')),SCORE[v]===2?'Strong':(SCORE[v]===1?'Fine':'Look closer'));
          li.appendChild(tag);li.appendChild(d.createTextNode(' '+LBL[k][v]));
          words.push(WORDS[k][v]);
        }else{li.appendChild(el('span','badge b-wait','Not answered'));li.appendChild(d.createTextNode(' '+({center:'Centering',back:'Back',cancel:'Cancellation',perfs:'Perforations',faults:'Faults'})[k]));}
        list.appendChild(li);
        var seg=el('span','seg '+(v?(SCORE[v]===2?'s-strong':(SCORE[v]===1?'s-ok':'s-check')):'s-wait'));meter.appendChild(seg);
      });
      $('meter-text').textContent=strong+' of '+total+' areas look strong'+(answered.length<total?' so far':'')+'.';
      var wl=words.slice();
      if(kind==='used'&&!val('cancel'))wl.unshift('used');
      if(kind==='unused'&&!val('back'))wl.unshift('unused');
      $('result-words').textContent=wl.length?wl.join(', ')+'.':'';
    };
    form.addEventListener('change',update);
    form.addEventListener('reset',function(){setTimeout(update,0);});
    update();
  }

  /* ---------- 4. Country quiz ---------- */
  var Q=[
    {n:'Helvetia',a:'Switzerland',t:'Helvetia is the Latin name for Switzerland. Latin avoids choosing one of the country\u2019s four national languages, and it is where the \u201cCH\u201d code comes from.'},
    {n:'Magyar',a:'Hungary',t:'Magyar is what Hungarians call themselves and their language.'},
    {n:'Nippon',a:'Japan',t:'Nippon is one of the two Japanese names for the country. The other is Nihon.'},
    {n:'Suomi',a:'Finland',t:'Suomi is the Finnish name for Finland.'},
    {n:'Sverige',a:'Sweden',t:'Sverige is the Swedish name for Sweden.'},
    {n:'Norge',a:'Norway',t:'Norge is the Norwegian name for Norway.'},
    {n:'Danmark',a:'Denmark',t:'Danmark is the Danish spelling of Denmark.'},
    {n:'Polska',a:'Poland',t:'Polska is the Polish name for Poland.'},
    {n:'\u00D6sterreich',a:'Austria',t:'\u00D6sterreich means \u201ceastern realm.\u201d'},
    {n:'Deutsches Reich',a:'Germany',t:'Deutsches Reich was the name of the German state from 1871 to 1945, and it appears on many German stamps made before 1945.'},
    {n:'\u00C9ire',a:'Ireland',t:'\u00C9ire is the Irish-language name for Ireland. You may also see it typed without the accent as Eire.'},
    {n:'Espa\u00F1a',a:'Spain',t:'Espa\u00F1a is the Spanish name for Spain.'},
    {n:'CCCP',a:'Soviet Union',t:'The four letters are Cyrillic: they read S-S-S-R, short for the Soviet Union. They only look like Latin C\u2019s.'},
    {n:'Nederland',a:'Netherlands',t:'Nederland is the Dutch name for the Netherlands.'},
    {n:'\u010Cesko\u0161lovensko',a:'Czechoslovakia',t:'Czechoslovakia split into the Czech Republic and Slovakia at the end of 1992.'}
  ];
  var POOL=['Switzerland','Hungary','Japan','Finland','Sweden','Norway','Denmark','Poland','Austria','Germany','Ireland','Spain','Soviet Union','Netherlands','Czechoslovakia','Iceland','Italy','France','Belgium','Greece','Portugal','Romania','Bulgaria','Turkey','Brazil','Mexico'];
  var qBox=$('quiz-box');
  if(qBox){
    var ROUND=8,order=[],pos=0,score=0,locked=false;
    var nameEl=$('quiz-name'),optsEl=$('quiz-opts'),fb=$('quiz-feedback'),nextB=$('quiz-next'),prog=$('quiz-progress'),done=$('quiz-done'),stage=qBox.querySelector('.quiz-stage');
    var shuffle=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;};
    var start=function(){order=shuffle(Q).slice(0,ROUND);pos=0;score=0;done.hidden=true;stage.hidden=false;prog.hidden=false;show();};
    var show=function(){
      locked=false;var q=order[pos];
      nameEl.textContent=q.n;
      prog.textContent='Stamp '+(pos+1)+' of '+order.length+' \u00B7 Score: '+score;
      fb.textContent='';fb.className='quiz-feedback';nextB.hidden=true;
      var wrong=shuffle(POOL.filter(function(c){return c!==q.a;})).slice(0,3);
      var choices=shuffle(wrong.concat([q.a]));
      optsEl.textContent='';
      choices.forEach(function(c){
        var li=el('li','');var b=el('button','quiz-opt',c);b.type='button';b.setAttribute('data-c',c);
        b.addEventListener('click',function(){pick(b,c);});li.appendChild(b);optsEl.appendChild(li);
      });
    };
    var pick=function(btn,c){
      if(locked)return;locked=true;var q=order[pos];var ok=(c===q.a);if(ok)score++;
      Array.prototype.forEach.call(optsEl.querySelectorAll('button'),function(b){
        b.disabled=true;
        if(b.getAttribute('data-c')===q.a){b.classList.add('is-right');b.insertBefore(d.createTextNode('\u2713 '),b.firstChild);}
        else if(b===btn){b.classList.add('is-wrong');b.insertBefore(d.createTextNode('\u2717 '),b.firstChild);}
      });
      fb.className='quiz-feedback '+(ok?'good':'bad');
      fb.textContent='';
      fb.appendChild(el('strong','',ok?'Correct! ':'Not quite. '));
      fb.appendChild(d.createTextNode((ok?'':'It is '+q.a+'. ')+q.t));
      prog.textContent='Stamp '+(pos+1)+' of '+order.length+' \u00B7 Score: '+score;
      nextB.textContent=(pos+1<order.length)?'Next stamp':'See my score';nextB.hidden=false;nextB.focus();
    };
    nextB.addEventListener('click',function(){
      pos++;
      if(pos<order.length){show();var q=$('quiz-q');if(q)q.focus({preventScroll:true});}
      else{
        stage.hidden=true;prog.hidden=true;done.hidden=false;
        var msg=score===order.length?'A perfect round!':(score>=order.length-2?'Great eye for stamps.':(score>=order.length/2?'Nice work. Try another round.':'Good start. Every round teaches a few more.'));
        $('quiz-score').textContent='You got '+score+' of '+order.length+' right. '+msg;
        $('quiz-done-h').focus();
      }
    });
    $('quiz-again').addEventListener('click',function(){start();var q=$('quiz-q');if(q)q.focus({preventScroll:true});});
    start();
  }

  /* ---------- 5. How-to open/close all ---------- */
  Array.prototype.forEach.call(d.querySelectorAll('[data-open],[data-close]'),function(b){
    b.addEventListener('click',function(){
      var open=b.hasAttribute('data-open');var id=b.getAttribute(open?'data-open':'data-close');var box=$(id);if(!box)return;
      Array.prototype.forEach.call(box.querySelectorAll('details'),function(x){x.open=open;});
    });
  });
})();
