(function(){
  function addFields(form){
    if(form.querySelector('[name="schedule_date"]')) return;
    const wrapper=document.createElement('div');
    wrapper.className='snap-schedule-grid';
    wrapper.style.display='grid';
    wrapper.style.gridTemplateColumns='minmax(180px,1fr) minmax(180px,1fr)';
    wrapper.style.gap='10px';
    wrapper.style.marginTop='12px';
    wrapper.style.alignItems='end';

    function makeField(labelText, inputProps){
      const col=document.createElement('div');
      col.style.display='flex';
      col.style.flexDirection='column';
      const lab=document.createElement('label');
      lab.textContent=labelText;
      lab.style.fontSize='0.92rem';
      lab.style.color='inherit';
      lab.style.marginBottom='6px';
      const inp=document.createElement('input');
      Object.keys(inputProps).forEach(k=>{ inp[k]=inputProps[k]; });
      inp.style.width='100%';
      inp.style.boxSizing='border-box';
      inp.style.padding='12px 14px';
      inp.style.borderRadius='12px';
      inp.style.border='1px solid rgba(255,255,255,0.14)';
      inp.style.background='rgba(255,255,255,0.04)';
      inp.style.color='inherit';
      col.appendChild(lab);
      col.appendChild(inp);
      return col;
    }

    const dateField = makeField('Visit date', { type: 'date', name: 'schedule_date', required: true });
    const timeField = makeField('Preferred time', { type: 'time', name: 'schedule_time', required: true });

    wrapper.appendChild(dateField);
    wrapper.appendChild(timeField);

    const submit = form.querySelector('button[type="submit"], input[type="submit"]');
    if(submit) form.insertBefore(wrapper, submit);
    else form.appendChild(wrapper);
  }

  function findAndInsert(){
    const forms = document.querySelectorAll('form');
    for(const f of forms){
      if(f.querySelector('input[name="restaurant"]')){ addFields(f); return; }
    }
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', findAndInsert);
  else findAndInsert();

  new MutationObserver(()=>{
    if(document.querySelector('form input[name="restaurant"]') && !document.querySelector('form input[name="schedule_date"]')) findAndInsert();
  }).observe(document.body,{childList:true,subtree:true});
})();
