/* VES - Footer garden (Nov 27): each flower is its own element, coded in.
   Flowers GROW up out of the footer black one by one when it scrolls in
   (stems rise, heads bloom with springy squash+stretch) and sink back in
   when it leaves. Ambient bamboo-in-the-wind sway; flowers lean away from
   a passing cursor. Heads are grabbable: pull one and the STEM BENDS like
   liquid - slice-by-slice deformation on a canvas, base rooted in the
   ground, head lagging after your hand. Let go and it wobbles back upright.
   Pull hard enough and it PLUCKS off with a pop - follows your cursor,
   and when you let go it falls with gravity, tips over onto its side and
   rests at the bottom of the page. Plucked flowers stay plucked until
   refresh. No-JS fallback: flowers just show. */
(function(){
  var garden = document.getElementById('footGarden');
  if(!garden){ return; }
  var flowers = [].slice.call(garden.querySelectorAll('.fg-flower'));
  var N = flowers.length;
  if(!N){ return; }
  flowers.forEach(function(f){ f.addEventListener('dragstart', function(e){ e.preventDefault(); }); });

  var SLICES = 26;

  var st = flowers.map(function(){
    return {
      mode:'rooted',            // rooted | held | flying | landed
      g:1, gv:0, gDelay:0, shown:true,   // growth spring (0 = in the ground)
      bend:0, bendV:0,          // liquid bend: head offset px from straight
      stretch:0, stretchV:0,    // stem stretch factor
      canvas:null, ctx:null, cw:0, ch:0, ox:0, oy:0, fixed:false,
      baseX:0, baseY:0, w:0, h:0,
      hx:0, hy:0, hvx:0, hvy:0, popT:0,  // held head position (doc px)
      fx:0, fy:0, fvx:0, fvy:0, spin:0, spinV:0, rest:0, restV:0
    };
  });
  var populated = true;

  function setGrowTargets(on, stagger){
    flowers.forEach(function(f,i){
      if(st[i].mode !== 'rooted' || st[i].canvas){ return; }
      st[i].gDelay = performance.now() + i*stagger;
      st[i].shown = on;
    });
  }

  if('IntersectionObserver' in window){
    st.forEach(function(s){ s.g = 0; });
    populated = false;
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting && !populated){
          populated = true;
          setGrowTargets(true, 300);
        } else if(!en.isIntersecting && populated){
          populated = false;
          setGrowTargets(false, 80);
        }
      });
    }, {threshold: 0.6});
    io.observe(garden);
  }

  /* ---- liquid deform canvas (rooted bend; sits over the garden, doc coords) ---- */
  function makeCanvas(i){
    var s = st[i], f = flowers[i];
    var r = f.getBoundingClientRect();
    s.w = r.width; s.h = r.height;
    s.baseX = r.left + r.width/2 + window.scrollX;
    s.baseY = r.bottom + window.scrollY;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var padX = Math.ceil(s.w * 1.6), padTop = Math.ceil(s.h * 1.0);
    var cw = Math.ceil(s.w) + padX*2, ch = Math.ceil(s.h) + padTop + 4;
    var c = document.createElement('canvas');
    c.width = cw * dpr; c.height = ch * dpr;
    c.style.cssText = 'position:absolute;z-index:6;pointer-events:none;'
      + 'left:' + (s.baseX - cw/2) + 'px;top:' + (s.baseY - ch + 2) + 'px;'
      + 'width:' + cw + 'px;height:' + ch + 'px;';
    document.body.appendChild(c);
    var ctx = c.getContext('2d');
    ctx.scale(dpr, dpr);
    s.canvas = c; s.ctx = ctx; s.cw = cw; s.ch = ch; s.fixed = false;
    s.ox = cw/2; s.oy = ch - 2;
    f.style.opacity = '0';
    f.style.clipPath = 'none';
  }

  /* ---- flight canvas (held/flying/landed; fixed position, never grows the page) ---- */
  function makeFlyCanvas(i){
    var s = st[i];
    if(s.canvas){ s.canvas.remove(); }
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var D = Math.ceil(Math.max(s.w, s.h) * 1.4);
    var cw = Math.ceil(s.w) + D, ch = Math.ceil(s.h) + D;
    var c = document.createElement('canvas');
    c.width = cw * dpr; c.height = ch * dpr;
    c.style.cssText = 'position:fixed;z-index:70;pointer-events:none;'
      + 'width:' + cw + 'px;height:' + ch + 'px;left:-9999px;top:-9999px;';
    document.body.appendChild(c);
    var ctx = c.getContext('2d');
    ctx.scale(dpr, dpr);
    s.canvas = c; s.ctx = ctx; s.cw = cw; s.ch = ch; s.fixed = true;
  }

  function drawBent(i){
    var s = st[i], ctx = s.ctx, f = flowers[i];
    var W = s.w, H = s.h, Hs = H * (1 + s.stretch);
    ctx.clearRect(0, 0, s.cw, s.ch);
    var sliceHimg = f.naturalHeight / SLICES;
    for(var j = 0; j < SLICES; j++){
      var t = j / (SLICES - 1);            // 0 = base, 1 = head
      var px = s.ox + s.bend * Math.pow(t, 2.1);
      var py = s.oy - Hs * t;
      var rot = (s.bend / Math.max(80, H)) * 0.9 * Math.pow(t, 1.6);
      var wS = 1 - 0.34 * s.stretch * t;
      var sy = f.naturalHeight - (j + 1) * sliceHimg;
      var shCss = Hs / SLICES + 0.7;
      ctx.save();
      ctx.translate(px, py - shCss/2);
      ctx.rotate(rot);
      ctx.scale(wS, 1);
      ctx.drawImage(f, 0, sy, f.naturalWidth, sliceHimg, -W/2, -shCss/2, W, shCss);
      ctx.restore();
    }
  }

  function drawWhole(i, rot, sx, sy, pop){
    var s = st[i], ctx = s.ctx, f = flowers[i];
    ctx.clearRect(0, 0, s.cw, s.ch);
    ctx.save();
    ctx.translate(s.cw/2, s.ch/2);
    ctx.rotate(rot);
    ctx.scale(sx * pop, sy * pop);
    ctx.drawImage(f, -s.w/2, -s.h/2, s.w, s.h);
    ctx.restore();
  }

  function placeFlyCanvas(i){
    var s = st[i];
    s.canvas.style.left = (s.fx - s.cw/2 - window.scrollX) + 'px';
    s.canvas.style.top = (s.fy - s.ch/2 - window.scrollY) + 'px';
  }

  /* ---- pointer: grab heads, pull, pluck, drop ---- */
  var mx = -9999, my = -9999, mvx = 0, lastX = null, lastT = 0;
  var drag = null; // {i}
  addEventListener('pointermove', function(e){
    var now = performance.now();
    if(lastX !== null && now > lastT){
      mvx = mvx*0.7 + ((e.clientX - lastX) / Math.max(1,(now-lastT))) * 0.3;
    }
    mx = e.clientX; my = e.clientY; lastX = e.clientX; lastT = now;
  }, {passive:true});

  flowers.forEach(function(f, i){
    f.addEventListener('pointerdown', function(e){
      var s = st[i];
      if(s.mode !== 'rooted' || s.canvas || s.g < 0.6){ return; }
      var fr = f.getBoundingClientRect();
      if((e.clientY - fr.top) > fr.height * 0.62){ return; } // heads only
      drag = { i:i };
      try{ f.setPointerCapture(e.pointerId); }catch(_){}
      f.style.cursor = 'grabbing';
      makeCanvas(i);
      e.preventDefault();
    });
    f.addEventListener('pointerup', function(){
      if(!drag || drag.i !== i){ return; }
      var s = st[i];
      if(s.mode === 'held'){
        /* drop it - gravity takes it to the bottom of the page */
        s.mode = 'flying';
        s.fvx = s.hvx * 0.9; s.fvy = Math.min(s.hvy * 0.9, 0);
        s.spin = 0; s.spinV = s.hvx * 0.25;
      } else if(s.mode === 'rooted' && s.canvas && s.fixed){
        /* grabbed but let go without a real pull: hand it back */
        s.canvas.remove(); s.canvas = null; s.ctx = null;
        f.style.opacity = ''; f.style.transform = ''; f.style.clipPath = 'none';
      }
      f.style.cursor = 'grab';
      drag = null;
    });
    f.addEventListener('pointercancel', function(){
      if(drag && drag.i === i){ flowers[i].style.cursor = 'grab'; drag = null; }
    });
  });

  var t0 = performance.now(), last = t0;
  var KG = 58, DG = 9.5;    // grow spring: overshoots, settles with a wobble
  (function frame(now){
    requestAnimationFrame(frame);
    var dt = Math.min((now-last)/1000, .04); last = now;
    var t = (now-t0)/1000;
    var gr = garden.getBoundingClientRect();
    var docH = document.documentElement.scrollHeight;
    var scrollY = window.scrollY;
    var anyCanvas = st.some(function(s){ return !!s.canvas; });
    var offscreen = gr.bottom < -120 || gr.top > innerHeight + 120;
    if(offscreen && !anyCanvas){ return; }
    mvx *= Math.pow(0.02, dt);
    for(var i = 0; i < N; i++){
      var s = st[i];
      var f = flowers[i];

      if(s.mode === 'flying' || s.mode === 'landed'){
        if(s.mode === 'flying'){
          s.fvy += 2100 * dt;
          s.fx += s.fvx * dt; s.fy += s.fvy * dt;
          s.spin += s.spinV * dt;
          var floorY = docH - 16 - s.h/2;      // bottom of the page
          if(s.fy >= floorY && s.fvy > 0){
            s.fy = floorY;
            if(Math.abs(s.fvy) > 240){
              s.fvy = -s.fvy * 0.32;           // little bounce
              s.fvx *= 0.55; s.spinV *= 0.5;
            } else {
              s.mode = 'landed'; s.fvx = 0; s.fvy = 0; s.spinV = 0;
              /* tip over onto its side: spring to a resting tilt, slight overshoot */
              s.rest = (s.spin >= 0 ? 1 : -1) * (78 + Math.random() * 14);
              s.restV = s.spinV * 0.4;
            }
          }
          placeFlyCanvas(i);
          drawWhole(i, s.spin * Math.PI/180, 1, 1, 1);
        } else {
          /* landed: ease the fall-over, then rest on its side */
          var KTIP = 90, DTIP = 7.5;
          s.restV += ((s.rest - s.spin) * KTIP - s.restV * DTIP) * dt;
          s.spin += s.restV * dt;
          var tipAmt = Math.min(1, Math.abs(s.spin) / 85);
          s.fy += (docH - 14 - (s.h/2 - tipAmt * (s.h - s.w) * 0.32) - s.fy) * Math.min(1, dt * 8);
          placeFlyCanvas(i);
          drawWhole(i, s.spin * Math.PI/180, 1, 1, 1);
        }
        continue;
      }

      if(s.mode === 'held'){
        /* head springs after the cursor - laggy, alive */
        var KH = 170, DH = 14;
        var ty = my + scrollY, tx = mx + window.scrollX;
        s.hvx += ((tx - s.hx) * KH - s.hvx * DH) * dt;
        s.hvy += ((ty - s.hy) * KH - s.hvy * DH) * dt;
        s.hx += s.hvx * dt; s.hy += s.hvy * dt;
        s.fx = s.hx; s.fy = s.hy;
        var tilt = Math.max(-38, Math.min(38, s.hvx * 0.05));
        var spd = Math.hypot(s.hvx, s.hvy);
        var sq = 1 + Math.min(0.22, spd / 3200);
        /* pluck pop: a quick juicy scale burst right after the rip */
        var pop = 1 + 0.3 * Math.exp(-(now - s.popT) / 110);
        placeFlyCanvas(i);
        drawWhole(i, tilt * Math.PI/180, 1/sq, sq, pop);
        continue;
      }

      /* rooted */
      var pulling = drag && drag.i === i && s.canvas;

      var gTarget = (s.shown && now >= s.gDelay && !pulling) ? 1 : (pulling ? s.g : 0);
      if(!pulling){
        s.gv += ((gTarget - s.g) * KG - s.gv * DG) * dt;
        s.g += s.gv * dt;
      }
      var g = Math.max(0, s.g);

      if(pulling){
        /* liquid pull: head target from cursor, base stays grounded */
        var dxp = (mx + window.scrollX) - s.baseX;
        var dyp = (my + scrollY) - s.baseY;
        var dist = Math.hypot(dxp, dyp);
        var bendT = Math.max(-s.h * 0.95, Math.min(s.h * 0.95, dxp * 0.9));
        var stretchT = Math.max(-0.18, Math.min(0.62, (dist - s.h) / s.h * 0.8));
        var KB = 210, DB = 19;                  // hand on the stem: tight
        s.bendV += ((bendT - s.bend) * KB - s.bendV * DB) * dt;
        s.bend += s.bendV * dt;
        s.stretchV += ((stretchT - s.stretch) * KB - s.stretchV * DB) * dt;
        s.stretch += s.stretchV * dt;
        /* PLUCK: rip off with a pop and a little upward hop */
        var pluckAt = Math.max(150, s.h * 0.72);
        if(dist > pluckAt){
          s.mode = 'held';
          s.popT = now;
          makeFlyCanvas(i);
          s.hx = s.baseX + s.bend; s.hy = s.baseY - s.h * (1 + s.stretch) * 0.9;
          s.fx = s.hx; s.fy = s.hy;
          s.hvx = 0; s.hvy = -170;
          s.bend = 0; s.bendV = 0; s.stretch = 0; s.stretchV = 0;
          continue;
        }
        drawBent(i);
        continue;
      }

      if(s.canvas){
        /* released upright: loose jelly spring back to straight, then hand the img back */
        var KR = 88, DR = 5.4;
        s.bendV += ((0 - s.bend) * KR - s.bendV * DR) * dt;
        s.bend += s.bendV * dt;
        s.stretchV += ((0 - s.stretch) * KR - s.stretchV * DR) * dt;
        s.stretch += s.stretchV * dt;
        drawBent(i);
        if(Math.abs(s.bend) < 0.4 && Math.abs(s.bendV) < 2 && Math.abs(s.stretch) < 0.006 && Math.abs(s.stretchV) < 0.02){
          s.canvas.remove(); s.canvas = null; s.ctx = null;
          f.style.opacity = '';
        }
        continue;
      }

      /* plain rooted: grow reveal + wind + cursor lean, cheap transforms */
      var clipT = (1 - Math.min(1, g)) * 100;
      var stretch = Math.max(-0.35, Math.min(0.65, s.gv * 0.14));
      var grow = 0.72 + 0.28 * g;
      var sy = grow * (1 + stretch);
      var sx = grow * (1 - stretch * 0.5);
      var rot = Math.sin(t*0.8 + i*1.7)*0.7 + Math.sin(t*0.47 + i*3.1)*0.4;
      var fr2 = f.getBoundingClientRect();
      var fx2 = fr2.left + fr2.width/2;
      var dx2 = (fx2 - mx) / 240;
      var gg = Math.exp(-dx2*dx2);
      rot += (dx2 >= 0 ? 1 : -1) * gg * (1.1 + Math.min(3.2, Math.abs(mvx)*6));
      f.style.clipPath = clipT > 0.2 ? 'inset(' + clipT.toFixed(2) + '% 0 0 0)' : 'none';
      f.style.transform = 'rotate(' + rot.toFixed(3) + 'deg) scale(' + sx.toFixed(4) + ',' + sy.toFixed(4) + ')';
      f.style.opacity = g <= 0.001 ? '0' : '1';
    }
  })(t0);
})();
