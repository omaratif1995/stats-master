// During a drag keep the live input attached, so touch/keyboard focus and
// pointer capture survive. Sliders only change values, never lab mode.
export function paintLab(container, html, sliding, answer) {
  const view = document.createElement('template');
  view.innerHTML = html.trim();
  const next = view.content.firstElementChild;
  for(const field of next.querySelectorAll('.ctrl-group :is(input, select)')) {
    if(!field.id) field.id='frequency-'+field.dataset.fidx;
    const label=field.parentElement.querySelector('label');
    if(label) label.htmlFor=field.id;
  }
  if(!sliding) {
    // Long lists become native pickers, so the graph stays near its controls.
    for(const [key,label] of Object.entries({pr:'Load example',fp:'Load example',ip:'Load example',ph:'Region',mk:'Distribution'})) {
      const buttons=[...next.querySelectorAll(`[data-${key}]`)];
      if(!buttons.length) continue;
      const row=buttons[0].parentElement;
      const pick=document.createElement('select');
      pick.className='picker lab-picker';
      pick.setAttribute('aria-label',label);
      if(!['ph','mk'].includes(key)) pick.add(new Option('Load an example…',''));
      buttons.forEach((b,i)=>{
        const option = new Option(b.firstChild.textContent.trim(),String(i));
        option.selected=key!=='pr' && b.classList.contains('active');
        pick.add(option);
      });
      if(key==='pr') pick.value='';
      pick.onchange=()=>{ if(pick.value!=='') buttons[Number(pick.value)].click(); };
      row.hidden=true;
      row.before(pick);
    }
    const expand=document.createElement('button');
    expand.type='button';
    expand.textContent='Enlarge chart';
    expand.className='chart-size btn btn-link';
    const row=document.createElement('div');
    row.className='chart-row';
    const summary=document.createElement('strong');
    summary.className='chart-summary';
    summary.textContent=answer;
    row.append(summary,expand);
    next.querySelector('.svg-stage').after(row);
    container.classList.remove('zoom-chart');
    container.replaceChildren(next);
    return;
  }
  const old=container.firstElementChild;
  old.querySelector('.chart-summary').textContent=answer;
  // These groups remain in the same order within each lab mode.
  const groups = [...old.querySelectorAll('.lab-controls')];
  next.querySelectorAll('.lab-controls').forEach((group,i)=>{
    const current=groups[i];
    const fields=[...current.querySelectorAll('input')];
    group.querySelectorAll('input').forEach((field,j)=>{
      const input=fields[j];
      for(const key of ['min','max','step','value']) {
        if(input[key]!==field[key]) input[key]=field[key];
      }
    });
    const changing = [...current.querySelectorAll('label span, .kpi-val, .kpi-lbl')];
    group.querySelectorAll('label span, .kpi-val, .kpi-lbl').forEach((el,j)=>{
      changing[j].textContent=el.textContent;
    });
  });
  // Only the non-interactive output changes while sliding. Keep preset scroll
  // positions and the table's cell listeners intact.
  for(const selector of ['.svg-stage','.eq-box','.kpi-strip','.ar-box']) {
    const update=next.querySelector(selector);
    if(update) {
      const current=old.querySelector(selector);
      const left=current.scrollLeft;
      current.replaceWith(update);
      if(left) update.scrollLeft=left;
    }
  }
  old.querySelectorAll(':scope > .callout').forEach(el=>el.remove());
  for(const note of next.querySelectorAll(':scope > .callout')) old.querySelector('.eq-box').after(note);
  old.querySelectorAll('[data-pr].active').forEach(el=>el.classList.remove('active'));
  if(next.querySelector('.ztable-wrap')) {
    const cells=old.querySelectorAll('.ztable th, .ztable tr, .ztable td');
    next.querySelectorAll('.ztable th, .ztable tr, .ztable td').forEach((cell,j)=>{
      if(cells[j].className!==cell.className) cells[j].className=cell.className;
    });
    old.querySelector('.ztable-wrap').previousElementSibling.innerHTML=next.querySelector('.ztable-wrap').previousElementSibling.innerHTML;
  }
}
