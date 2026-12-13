/*
  Example: "Turn Claude Into Your Design Team" (9 skills, 11 slides).
  Copy this file into a new carousel folder and change the text.

  Slide order is always: cover, one slide per item, CTA.
  Each item's media box (the browser window, 936x422 visible) is ONE of:
    shot: a website screenshot (from scripts/capture.mjs) with a camera move
          src  image path, w = page width in CSS px (1440 for captures, or the image's real width)
          cam  [[time, scale, x, y], ...]  x/y = top-left page px that is visible. scale .65 = whole 1440 page width
          ring [x, y, w, h] optional orange highlight drawn around a page region, ringAt = when it draws
    demo: { html, anim(h, at) }  a small built UI. h = {tl, $, $$, rise, pop, type, count, E, pad}
    html: static HTML string
*/
window.CAROUSEL = {
  brand: { name: 'Your Name', handle: '@yourhandle', avatar: 'assets/avatar.png', verified: false },   // new.mjs fills this from your brand
  duration: 8,
  keyword: 'DESIGN',
  labels: { item: 'Skill', useFor: 'USE IT FOR', swipeNext: 'Swipe for the next skill', swipeLast: 'Swipe to get all 9', statLabel: 'installs', added: 'Added' },

  cover: {
    l1: 'Turn Claude Into', l2: 'Your Design Team.',
    sub: '9 free skills. One command each.',
    cmd: 'npx skills add anthropics/skills --skill frontend-design',
    swipe: 'Swipe for skill 1',
  },

  items: [
    { name: 'Taste', by: 'leonxlnx', l1: 'Taste', l2: 'Kill The AI Look.', sub: 'Claude gets a real eye for palette, type and layout.',
      stat: '5.4M', icon: 'assets/ic_taste.webp', url: 'tasteskill.dev',
      cmd: 'npx skills add leonxlnx/taste-skill', use: 'Landing pages, portfolios and product sites.',
      shot: { src: 'assets/taste.png', w: 1440, cam: [[0,.65,0,0],[1.6,.65,0,0],[4.2,.86,128,40],[7.9,.86,128,150]] } },

    { name: 'Frontend Design', by: 'Anthropic', l1: 'Frontend Design', l2: 'Straight From Anthropic.', sub: 'Bold type and color choices, never a template look.',
      stat: '1.2M', icon: 'spark', url: 'skills.sh',
      cmd: 'npx skills add anthropics/skills --skill frontend-design', use: 'Any new UI you build with Claude.',
      shot: { src: 'assets/sk_frontend.png', w: 1440, cam: [[0,.66,90,40],[1.7,.66,90,40],[3.4,1.45,830,170],[7.9,1.52,836,176]], ring: [1028,228,250,184], ringAt: 3.3 } },

    { name: 'UX Designer', by: 'szilu', l1: 'UX Designer', l2: 'Checks Your Flow.', sub: 'Contrast, touch targets and error states, handled.',
      stat: '1.4K', icon: 'assets/av_szilu.png', url: 'ux audit',
      cmd: 'npx skills add szilu/ux-designer-skill', use: 'Sign-ups, forms, dashboards and onboarding.',
      demo: {
        html: `<div class="abs" style="inset:0;background:#fff">
          <div class="abs" style="left:40px;top:34px;width:390px">
            <div style="font:700 28px/1 var(--head);letter-spacing:-.03em;margin-bottom:22px">Create account</div>
            <div style="border:1.5px solid #DDD8D2;border-radius:12px;padding:15px 18px;font:400 20px var(--body);color:#9B968F;margin-bottom:14px">Email</div>
            <div id="upw" style="border:1.5px solid #DDD8D2;border-radius:12px;padding:15px 18px;font:400 20px var(--body);color:#9B968F">Password</div>
            <div id="uerr" style="color:#C2412D;font:500 17px var(--body);margin-top:10px">Use 8+ characters with one number.</div>
            <div id="ubtn" style="margin-top:20px;background:#0F0F10;color:#fff;font:600 21px/1 var(--body);text-align:center;padding:19px;border-radius:12px">Sign up</div>
          </div>
          <div class="abs" style="left:490px;top:40px">
           ${['WCAG 2.2 AA contrast','Touch targets 44px+','Clear error states','No dark patterns','RTL and i18n ready'].map(t=>`<div style="display:flex;align-items:center;gap:16px;margin-bottom:24px;font:600 24px/1 var(--body)"><div style="width:38px;height:38px;border-radius:50%;background:#F1EEEA;position:relative"><div class="uck" style="position:absolute;inset:0;border-radius:50%;background:#2DB36A;display:grid;place-items:center;color:#fff;font:700 19px var(--body)">✓</div></div><span class="ut">${t}</span></div>`).join('')}
          </div></div>`,
        anim(h, at) {
          h.tl.set('#uerr', {opacity:0}, 0);
          h.tl.to('#upw', {borderColor:'#D9826A', duration:.25}, at+.6); h.rise('#uerr', at+.6, {y:-6, d:.4});
          h.tl.to('#ubtn', {boxShadow:'0 0 0 5px #BFE8D0', duration:.3}, at+1.0);
          h.$$('.uck').forEach((e,i)=>{ h.pop(e, at+1.2+i*.45, {from:0}); h.tl.fromTo(h.$$('.ut')[i], {opacity:.35}, {opacity:1, duration:.3}, at+1.2+i*.45); });
        } } },

    { name: 'App Store', by: 'ParthJadhav', l1: 'App Store', l2: 'Screenshots, Done.', sub: 'An editor that exports every App Store and Play size.',
      stat: '14.3K', icon: 'assets/av_ParthJadhav.png', url: 'app-store-screenshots',
      cmd: 'npx skills add ParthJadhav/app-store-screenshots', use: 'Launching any iOS or Android app.',
      shot: { src: 'assets/appstore_example.png', w: 1920, cam: [[0,.488,0,0],[1.7,.488,0,0],[4.0,.78,300,60],[7.9,.78,760,90]] } },

    { name: 'UI UX Pro Max', by: 'nextlevelbuilder', l1: 'UI UX Pro Max', l2: 'A Design Brain.', sub: 'Styles, palettes and fonts matched to your product.',
      stat: '819.9K', icon: 'assets/ic_uupm.svg', url: 'uupm.cc',
      cmd: 'npx skills add nextlevelbuilder/ui-ux-pro-max-skill', use: 'Picking a style before you build.',
      shot: { src: 'assets/uupm.png', w: 1440, cam: [[0,.65,0,0],[1.7,.65,0,0],[4.6,.65,0,560],[7.9,.8,140,640]] } },

    { name: 'Theme Factory', by: 'Anthropic', l1: 'Theme Factory', l2: '10 Themes, One Click.', sub: 'Restyle slides, docs and pages with a ready theme.',
      stat: '111.5K', icon: 'spark', url: 'theme-showcase.pdf',
      cmd: 'npx skills add anthropics/skills --skill theme-factory', use: 'Decks, reports and landing pages.',
      demo: {
        html: `<div class="abs" style="inset:0;background:#F6F4F1">${[
          ['Modern Minimalist','#FFFFFF','#1E1E1E',['#2E3440','#6B7A8F','#C8CED6','#FFFFFF'],-3],
          ['Golden Hour','#4A3B30','#F4B544',['#F4B544','#D98C7A','#E7C9A0','#4A3B30'],0],
          ['Arctic Frost','#F4F8FC','#4C77B8',['#C8DDF5','#3A66B5','#A8B4C2','#FFFFFF'],3]].map(([n,bg,acc,sw,r],i)=>`
          <div class="tcard abs" style="left:${54+i*284}px;top:30px;width:262px;height:350px;background:${bg};border-radius:14px;box-shadow:0 18px 30px -16px rgba(0,0,0,.35);padding:22px;rotate:${r}deg">
            <div style="font:700 22px/1.1 var(--head);color:${acc}">${n}</div>
            <div style="font:400 12px var(--body);color:${acc};opacity:.6;margin:4px 0 14px">Theme 0${i+1} of 10</div>
            <div style="display:flex;gap:8px">${sw.map(c=>`<i style="width:44px;height:44px;border-radius:6px;background:${c};border:1px solid rgba(0,0,0,.12)"></i>`).join('')}</div>
            <div style="font:700 13px var(--body);color:${acc};margin:20px 0 8px">Typography</div>
            <div style="font:700 19px var(--head);color:${acc}">Sample Header Text</div>
            <div style="margin-top:14px;height:6px;border-radius:3px;background:${acc};opacity:.3"></div>
            <div style="margin-top:8px;height:6px;width:80%;border-radius:3px;background:${acc};opacity:.3"></div>
            <div style="position:absolute;left:22px;right:22px;bottom:22px;height:60px;display:flex;gap:8px;align-items:flex-end">${[30,48,38,60,52].map(x=>`<i style="flex:1;height:${x}px;background:${acc};border-radius:3px 3px 0 0;opacity:.85"></i>`).join('')}</div>
          </div>`).join('')}</div>`,
        anim(h, at) {
          const c = h.$$('.tcard');
          h.tl.fromTo(c, {y:420, opacity:0}, {y:0, opacity:1, duration:.9, ease:'back.out(1.3)', stagger:.18}, at);
          [[1,2.0],[2,3.0],[0,4.0],[1,5.0]].forEach(([k,t])=>{
            h.tl.to(c[k], {y:-18, scale:1.04, duration:.45, ease:h.E}, at+t);
            h.tl.to(c[k], {y:0, scale:1, duration:.45, ease:h.E}, at+t+.55);
          });
        } } },

    { name: 'Transitions.dev', by: 'jakubantalik', l1: 'Transitions.dev', l2: 'Premium Motion.', sub: 'Ready transitions for modals, menus and pages.',
      stat: '29.3K', icon: 'assets/ic_transitions.png', url: 'transitions.dev',
      cmd: 'npx skills add jakubantalik/transitions.dev', use: 'Polishing any web app.',
      shot: { src: 'assets/transitions.png', w: 1440, cam: [[0,.65,0,0],[1.7,.65,0,0],[4.4,.65,0,600],[7.9,.74,100,690]] } },

    { name: 'Canvas Design', by: 'Anthropic', l1: 'Canvas Design', l2: 'Posters From A Sentence.', sub: 'Describe the art. Get a finished PNG or PDF.',
      stat: '147.5K', icon: 'spark', url: 'skills.sh',
      cmd: 'npx skills add anthropics/skills --skill canvas-design', use: 'Posters, covers and social graphics.',
      shot: { src: 'assets/sk_canvas.png', w: 1440, cam: [[0,.66,90,40],[1.7,.66,90,40],[3.5,1.06,130,316],[7.9,1.1,150,330]], ring: [164,455,822,336], ringAt: 3.4 } },

    { name: 'Web Artifacts', by: 'Anthropic', l1: 'Web Artifacts', l2: 'Real React UI In Chat.', sub: 'React, Tailwind and shadcn/ui, built right in Claude.',
      stat: '128.2K', icon: 'spark', url: 'skills.sh',
      cmd: 'npx skills add anthropics/skills --skill web-artifacts-builder', use: 'Pricing tables, toggles and full UI blocks.',
      shot: { src: 'assets/sk_artifacts.png', w: 1440, cam: [[0,.66,90,40],[1.7,.66,90,40],[3.5,1.04,130,112],[7.9,1.08,150,118]], ring: [164,283,824,56], ringAt: 3.4 } },
  ],

  cta: {
    eyebrow: 'Your Turn',
    l1: 'Want All 9', l2: 'Install Commands?',
    sub: 'Copy-paste ready, sent free to your DMs.',
    send: 'Send this to a designer who builds with Claude.',
  },
};
