(() => {
const dark='#302439', paper='#fff6dc', coral='#ff6e55', gold='#ffc049', blue='#55bdda';
const paths={
vinyl:[[dark,'M5 0h6v1h2v1h1v1h1v2h1v6h-1v2h-1v1h-1v1h-2v1H5v-1H3v-1H2v-1H1v-2H0V5h1V3h1V2h1V1h2z'],['#73637d','M3 3h3v1H4v2H3v2H2V5h1zm10 5h1v3h-1v1h-1v1H9v-1h2v-1h1v-1h1z'],[coral,'M6 5h4v1h1v4h-1v1H6v-1H5V6h1z'],[paper,'M7 7h2v2H7z']],
book:[[dark,'M2 0h11v1h1v14H3v-1H1V1h1zM3 15h11v1H3z'],['#25857e','M2 2h1V1h10v10H3v1H2z'],['#78d5ab','M4 1h9v9H4z'],[paper,'M6 3h5v3H6zM3 12h10v2H3z'],['#e86947','M9 12h2v4H9z']],
pad:[[dark,'M3 3h4v1h2V3h4v1h1v1h1v3h1v6h-1v1h-3v-1h-1v-1h-1v-1H6v1H5v1H4v1H1v-1H0V8h1V5h1V4h1z'],['#8c94b5','M3 4h3v1h4V4h3v1h1v3h1v6h-3v-2h-2v-1H6v1H4v2H1V8h1V5h1z'],['#ecebf2','M3 4h3v1h4V4h3v2h1v6h-2v-1h-2v-1H5v1H4v1H2V6h1z'],[dark,'M4 6h1v1h2v2H5v1H4V9H3V7h1z'],[coral,'M12 6h2v2h-2z'],['#3785db','M10 8h2v2h-2z']],
face:[[dark,'M5 1h6v1h2v2h1v6h-1v2h-2v1h-1v1h3v2H3v-2h3v-1H4v-1H3v-2H2V5h1V3h2z'],['#935845','M5 3h6v1h1v2H8V5H6v1H4V4h1z'],['#ffc898','M4 7h2V6h2v1h4v4h-2v1H6v-1H4z'],[dark,'M5 8h1v2H5zm5 0h1v2h-1z'],[blue,'M6 14h4v2H6z']],
sound:[[dark,'M1 6h3V5h1V4h1V3h1V2h2v12H7v-1H6v-1H5v-1H4v-1H1zm9-1h1v1h1v4h-1v1h-1V9h1V7h-1zm2-3h1v1h1v2h1v6h-1v2h-1v1h-1v-2h1V4h-1z']],
mute:[[dark,'M0 6h3V5h1V4h1V3h1V2h2v12H6v-1H5v-1H4v-1H3v-1H0zm10-1h1v1h1v1h1V6h1V5h1v2h-1v2h1v2h-1v-1h-1V9h-1v1h-1v1h-1V9h1V7h-1z']],
full:[[dark,'M1 1h6v2H3v4H1zm8 0h6v6h-2V3H9zM1 9h2v4h4v2H1zm12 0h2v6H9v-2h4z']],
small:[[dark,'M5 1h2v6H1V5h4zm4 0h2v4h4v2H9zM1 9h6v6H5v-4H1zm8 0h6v2h-4v4H9z']],
close:[[dark,'M2 2h2v1h1v1h1v1h1v1h2V5h1V4h1V3h1V2h2v2h-1v1h-1v1h-1v1h-1v2h1v1h1v1h1v1h1v2h-2v-1h-1v-1h-1v-1H9v-1H7v1H6v1H5v1H4v1H2v-2h1v-1h1v-1h1V9h1V7H5V6H4V5H3V4H2z']],
heart:[[dark,'M1 3h2V2h3v1h1v1h2V3h1V2h3v1h2v2h1v4h-2v2h-2v1h-1v1h-1v1H9v1H7v-1H6v-1H5v-1H4v-1H2V9H0V5h1z'],[coral,'M2 4h1V3h3v1h1v1h2V4h1V3h3v1h1v2h1v2h-2v2h-2v1h-1v1H9v1H7v-1H6v-1H5v-1H3V8H1V6h1z'],[paper,'M3 5h2v1H4v1H3z']],
prev:[['currentColor','M11 1h2v3h-2v2H9v1H8v2h1v1h2v2h2v3h-2v-1H9v-2H7v-1H5V9H3V7h2V5h2V4h2V2h2z']],
play:[[dark,'M4 2h2v1h2v1h2v2h2v1h2v2h-2v1h-2v2H8v1H6v1H4z']],
pause:[[dark,'M3 2h4v12H3zm7 0h4v12h-4z']],
code:[[dark,'M0 4h2V2h2v3H3v2H2v2h1v2h1v3H2v-2H0zm12-2h2v2h2v8h-2v2h-2v-3h1V9h1V7h-1V5h-1zM8 1h2v4H9v5H8v5H6v-5h1V5h1z']]
};
paths.next=paths.prev;
window.paintIcon=(el,id)=>{el.setAttribute('aria-hidden','true');el.innerHTML='<svg viewBox="0 0 16 16" shape-rendering="crispEdges"'+(id==='next'?' style="transform:scaleX(-1)"':'')+'>'+paths[id].map(([c,d])=>'<path fill="'+c+'" d="'+d+'"/>').join('')+'</svg>'};
document.querySelectorAll('[data-icon]').forEach(el=>paintIcon(el,el.dataset.icon));
})();
