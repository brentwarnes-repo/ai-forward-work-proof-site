// First-depth content only. Catalog selection, motion and focus remain in app.js.
window.renderManagerEye = function(info) {
 const detail=document.querySelector('#detail');
 const figure=detail.querySelector('.detail-main figure');
 let chart=figure.querySelector('.manager-chart');
 if(!chart){chart=document.createElement('section');chart.className='manager-chart';figure.append(chart)}
 detail.dataset.managerEye=String(Boolean(info.managerEye));
 chart.replaceChildren();
 if(!info.managerEye)return;
 const p=info.managerEye;
 chart.setAttribute('aria-label','How the work contributes: work, KPI, company goal');
 const flow=document.createElement('ol');
 flow.className='manager-flow';
 ['work','kpi','company'].forEach((key,i)=>{
  const node=document.createElement('li');
  node.className='manager-node '+key;
  const label=document.createElement('span');label.className='manager-label';
  label.textContent=['01 / WORK','02 / KPI','03 / COMPANY GOAL'][i];
  const heading=document.createElement('h3');heading.textContent=p[key][0];
  const meaning=document.createElement('p');meaning.textContent=p[key][1];
  const state=document.createElement('span');state.className='manager-state';state.textContent=p[key][2];
  node.append(label,heading,meaning,state);flow.append(node);
  if(i<2){const arrow=document.createElement('li');arrow.className='manager-arrow';arrow.setAttribute('aria-hidden','true');flow.append(arrow)}
 });
 const legend=document.createElement('p');legend.className='manager-legend';
 legend.textContent='Solid: work · Dashed: KPI / goal · Arrows: contribution, not causal proof';
 chart.append(flow,legend);
 detail.querySelector('.case-link').textContent='Read the full case ↗';
};
