"""Static concept studies and an in-memory consultation brief."""

_STYLES = """
<style>
.eq {width:min(89%,1400px);margin:0 auto;padding:clamp(36px,6vw,96px) 0;color:var(--pine);line-height:1.55}
.eq [hidden]{display:none!important}
.eq h1,.eq h2,.eq p,.eq figure,.eq dl{margin:0;color:inherit}
.eq h1{font-size:clamp(44px,6vw,96px);line-height:1.02;letter-spacing:-.04em;text-wrap:balance}
.eq h2{font-size:clamp(29px,3vw,50px);line-height:1.1;letter-spacing:-.02em}
.eq small{display:block;font:600 11px/1.5 system-ui,sans-serif;text-transform:uppercase;letter-spacing:.14em;margin-bottom:18px}
.eq p{max-width:53ch;margin:18px 0;font-size:1rem;line-height:1.6}
.eq a{color:inherit;text-decoration:underline;text-underline-offset:5px}
.eq .pair{display:grid;grid-template-columns:1fr 1fr;gap:6vw;align-items:start}
.eq .sheet{background:var(--pine);color:var(--paper);padding:clamp(24px,4vw,62px)}
.eq .sheet small,.eq .sheet dt{color:var(--brass)}
.eq .field{display:block;margin:22px 0;font-size:15px}
.eq select{display:block;background:var(--pine);color:inherit;border:none;border-bottom:1px solid #ffffff66;border-radius:0;width:100%;padding:10px 0;font:inherit;font-size:16px;min-height:46px}
.eq .actions{display:flex;align-items:center;gap:12px 20px;flex-wrap:wrap;margin:28px 0}
.eq button,.eq .cta,.eq summary{font:inherit;color:inherit;background:none;border:0;cursor:pointer;min-height:44px;padding:10px 0}
.eq button{text-decoration:underline;text-underline-offset:5px}
.eq .cta,.eq button[aria-pressed]{display:inline-flex;align-items:center;text-decoration:none;padding:12px 19px;font-size:15px;border:1px solid #152e2766}
.eq button[aria-pressed=true],.eq .cta{color:var(--paper);background:var(--pine)}
.eq .sheet .cta,.eq .cta:hover,.eq button[aria-pressed]:hover{background:var(--brass);color:var(--pine)}
.eq .sheet .cta:hover{background:var(--paper)}
.eq :focus-visible{outline:3px solid currentColor;outline-offset:4px}
.eq :is(.cta,button[aria-pressed]):focus-visible{outline-color:var(--pine)}
.eq .sheet .cta:focus-visible{outline-color:var(--paper)}
.eq .sheet .actions{margin-bottom:0}
.eq .result{border-top:1px solid var(--brass);margin-top:24px;padding-top:18px}
.eq dt{margin-top:12px;font-size:14px}
.eq dd{margin:0;overflow-wrap:anywhere}
.eq .rule{border-top:1px solid #152e2744;padding-top:24px;margin-top:clamp(32px,5vw,82px)}
.eq .studies{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(16px,2vw,34px)}
.eq .studies.single{grid-template-columns:1fr}
.eq .single figure{display:grid;grid-template-columns:2fr 1fr;gap:4vw;align-items:center}
.eq img{display:block;width:100%;height:auto;aspect-ratio:5/4;object-fit:cover}
.eq .single img{aspect-ratio:16/10}
.eq figcaption{padding:18px 0}
.eq figcaption a{display:inline-block;padding:10px 0}
.eq details{border-bottom:1px solid #152e2744}
.eq summary{padding:17px 0}
.eq details p{margin-top:0}
@media(max-width:820px){
.eq .pair,.eq .studies,.eq .single figure{grid-template-columns:1fr;gap:20px}
.eq .single figure{gap:0}
.eq .pair>*{min-width:0}
.eq .actions{gap:8px 12px;margin:18px 0}
.eq button[aria-pressed]{padding:10px 12px}
}
</style>
"""

_PROJECTS = (('red-hill', 'Red Hill'), ('mosman', 'Mosman'), ('bondi', 'Bondi'))

_SYNC = """
const root = document.querySelector('.eq');
const keys = ['red-hill','mosman','bondi'];
const raw = new URLSearchParams(location.search).get('project');
const initial = keys.includes(raw) ? raw : '';
function sync(key) {
  const search = key ? '?project=' + key : '';
  root.querySelectorAll('[data-destination]').forEach(a => a.href = a.dataset.destination + search);
  document.querySelectorAll('a[hreflang]').forEach(a => a.search = search);
  if (location.search !== search) {
    try { history.replaceState(history.state, '', location.pathname + search + location.hash); }
    catch { /* Local file previews may forbid history updates. */ }
  }
}
"""


def consultation(zh, base):
    def t(en, cn):
        return cn if zh else en

    fields = [
        (t('Reference garden', '参考庭院'), _PROJECTS),
        (t('Main priority', '主要需求'), [
            ('gather', t('Outdoor dining and entertaining', '户外聚餐与会客')),
            ('level', t('Easier access across levels', '改善高差地块的通行')),
            ('shade', t('Shade and privacy', '遮阳与私密性')),
            ('pool', t('A pool and somewhere to sit', '泳池休息区')),
            ('plant', t('Low-maintenance planting', '低维护种植')),
        ]),
        (t('Indicative budget (AUD)', '意向预算（澳元）'), [
            ('low', t('Under $50,000', '低于 5 万')),
            ('mid', t('$50,000 to under $150,000', '5 万至不足 15 万')),
            ('high', t('$150,000 to under $300,000', '15 万至不足 30 万')),
            ('top', t('$300,000 or more', '30 万及以上')),
        ])
    ]
    controls = ''
    summary = ''
    for i, (label, items) in enumerate(fields, 1):
        opts = ''.join(f'<option value="{key}">{name}</option>' for key, name in items)
        controls += f'''<label class="field">0{i} &nbsp; / &nbsp; {label}
        <select><option value="">{t("Open to ideas", "暂未决定")}</option>{opts}</select></label>'''
        summary += f'<dt>{label}</dt><dd></dd>'
    return _STYLES + f"""
    <div class="eq"><div class="pair">
      <div>
        <small>{t('Consultation demo', '咨询演示')}</small>
        <h1>{t('Discuss Your Project', '聊聊您的庭院')}</h1>
        <p>{t('Try a sample brief. Every choice is optional. This page keeps your brief in memory only and never sends it to the studio.', '试着整理一份示例需求摘要。所有选项均可留空，摘要仅在本页内存中展示，不会发送至工作室。')}</p>
        <a data-destination="visualiser.html" href="visualiser.html">{t('Compare garden concepts', '对比庭院概念方案')} ↗</a>
        <div class="rule"><h2>{t('A first conversation', '初次咨询会谈什么')}</h2>
        <p>{t('A designer would ask how you use the garden, where the afternoon sun falls and which trees you want to keep. Together you would set priorities for a site visit and discuss how to stage the work within budget.', '设计师会了解您平时如何使用庭院、午后日照落在哪里，以及希望保留哪些树木。双方会一起梳理实地踏勘的重点，讨论如何在预算内分期实施。')}</p>
        <p>{t('Professional consultations are currently unavailable. Scope, fees and timing would need separate agreement.', '目前未开放专业咨询。服务范围、费用与时间需另行商定。')}</p></div>
      </div>
      <div class="sheet">
        <small>{t('Sample brief', '示例需求摘要')}</small>
        <h2>{t('Your garden', '您的庭院')}</h2>
        <form autocomplete="off" hidden>{controls}
        <div class="actions"><button class="cta" type="submit">{t('Preview brief', '预览摘要')}</button>
        <button type="button">{t('Clear all', '全部清除')}</button></div></form>
        <noscript>{t('Enable JavaScript to try the sample brief.', '请启用 JavaScript 体验需求摘要。')}</noscript>
        <div class="result" tabindex="-1" hidden><h2>{t('Brief preview', '摘要预览')}</h2><dl>{summary}</dl>
        <p>{t('Not sent. No booking made. No payment taken.', '未发送、未预约、未付款。')}</p></div>
      </div>
    </div></div>
    """ + '<script>(()=>{' + _SYNC + """
    const form = root.querySelector('form');
    const fields = [...form.querySelectorAll('select')];
    const result = root.querySelector('.result');
    const values = result.querySelectorAll('dd');
    function invalidate() {
      result.hidden = true;
      values.forEach(item => item.textContent = '');
      sync(fields[0].value);
      const lang = document.querySelector('a[hreflang]');
      if (fields[1].value) {
        const other=new URL(lang.href);
        other.searchParams.set('priority',fields[1].value);
        lang.href=other.href;
      }
    }
    const priority = new URLSearchParams(location.search).get('priority');
    if ([...fields[1].options].some(o=>o.value===priority)) fields[1].value=priority;
    fields[0].value = initial;
    form.hidden = false;
    invalidate();
    form.addEventListener('change', invalidate);
    form.querySelector('[type=button]').onclick = () => {
      form.reset();
      invalidate();
      fields[0].focus();
    };
    form.onsubmit = event => {
      event.preventDefault();
      values.forEach((item, i) => item.textContent = fields[i].selectedOptions[0].textContent);
      result.hidden = false;
      result.focus();
    };
    })()</script>"""


def visualiser(zh, base):
    def t(en, cn):
        return cn if zh else en

    studies = [
        (t('Woodland', '林下聚会'), t('A low pavilion frames the trees. A sunken hearth keeps the gathering space close to the water.', '低矮的亭檐框住林间景色，下沉式火塘让家人围坐在水边。')),
        (t('Hillside', '坡地露台'), t('Staggered steps divide the climb into shorter walks. Each landing opens another view across the slope.', '错落的台阶将爬坡路线分成几段。每个平台都带来不同的坡地视野。')),
        (t('Coastal', '海滨水岸'), t('A curved pool edge leaves room to walk from the house to a shaded seat on the terrace.', '弧形池岸留出一条步道，从室内通往露台的遮阳座位。')),
    ]
    questions = [
        (t('Where should I put a dining table?', '户外餐桌放在哪里合适？'), t('Trace the route from the kitchen first. Allow room to pass behind occupied chairs and check where shade falls at lunchtime.', '先沿着厨房到餐桌的路线走一遍。确认拉开餐椅后仍能通行，再观察午餐时的树荫位置。')),
        (t('How could I use a steep garden?', '陡坡庭院可以怎么利用？'), t('Start with one level spot near the house. A second landing further down could offer a quiet seat with a different view.', '从住宅旁的一块平地开始。沿坡往下的第二个平台，可以布置一个安静的观景座位。')),
        (t('Which plants will give me privacy?', '什么植物能改善私密性？'), t('Find the sightline from the window or seat you use most. A small group of shrubs across that line may be enough. Check mature spread and local growing conditions before choosing species.', '从常用的窗边或座位看出去，找出需要遮挡的视线。有时一小组灌木就够了。选种前先了解植株成熟后的冠幅与当地生长条件。')),
    ]
    figures = ''
    buttons = ''
    for i, ((key, name), (style, desc)) in enumerate(zip(_PROJECTS, studies), 1):
        buttons += f'<button type="button" data-key="{key}" aria-pressed="false">{style}</button>'
        tour = f'<a href="showroom.html?project=red-hill">{t("Try materials in 3D","在三维模型里换材料")} ↗</a>' if key=='red-hill' else t('3D tour · Coming soon','三维漫游 · 暂未开放')
        figures += f"""
        <figure data-study="{key}">
          <img src="{base}assets/gardens/{key}/{key}.webp" width="1440" height="900" alt="{name} · {style}">
          <figcaption><small>0{i} &nbsp; / &nbsp; {t('Sample concept', '概念设计示例')}</small>
          <h2>{name}</h2><p>{desc}</p>
          <a href="project.html?project={key}">{t('Explore', '探索')} {name} ↗</a><br>
          {tour}</figcaption>
        </figure>"""
    faq = ''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in questions)
    return _STYLES + f"""
    <div class="eq">
      <small>{t('Garden visualiser · Free preview', '庭院风格预览 · 免费体验')}</small>
      <div class="pair"><h1>{t('Garden studies', '庭院风格研究')}</h1>
      <p>{t('Choose a style to see it in detail, or compare all three gardens. These are static examples. This page generates no images and sends no personal data.', '选择一种风格查看细节，或同时对比三座庭院。所有图片均为静态示例，本页不会生成图片，也不会发送个人数据。')}</p></div>
      <div class="actions" hidden>{buttons}
        <button type="button" data-compare aria-pressed="true">{t('Compare all', '全部对比')}</button>
        <button type="button" data-clear>{t('Clear selection', '清除选择')}</button>
      </div>
      <div class="studies">{figures}</div>
      <div class="actions">
        <a class="cta" data-destination="consultation.html" href="consultation.html">{t('Discuss Your Project', '聊聊您的庭院')} &nbsp; ↗</a>
        <span aria-live="polite">{t('Consultation demo', '咨询演示')}<span id="eq-choice"></span></span>
      </div>
      <div class="pair rule"><div><small>{t('Garden adviser · Sample questions', '庭院顾问 · 示例问答')}</small>
      <h2>{t('Design questions', '设计常见问题')}</h2></div><div>{faq}</div></div>
    </div>
    """ + '<script>(()=>{' + _SYNC + """
    const compare = root.querySelector('[data-compare]');
    const buttons = root.querySelectorAll('[data-key]');
    const studies = root.querySelector('.studies');
    let selected = initial;
    function show(key, together) {
      selected = key;
      studies.classList.toggle('single', !together);
      compare.setAttribute('aria-pressed', String(together));
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.key === key)));
      root.querySelectorAll('figure').forEach(f => f.hidden = !together && f.dataset.study !== key);
      root.querySelector('#eq-choice').textContent = key
        ? ' · ' + studies.querySelector('[data-study="' + key + '"] h2').textContent : '';
      sync(key);
    }
    buttons.forEach(b => b.onclick = () => show(b.dataset.key, false));
    compare.onclick = () => show(selected, true);
    root.querySelector('[data-clear]').onclick = () => show('', true);
    root.querySelector('.actions').hidden = false;
    show(initial, !initial);
    })()</script>"""
