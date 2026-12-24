from pathlib import Path
folder=Path(__file__).parent

def panel(t):
    options=[
        ('finish',t('Paving','铺装'),t(['Original','Limestone','Bluestone','Terracotta'],['原方案','浅色石灰岩','蓝灰石','陶土砖'])),
        ('plant',t('Planting','种植'),t(['Original','Tussock grasses','Flowering shrubs'],['原方案','丛生观赏草','开花灌木'])),
        ('season',t('Season','季节'),t(['Summer','Autumn','Winter','Spring'],['夏季','秋季','冬季','春季'])),
        ('weather',t('Weather','天气'),t(['Clear','Overcast','Mist','After rain'],['晴朗','阴天','薄雾','雨后']))]
    fields=''.join(f'<label>{label}<select name="{key}">' + ''.join(f'<option value="{n}">{name}</option>' for n,name in enumerate(names))+'</select></label>' for key,label,names in options)
    return f"""<div class="designLab" hidden>
      <div class="labLead"><span>{t('DESIGN OPTIONS','方案推演')}</span>
      <button class="labReset">{t('Restore design','还原方案')}</button></div>
      {fields}
      <button class="splitMode" aria-pressed="false">{t('Before / after','改造前后对比')}</button>
    </div>"""

def overlay(t):
    return f"""<div class="splitBar" hidden>
      <span>{t('Site study','模拟原场地')}</span><span>{t('Design','设计方案')}</span>
      <i></i><input aria-label="{t('Reveal original site','原场地显示比例')}" type="range" min="0" max="100" value="45">
     </div>
     <div class="flyPad" hidden aria-label="{t('Camera movement','移动相机')}">
     {''.join(f'<button data-fly="{n}" aria-label="{label}">{symbol}</button>' for n,(label,symbol) in enumerate(zip(t(['Forward','Left','Back','Right','Rise','Lower'],['前进','左移','后退','右移','上升','下降']),'↑←↓→＋−')))}
     </div>"""
