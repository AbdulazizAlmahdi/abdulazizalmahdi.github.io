// Isometric planes share the same footprint and move along the vertical axis.
const stack = document.querySelector('#stack');
const repeat = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');
const gradient = (id, stops, diagonal = false) => `
  <linearGradient id="${id}" y2="${diagonal ? 1 : 0}" x2="1">
    ${stops.split(' ').map(pair => {
        const [offset, color] = pair.split(':');
        return `<stop offset="${offset}%" stop-color="#${color}"/>`;
    }).join('')}
  </linearGradient>`;
const face = 'M-199 -13 L-26 -108 Q0 -122 26 -108 L199 -13 Q222 0 199 13 L26 108 Q0 122 -26 108 L-199 13 Q-222 0 -199 -13Z';
const edge = 'M-210.5 0H210.5V25 Q210.5 32 199 38 L26 133 Q0 147 -26 133 L-199 38 Q-210.5 32 -210.5 25Z';
const plate = (id, rim) => `
    <path d="${edge}" fill="url(#${id}Side)"/>
    <path d="${face}" fill="url(#${id})" stroke="${rim}" stroke-width="1.6"/>
    <path d="${face}" transform="scale(.965)" fill="none" stroke="${rim}" opacity=".55"/>`;
const pins = repeat(24, i => `<path d="M${32+i*6.8} ${110-i*3.74}v16" stroke="#090a0b" stroke-width="3.5" stroke-linecap="round"/>`);
const plane = 'matrix(1 .55 -1 .55 0 0)';
const traces = repeat(4,i=>`<g transform="rotate(${90*i})">${repeat(11,j=>`
    <path d="M${j*9-45} 38v${25+j%3*6}l${j*6-30} 14v12"/>
    <circle cx="${j*15-75}" cy="${89+j%3*6}" r="2.4" fill="currentColor"/>`)}</g>`);
stack.innerHTML = `
<defs>
    ${gradient('white','0:ffffff 40:fcfcfc 75:e6e7e7 100:c3c5c8',true)}
    ${gradient('whiteSide','0:acadb1 3:ededed 36:d7d7d8 46:c1c2c4 49:e6e6e6 52:999b9f 94:727477 98:bfc1c4 100:898b8d')}
    ${gradient('black','0:636569 45:1f2022 100:44464b',true)}
    ${gradient('blackSide','0:111214 4:414347 45:252628 49:494b50 53:141517 95:08090a 100:37383b')}
    ${gradient('orange','0:ffb02d 38:ff4900 65:ff5a06 100:ff9d28',true)}
    ${gradient('orangeSide','0:f35300 3:ffbd53 7:ff6600 45:ff4d00 49:ffad31 52:fc5100 90:d83000 98:ff9600 100:ff4d00')}
    <filter id="blur" x="-60%" y="-80%" width="220%" height="260%"><feGaussianBlur stdDeviation="16"/></filter>
    <pattern id="mesh" width="20" height="11" patternUnits="userSpaceOnUse"><path d="M0 0L20 11M20 0L0 11" stroke="white" stroke-width=".6" opacity=".5"/></pattern>
    <path id="code" d="M-38 -26L-68 0 -38 26 M38 -26L68 0 38 26 M10 -40L-10 40" fill="none" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/>
</defs>
<g transform="translate(310 0)">
  <g class="guides" fill="none" stroke="currentColor">
    <path opacity=".23" stroke-dasharray="5 6" d="M-207 64V426M207 64V426M0 4V558M-288 260L85 55M288 260L-85 55M-288 325L86 531M288 325L-86 531"/>
    ${[-252,252].map(x=>[66,492].map(y=>`<path d="M${x-6} ${y}h12m-6 -6v12"/>`).join('')).join('')}
  </g>
  <g class="base"><g transform="translate(0 392)">
    <path d="${face}" transform="translate(9 49) scale(.98)" filter="url(#blur)" opacity=".32"/>
    ${plate('black','#737579')}
    <g transform="${plane}" color="#a3a4a5" stroke="currentColor" fill="none" opacity=".7">${traces}</g>
    ${pins}<g transform="scale(-1 1)">${pins}</g>
    <path d="M-190 32l32 18" stroke="#ff5a10" stroke-width="5" stroke-linecap="round"/>
    <path d="${face}" transform="translate(0 -14) scale(.8)" fill="#ff5700" opacity=".56" filter="url(#blur)"/>
  </g></g>
  <g transform="translate(0 270)">
    ${plate('orange','#ffcb73')}
    <path d="${face}" fill="url(#mesh)"/>
    <g transform="${plane}" color="#ffe1a4" fill="none" stroke="currentColor">${traces}</g>
    <path d="${face}" transform="translate(0 -15) scale(.76)" opacity=".5" fill="#a22000" filter="url(#blur)"/>
    <path d="M-202 30L-23 128Q0 140 23 128L202 30" fill="none" stroke="#ffcf76" stroke-width="2"/>
  </g>
  <g class="lid"><g transform="translate(0 148)">
    ${plate('white','#fff')}
    <g transform="${plane}">
      ${repeat(4,i=>`<g transform="rotate(${90*i})"><circle cx="0" cy="-94" r="3" fill="#aaa"/><path d="M-2 -94h4" stroke="#fff"/></g>`)}
      <use href="#code" stroke="#999" y="5" x="5"/>
      <use href="#code" stroke="#1b1c1e"/>
    </g>
    ${repeat(3,i=>`<ellipse cx="${-173+i*12}" cy="${40+i*6.6}" rx="3.4" ry="4" fill="${i ? '#55575a':'#ff5100'}"/>`)}
    <path d="M78 85l64 -35" stroke="#333" stroke-width="6" stroke-linecap="round"/>
  </g></g>
  <g class="guides" font-family="Consolas,monospace" font-size="13" letter-spacing="1.4" fill="currentColor">
    <path d="M155 96l42 -33h38 M-174 251l-47 -34h-73 M158 423l50 31h79" stroke="currentColor" fill="none"/>
    <text x="183" y="52">UI</text><text x="-293" y="206">LOGIC</text><text x="220" y="444">DATA</text>
    <g fill="#ff5919" stroke="white" stroke-width="2"><circle cx="155" cy="96" r="5"/><circle cx="-174" cy="251" r="5"/><circle cx="158" cy="423" r="5"/></g>
  </g>
</g>`;
