const paths = {
 sync:'<path d="M20 8a8.5 8.5 0 0 0-14-2L3 9m0-6v6h6m-5 7a8.5 8.5 0 0 0 14 2l3-3m0 6v-6h-6"/>',

 cup:'<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v2c0 3 2 4.5 4.5 4.5M17 5h4v2c0 3-2 4.5-4.5 4.5M12 14v4m-5 3h10m-8 0v-1a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1"/>',
 list:'<path d="m3 5 1.6 1.6L8 3m3 2h10M3 12l1.6 1.6L8 10m3 2h10M3 19l1.6 1.6L8 17m3 2h10"/>',
 map:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zm6-2v16m6-14v16"/>',
 gear:'<path d="M10 2h4l.6 2.4 2.2 1.2 2.4-.6 2 3.5-1.8 1.8v3.3l1.8 1.9-2 3.5-2.4-.6-2.2 1.2L14 22h-4l-.6-2.4-2.2-1.2-2.4.6-2-3.5 1.8-1.9v-3.3L2.8 8.5l2-3.5 2.4.6 2.2-1.2z"/><circle cx="12" cy="12" r="3.3"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.2"/><path d="m16 16 5 5"/>',
 filter:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.3"/><circle cx="15" cy="17" r="2.3"/>',
 sort:'<path d="M7 20V4M3 8l4-4 4 4m6-4v16m-4-4 4 4 4-4"/>',
 bookmark:'<path d="M6 4a1.5 1.5 0 0 1 1.5-1.5h9A1.5 1.5 0 0 1 18 4v17l-6-4.3L6 21z"/>',
 disk:'<path d="M4 3h12l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1ZM8 3v6h8V3M7 21v-8h10v8"/>',
 verified:'<circle cx="12" cy="12" r="9.25"/><path d="m8 12 2.6 2.6L16 9"/>',
 cloud:'<path d="M6 18a5 5 0 0 1-.65-9.9 7 7 0 0 1 13.6 1.25 4.5 4.5 0 0 1-.7 8.75M8 15l3 3 5.5-6"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
 check:'<path d="M5 12.5 10 17 19 7" stroke-width="2.7"/>',
 chevron:'<path d="m9 6 6 6-6 6"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 x:'<path d="m6 6 12 12M6 18 18 6"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8v.1"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
 upload:'<path d="M12 15V3M7 8l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
 eyeoff:'<path d="m3 3 18 18M9 5.4a11 11 0 0 1 3-.4c5.5 0 10 7 10 7a18 18 0 0 1-3.1 3.8M6.1 6.1A19 19 0 0 0 2 12s4.5 7 10 7a10 10 0 0 0 5.9-1.9M10 10a3 3 0 0 0 4 4"/>',
 note:'<path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10l-6 6H6a2 2 0 0 1-2-2zm10 16v-6h6M8 8h8m-8 4h5"/>',
 minus:'<path d="M5 12h14"/>', plus:'<path d="M5 12h14M12 5v14"/>',
 diamond:'<path d="m2 9 4-5h12l4 5-10 11zM2 9h20M12 20 8 9l2-5m2 16 4-11-2-5"/>',
 ps:'<path fill="currentColor" stroke="none" d="M8.4 2.6v16.5l3.75 1.2V6.46c0-.68.31-1.15.83-.98.68.19.82.84.82 1.52v5.58c2.35 1.1 4.2-.01 4.2-2.94 0-3.03-1.14-4.38-4.39-5.5C12.31 3.7 9.89 3 8.4 2.6ZM7.37 12.9 2.26 14.7c-1.58.56-1.85 1.3-1.13 1.9.85.72 3.18 1.38 6.24 1.25v-1.76l-1.75.61c-1.14.39-2.21-.19-1.15-.61l2.9-1.06zm5.85 3.33 5.13-1.8c1.04-.37 2.15.18 1.16.55l-6.29 2.27v1.68l8.86-3.19c1.25-.45 1.51-1.05.72-1.57-1.27-.83-4.39-1.3-6.62-.74l-2.96.94z"/>'
};
function icon(name,size=18) {
 return '<svg aria-hidden="true" viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';
}
function mountIcons(root=document){root.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))}
// Reflective trophy cups share their metal gradients across the dashboard and list.
const metals=[
 ['#6e9eda','#bdedff','#fafcff','#76c9ff','#4482eb','#c5aaff'],
 ['#af650c','#ffbc32','#fff3b2','#ffd351','#dc8511','#ffe18b'],
 ['#777d8f','#bdc5d0','#f9fbff','#c7cbd5','#949eb0','#eff1f7'],
 ['#9c502e','#df884c','#ffd2a0','#efa66e','#b76539','#eeac85']
];
document.body.insertAdjacentHTML('afterbegin','<svg class="defs" width="0" height="0" aria-hidden="true"><defs>'+metals.map((colors,g)=>'<linearGradient id="m'+g+'">'+colors.map((c,i)=>'<stop offset="'+[0,18,32,55,81,100][i]+'%" stop-color="'+c+'"/>').join('')+'</linearGradient>').join('')+'</defs></svg>');
function medal(g,size=22) {
 const color='url(#m'+g+')';
 return '<svg class="medal" width="'+size+'" height="'+size+'" viewBox="0 0 32 32" aria-hidden="true"><g fill="'+color+'"><path d="M14.1 19h3.8v4c0 1.9 2 2.2 3.4 2.7v1.4H10.7v-1.4c1.4-.5 3.4-.8 3.4-2.7zM9 27h14v2.3H9z"/><path stroke="'+color+'" fill="none" stroke-width="2.1" d="M9 7H3.5c.4 6.1 2.3 10 8.7 10M23 7h5.5c-.4 6.1-2.3 10-8.7 10"/><path d="M7.5 5.5h17c-.44 8.7-2.26 15-8.5 15s-8.06-6.3-8.5-15ZM6.6 3.1h18.8v2.4H6.6z"/></g><path fill="#fff" opacity=".42" d="M7 3h18v1H7zm2.8 3.6h2.1l.8 8.7c-1.8-2.9-2.4-6.3-2.9-8.7Z"/><path fill="#220e2b" opacity=".25" d="M9 5.5h14v1H9zm2 21h10v1H11z"/>'+(g===0?'<path fill="#fff" d="m16 6 1.6 4.5 4.6 1.2-4.6 1.6-1.6 4.5-1.5-4.5-4.5-1.6 4.5-1.2Z"/>':'')+'</svg>';
}

export { icon, mountIcons, medal };
