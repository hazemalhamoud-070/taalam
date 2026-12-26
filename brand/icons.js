/* أيقونات مدرسة الطريق. window.TI.svg(name[, class]) gives an <svg> string (aria-hidden, 24 grid, 2px, currentColor).
   Each svg also has the class ti-<name>. "arrow" (forward) points left and "back" points right, as Arabic reads;
   for tr/nl mirror them in CSS: [dir="ltr"] :is(.ti-arrow,.ti-back){transform:scaleX(-1)}
   Rules: at most one small #fc0 detail, always outlined by the stroke, and never a line drawn on top of the yellow. */
(function(){'use strict';
var Y='fill="#fc0"',D='fill="currentColor" stroke="none"';
function p(d,a){return '<path '+(a?a+' ':'')+'d="'+d+'"/>'}
function c(x,y,r,a){return '<circle '+(a?a+' ':'')+'cx="'+x+'" cy="'+y+'" r="'+r+'"/>'}
var P={
/* interface */
home:p('M3 11.5L12 4l9 7.5M5.5 9.5V20h13V9.5')+p('M10 20v-5.5h4V20',Y),
lessons:p('M12 6.5C9.8 5 7 4.5 3 4.5v14c4 0 6.8.5 9 2 2.2-1.5 5-2 9-2v-14c-4 0-6.8.5-9 2zM12 6.5v14'),
exam:p('M5 3h14v18H5z')+p('M8.5 8.2l1.3 1.3 2.2-2.5M15 8.5h.5M8.5 15.2l1.3 1.3 2.2-2.5M15 15.5h.5'),
settings:p('M3 6.5h9M17 6.5h4M3 17.5h4M12 17.5h9')+c(14.5,6.5,2.5,Y)+c(9.5,17.5,2.5),
user:c(12,8,4)+p('M4 21c.4-4.5 3.4-7 8-7s7.6 2.5 8 7'),
speaker:p('M3 9.5v5h3.5L12 19V5L6.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18.3 6a8.5 8.5 0 0 1 0 12'),
slow:p('M2.5 19.5H17a4 4 0 0 0 4-4V9M21 9l1-3.5M21 9l-2.5-3')+p('M4.5 19.5a6 6 0 1 1 11.5-2.5M7.8 15a2.5 2.5 0 1 1 3.7 2.2'),
bulb:p('M9 17c0-2.2-3-3.7-3-7.5a6 6 0 0 1 12 0c0 3.8-3 5.3-3 7.5zM10 21h4'),
check:p('M4.5 12.5l5 5 10-11','stroke-width="2.5"'),
cross:p('M6 6l12 12M18 6L6 18','stroke-width="2.5"'),
close:p('M5.5 5.5l13 13M18.5 5.5l-13 13'),
arrow:p('M20 12H4.5M10.5 5.5L4 12l6.5 6.5'),
back:p('M4 12h15.5M13.5 5.5L20 12l-6.5 6.5'),
search:c(10.5,10.5,6.5)+p('M15.5 15.5L21 21'),
share:p('M12 15V3.5M7.5 8L12 3.5 16.5 8M5 12v8.5h14V12'),
flame:p('M12.5 2.5c.3 4 6 6.2 6 11.7a6.5 6.5 0 0 1-13 .1c0-2.5 1.2-4.3 2.7-5.6.2 1.5.8 2.4 1.8 2.8C9.6 8.2 10.3 5 12.5 2.5z'),
calendar:p('M4 5.5h16V20.5H4zM4 10h16M8.5 3v4M15.5 3v4')+p('M12 13.2h4.2v4H12z',Y),
clock:c(12,12,9)+p('M12 7v5l3.5 2'),
lock:p('M5 11h14v10H5zM8 11V7.5a4 4 0 0 1 8 0V11M12 15v2'),
gift:p('M3.5 8h17v4.5h-17zM5 12.5h14V21H5zM12 8v13M12 8C9 8 7 7 7 5.2 7 3 10.5 2.5 12 8c1.5-5.5 5-5 5-2.8C17 7 15 8 12 8z'),
trophy:p('M7 5H3.5c0 4 1.5 6 4.3 6.3M17 5h3.5c0 4-1.5 6-4.3 6.3M12 14.5V20M8 20.5h8')+p('M7 3.5h10V9a5 5 0 0 1-10 0z',Y),
medal:p('M8.5 10L5 3h4.5L12 8l2.5-5H19l-3.5 7')+c(12,15.5,5.5,Y),
pencil:p('M4 20l1-4.5L16 4.5 19.5 8 8.5 19zM13.5 7l3.5 3.5'),
book:p('M19.5 17H7a2.5 2.5 0 0 0 0 4h12.5V3H7a2.5 2.5 0 0 0-2.5 2.5V19')+p('M9 7h6v3H9z',Y),
cards:p('M8 4.5L18.5 3l2 13.5-3.5.5')+p('M3.5 7.5H14V21H3.5z')+p('M7 12.5h3.5M7 16h3.5'),
repeat:p('M4 11V9.5a3.5 3.5 0 0 1 3.5-3.5H20M17 3l3 3-3 3M20 13v1.5a3.5 3.5 0 0 1-3.5 3.5H4M7 15l-3 3 3 3'),
shuffle:p('M3 7h3.5c5 0 6 10 11 10H21M3 17h3.5c1.8 0 3-1.2 4-2.9M13.5 9.9c1-1.7 2.2-2.9 4-2.9H21M18.5 4L21.5 7l-3 3M18.5 14l3 3-3 3'),
keyboard:p('M2.5 6h19v12.5h-19z')+p('M6.5 10h.01M10.2 10h.01M13.8 10h.01M17.5 10h.01M8 14.5h8'),
link:p('M10 14a4 4 0 0 0 5.7 0l3.6-3.6a4 4 0 0 0-5.7-5.7L12 6.3M14 10a4 4 0 0 0-5.7 0l-3.6 3.6a4 4 0 0 0 5.7 5.7l1.6-1.6'),
puzzle:p('M4 8h4.2a2.5 2.5 0 1 1 4.1 0h4.2v4.2a2.5 2.5 0 1 1 0 4.1v4.2H4v-4.2a2.5 2.5 0 1 0 0-4.1z'),
list:p('M9.5 6H21M9.5 12H21M9.5 18H21M4 6h.01M4 12h.01M4 18h.01'),
chart:p('M3 21h18M5 21v-6h3.5v6M15.5 21V4H19v17')+p('M10.2 21V10h3.5v11',Y),
download:p('M12 3.5V15M7 10l5 5 5-5M4 20.5h16'),
print:p('M7 8V3h10v5M7 17H3.5V8h17v9H17M7 13.5h10V21H7z')+p('M16.8 11h.01'),
globe:c(12,12,9)+p('M3 12h18M12 3c-5.3 5.3-5.3 12.7 0 18M12 3c5.3 5.3 5.3 12.7 0 18'),
/* "NL" in a speech bubble */
lang:p('M3 4h18v13h-8.5L8 21v-4H3z')+p('M7.2 13V8l3.6 5V8M14.3 8v5h2.7'),
drive:c(12,12,9)+c(12,12.5,2,Y)+p('M3.5 10.5c5-1.8 12-1.8 17 0M12 14.5V21M10 12.8L4.5 16.5M14 12.8l5.5 3.7'),
bell:p('M5 17c1.5-1.7 1.5-3.5 1.5-6.5a5.5 5.5 0 0 1 11 0c0 3 0 4.8 1.5 6.5zM12 5V3M10 20.5h4'),
offline:p('M4 4l16 16M2.5 9.5A14 14 0 0 1 6.5 7M11 5.6a14 14 0 0 1 10.5 3.9M5.8 13.3A9 9 0 0 1 9.5 11M15 11.4a9 9 0 0 1 3.2 1.9M9.2 16.8a4 4 0 0 1 3.3-1.1M12 20h.01'),
certificate:p('M12 17H3V4h18v13h-1M7 8.5h10M7 12.5h4')+p('M14.5 16v5.5l1.8-1.2 1.8 1.2V16')+c(16.3,14.5,2.7,Y),
star:p('M12 3l2.7 5.9 6.3.7-4.7 4.3 1.3 6.3L12 17l-5.6 3.2 1.3-6.3L3 9.6l6.3-.7z',Y),
target:c(12,12,9)+c(12,12,5.2)+c(12,12,1.5,D),
trash:p('M4 6.5h16M9 6.5V3.5h6v3M6 6.5L7 21h10l1-14.5M10 11v5.5M14 11v5.5'),
info:c(12,12,9)+p('M12 11v5.5M12 7.5h.01'),
warning:p('M12 3.5L22 20.5H2zM12 10v4.5M12 17.3h.01'),
play:p('M7 4.5v15L19.5 12z'),
pause:p('M6 4.5h3.5v15H6zM14.5 4.5H18v15h-3.5z'),
/* word themes */
hi:p('M8 13V6.5a1.5 1.5 0 0 1 3 0V11M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v8.5c0 4-2.3 6.5-5.8 6.5-2.6 0-4.2-1-5.5-3l-2.5-4a1.6 1.6 0 0 1 2.6-1.9L8 14.5M20 3.5c1 .9 1.5 2 1.5 3.5'),
num:p('M3 8.5L5.5 7v10M9.3 9.2a2.2 2.2 0 1 1 3.9 1.7L9.3 17h4.4M16.8 7H21l-2.6 3.7a3.2 3.2 0 1 1-2 5.3'),
fam:c(5.8,5.7,2.5)+c(18.2,5.7,2.5)+c(12,11.5,2.2,Y)+p('M2 19.5V16a4 4 0 0 1 5-3.9M22 19.5V16a4 4 0 0 0-5-3.9M7.8 21a4.2 4.2 0 0 1 8.4 0'),
/* stepped canal-house gable */
home_house:p('M4.5 21V11.5H8V7h2.2V3h3.6v4H16v4.5h3.5V21zM12 10.5h.01')+p('M9.7 21v-6h4.6v6',Y),
shop:p('M2 4h2.8L7.3 15.5h11L21 7.5H5.6')+c(9,19.5,1.5,Y)+c(16.5,19.5,1.5,Y),
time:p('M5.5 3h13M5.5 21h13M7.5 3v3.5L12 12l4.5-5.5V3M7.5 21v-3.5L12 12l4.5 5.5V21')+'<path fill="#fc0" stroke="none" d="M8.5 20v-2.1L12 15l3.5 2.9V20z"/>',
/* town hall: clock tower and wings */
gem:p('M8.5 21V7L12 2.5 15.5 7v14M8.5 12.5H2.5V21h19v-8.5h-6M12 21v-4')+c(12,10,1.7,Y),
doc:p('M6 3.5H4V9a5 5 0 0 0 10 0V3.5h-2M9 14v1.5a5 5 0 0 0 10 0V13')+c(19,11,2,Y),
/* upright Dutch bicycle */
go:c(5.5,16.5,3.7)+c(18.5,16.5,3.7)+p('M5.5 16.5H11L8.7 8.5M6.5 8.5h4.5M11 16.5c1-3.5 3-5.5 5.7-6M18.5 16.5L15.8 5.5H12.5'),
work:p('M3 7.5h18V20H3zM8.5 7.5V4h7v3.5M3 13h7M14 13h7')+p('M10 11.5h4v3.5h-4z',Y),
verb:c(15,4.5,2,Y)+p('M12.5 9l-2.7 5 4.2 2.5-1 5M9.8 14L8 17.5l-4.5.5M6 11.5L8 8.5l4.5.5 3 3.5 4-.5'),
weer:p('M7 17a4 4 0 0 1-.3-8A5.5 5.5 0 0 1 17.3 10 3.5 3.5 0 0 1 17.5 17zM8.5 20l-.7 1.5M12.5 20l-.7 1.5M16.5 20l-.7 1.5')+p('M14.5 6.3a3.3 3.3 0 1 1 5 4.2c-.6-.4-1.3-.6-2.2-.5-.4-1.6-1.4-2.9-2.8-3.7z',Y),
kleur:p('M12 3a9 9 0 1 0 0 18c1.6 0 2.3-1.1 1.9-2.3-.5-1.5.4-2.7 2.1-2.7h2a3 3 0 0 0 3-3.2C20.7 7 16.8 3 12 3z')+c(7.5,12,1.3,D)+c(10,7.8,1.3,D)+c(15,8,1.7,Y),
kled:p('M8.5 3.5L2.5 7l2 4.5L7 10.5V20.5h10v-10l2.5 1 2-4.5-6-3.5a3.5 3.5 0 0 1-7 0z'),
eten:p('M5 11h14v6.5a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM5 14H2.5M19 14h2.5M9 2.5c-1.2 1.3 1.2 2 0 3.5M15 2.5c-1.2 1.3 1.2 2 0 3.5')+p('M7 11a5 2.8 0 0 1 10 0z',Y),
klok:c(12,13,7.5)+p('M12 9v4l2.5 1.5M2.8 7L6.5 3.5M21.2 7l-3.7-3.5M6.8 18.5L5 21M17.2 18.5L19 21'),
tel:p('M13.5 21H5V3h9.5v3M9 17.5h1.5')+p('M12 9h9.5v6.5H17L14.5 18v-2.5H12z',Y),
vraag:p('M3 3.5h18v14h-8.5L8 21.5v-4H3zM9.5 8.3a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1.8-1.1 1.5M12 14.6h.01'),
/* a tulip: saying it politely */
beleefd:p('M12 13v8.5M12 20c-4 0-6-2-6.3-5.5 3.3.2 6 2 6.3 5.5zM12 20c.3-3.5 3-5.3 6.3-5.5C18 18 16 20 12 20z')+p('M7.5 3.5L10 5.5l2-3 2 3 2.5-2V8a4.5 4.5 0 0 1-9 0z',Y),
/* wall calendar on its nail */
dagen:p('M8 7l4-4.5L16 7M4 7h16v14H4z')+p('M8 11h.01M12 11h.01M16 11h.01M8 16h.01')+p('M12 14.5h4v3h-4z',Y),
verl:p('M4 4.5V9.5h5M4.3 9.5A8.5 8.5 0 1 1 3.5 13M12 8v4.5l3 2')
};
window.TI={names:Object.keys(P),has:function(n){return Object.prototype.hasOwnProperty.call(P,n)},svg:function(n,k){return '<svg class="ti ti-'+n+(k?' '+k:'')+'" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(window.TI.has(n)?P[n]:'<rect x="5" y="5" width="14" height="14"/>')+'</svg>'}};
})();
