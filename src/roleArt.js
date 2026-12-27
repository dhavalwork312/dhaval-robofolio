// Each illustration uses the same scale, surface finishes and reference marks.
function surfaces(){
  return `
    <linearGradient id="metal" x2="0" y2="1">
      <stop stop-color="#58738c"/><stop offset=".21" stop-color="#d6e7ed"/>
      <stop offset=".44" stop-color="#93adbe"/><stop offset=".84" stop-color="#40556a"/>
      <stop offset="1" stop-color="#9bb1c1"/>
    </linearGradient>
    <linearGradient id="slate" x2=".2" y2="1">
      <stop stop-color="#485e75"/><stop offset=".38" stop-color="#2d4052"/>
      <stop offset=".92" stop-color="#172536"/><stop offset="1" stop-color="#36485b"/>
    </linearGradient>
    <linearGradient id="orange" x2=".1" y2="1">
      <stop stop-color="#ffaf61"/><stop offset=".45" stop-color="#ff7524"/>
      <stop offset=".88" stop-color="#d84b0d"/><stop offset="1" stop-color="#ff8939"/>
    </linearGradient>
    <linearGradient id="glass" x2="0" y2="1">
      <stop stop-color="#153a50"/><stop offset="1" stop-color="#051723"/>
    </linearGradient>`
}

function row(count,spacing,part){
  let result = ''
  for(let i=0;i<count;i++){
    result += `<g transform="translate(${i*spacing} 0)">${part}</g>`
  }
  return result
}

function bolts(points){
  return points.map(([x,y]) => `
    <circle cx="${x}" cy="${y}" r="3.2" fill="#071520" stroke="#7d96a9"/>
    <circle cx="${x}" cy="${y}" r="1.2" fill="#a5bac6"/>`).join('')
}

function caption(x,label,leader){
  return `
    <path d="${leader}" stroke="#66869c" fill="none"/>
    <circle cx="${x}" cy="216" r="2.4" fill="#75dbf8"/>
    <text text-anchor="middle" x="${x}" y="237">${label}</text>`
}

function bench(){
  return `
    <rect x="46" y="190" width="45" height="9" rx="2" fill="#0b101c" stroke="#364b5f"/>
    <rect x="348" y="190" width="45" height="9" rx="2" fill="#0b101c" stroke="#364b5f"/>
    <rect x="32" y="163" width="376" height="28" rx="3" fill="url(#slate)" stroke="#53677a"/>
    <rect x="30" y="159" width="380" height="6" rx="2" fill="url(#metal)"/>
    <path d="M44 173h67m-67 5h67m-67 5h67m214-10h65m-65 5h65m-65 5h65" stroke="#091524" stroke-width="2"/>
    <rect x="195" y="170" width="49" height="15" rx="3" fill="#0f1824"/>
    <g transform="translate(202 174)">${row(5,8,'<path d="M0 7l4-7h5l-4 7" fill="#ff8c3a"/>')}</g>`
}

function hopper(x,y){
  return `
    <g transform="translate(${x} ${y})">
      <path d="M-26 0h52v12L8 40v13H-8V40L-26 12Z" fill="url(#slate)" stroke="#92adbf"/>
      <path d="M-20 8h40L3 37v12h-6V37Z" fill="#111e2d"/>
      <path d="M-15 13H15L2 36h-4Z" fill="url(#orange)"/>
      <path class="ra-feed" d="M0 29v24" stroke="#ffc85d" stroke-width="4" stroke-dasharray="4 5"/>
      <rect x="-29" y="-3" width="58" height="6" rx="2" fill="url(#metal)"/>
    </g>`
}

function injection(){
  return `
    ${bench()}
    <rect x="54" y="94" width="141" height="8" fill="url(#metal)"/>
    <rect x="54" y="142" width="141" height="8" fill="url(#metal)"/>
    <g class="ra-platen">
      <rect x="40" y="112" width="67" height="22" fill="url(#metal)"/>
      <rect x="94" y="84" width="25" height="75" rx="3" fill="url(#orange)"/>
      <rect x="119" y="94" width="20" height="54" rx="2" fill="url(#slate)" stroke="#95aebb"/>
      <path d="M139 110h6v24h-6" fill="url(#metal)"/>
      ${bolts([[106,96],[106,146]])}
    </g>
    <rect x="24" y="103" width="54" height="39" rx="4" fill="url(#slate)" stroke="#667b90"/>
    <rect x="40" y="88" width="26" height="71" rx="3" fill="url(#orange)"/>
    ${bolts([[53,97],[53,148]])}
    <path d="M173 93h25v54h-25v-13h7v-24h-7Z" fill="url(#slate)" stroke="#a1b4c2"/>
    <path class="ra-part" d="M167 109h5v26h-5l-7-6v-14Z" fill="#6beaff" stroke="#c2f7ff"/>
    <rect x="195" y="84" width="25" height="75" rx="3" fill="url(#orange)"/>
    ${bolts([[207,96],[207,146]])}
    ${hopper(307,54)}
    <path d="M220 118l19-13h122v33H239l-19-13Z" fill="url(#metal)"/>
    <rect x="238" y="110" width="120" height="23" fill="url(#glass)"/>
    <path d="M239 122h119" stroke="#b9d0dc" stroke-width="6"/>
    <g transform="translate(245 112)">${row(8,14,'<path d="M0 0l8 19" stroke="url(#orange)" stroke-width="6"/>')}</g>
    <path class="ra-inject" d="M309 121H180" fill="none" stroke="#ffc477" stroke-width="4" stroke-dasharray="14 8"/>
    <rect x="356" y="97" width="44" height="62" rx="5" fill="url(#slate)" stroke="#577184"/>
    <rect x="346" y="103" width="14" height="38" rx="2" fill="url(#orange)"/>
    <path d="M370 109h19m-19 5h19m-19 5h19" stroke="#0b1724" stroke-width="2.6"/>
    <circle class="ra-lamp" cx="379" cy="143" r="4" fill="#76eeff"/>
    <path d="M92 68h73m-67-5-6 5 6 5m61-10 6 5-6 5" stroke="#75dbf8" fill="none" stroke-width="1.6"/>
    ${caption(95,'CLAMP','M95 216v-9l19-13v-29')}
    ${caption(310,'INJECTION SCREW','M310 216v-77')}`
}

function controller(){
  return `
    <g stroke="#47677a" fill="none" stroke-width="3" stroke-linejoin="round">
      <path d="M189 123H229V83h76m-116 51h51V94h65"/>
      <path d="M229 125v49h76m-65-39v28h65"/>
      <path class="ra-signal" stroke="#70e6fd" d="M189 123H229V83h76M229 123v51h76"/>
      <path class="ra-return" stroke="#ff8b34" d="M305 94h-65v40h-51m116 29h-65v-29"/>
    </g>
    <circle cx="229" cy="123" r="4" fill="#73e3f8"/>
    <circle cx="240" cy="134" r="4" fill="#ff7c2e"/>
    <rect x="27" y="69" width="147" height="120" rx="8" fill="url(#metal)"/>
    ${bolts([[36,79],[36,178],[165,79],[165,178]])}
    <rect x="42" y="60" width="116" height="138" rx="11" fill="url(#slate)" stroke="#7c90a1"/>
    <g transform="translate(54 69)">${row(10,10,'<rect width="5" height="119" rx="2" fill="#101c28" stroke="#43566b"/>')}</g>
    <rect x="50" y="84" width="100" height="88" rx="6" fill="#101923" stroke="#66798c"/>
    <rect x="56" y="90" width="88" height="76" rx="4" fill="url(#orange)"/>
    <g fill="none" stroke="#341c0d" stroke-width="3">
      <rect x="84" y="112" width="32" height="32" rx="4"/>
      <rect x="92" y="120" width="16" height="16" rx="2"/>
      <path d="M91 104v7m9-7v7m9-7v7m-18 34v7m9-7v7m9-7v7M76 119h7m-7 9h7m-7 9h7m34-18h7m-7 9h7m-7 9h7"/>
    </g>
    <rect x="151" y="100" width="39" height="57" rx="5" fill="url(#slate)" stroke="#91a5b8"/>
    <rect x="187" y="110" width="10" height="36" rx="3" fill="url(#metal)"/>
    <circle cx="168" cy="118" r="5" fill="#75dbf8" class="ra-lamp"/>
    <circle cx="168" cy="139" r="5" fill="#ff8333" class="ra-lamp ra-alt"/>
    <rect x="299" y="60" width="105" height="56" rx="6" fill="url(#slate)" stroke="#72859b"/>
    <rect x="306" y="67" width="78" height="42" rx="3" fill="url(#glass)"/>
    <path d="M309 91h12V76h15v23h15V82h15v9h15" stroke="#75dbf8" stroke-width="2" fill="none"/>
    <path class="ra-scan" d="M311 70v35" stroke="#d6f9ff" stroke-width="2"/>
    ${bolts([[394,75],[394,100]])}
    <rect x="297" y="148" width="108" height="42" rx="4" fill="url(#slate)" stroke="#668196"/>
    <rect x="304" y="156" width="94" height="26" rx="3" fill="#0b1924"/>
    <g class="ra-spool">
      <rect x="309" y="164" width="69" height="10" fill="url(#metal)"/>
      <g transform="translate(313 157)">${row(3,24,'<rect width="12" height="24" rx="2" fill="url(#orange)"/>')}</g>
    </g>
    ${caption(100,'CONTROLLER','M100 216v-17')}
    ${caption(237,'CAN BUS','M237 216l-8-12V174')}
    ${caption(352,'VALVE','M352 216v-26')}`
}

function gear(x,reverse){
  let teeth = ''
  for(let i=0;i<12;i++){
    teeth += `<path transform="rotate(${i*30})" d="M-5-20l1.5-8h7L5-20Z"/>`
  }
  return `
    <g transform="translate(${x} 122) rotate(${reverse?15:0})">
      <g class="${reverse?'ra-inverse':'ra-spin'}" fill="${reverse?'#f98636':'#b7cbd7'}">
        ${teeth}
        <circle r="22"/>
        <circle r="16" fill="#233749"/>
        <path d="M0-17v34m-17-17h34" stroke="${reverse?'#f98636':'#b7cbd7'}" stroke-width="6"/>
        <circle r="8"/><circle r="5" fill="url(#slate)"/>
      </g>
    </g>`
}

function extrusion(){
  return `
    ${bench()}
    <rect x="23" y="85" width="126" height="74" rx="9" fill="url(#slate)" stroke="#788fa7"/>
    <rect x="29" y="91" width="114" height="62" rx="31" fill="#061521" stroke="#526c83"/>
    ${gear(61,false)}${gear(111,true)}
    <path d="M149 102h208l26 13v14l-26 13H149Z" fill="url(#metal)"/>
    ${hopper(193,53)}
    <rect x="158" y="107" width="197" height="30" rx="3" fill="url(#glass)"/>
    <rect x="158" y="118" width="197" height="8" fill="url(#metal)"/>
    <clipPath id="barrel"><rect x="158" y="108" width="197" height="28"/></clipPath>
    <g clip-path="url(#barrel)">
      <g class="ra-auger">
        <g transform="translate(127 107)">
          ${row(11,23,'<path d="M0 0l15 30" stroke="url(#metal)" stroke-width="8"/>')}
        </g>
      </g>
    </g>
    <g transform="translate(223 98)">
      ${row(3,52,'<rect width="16" height="48" rx="3" fill="url(#orange)"/><path d="M3 7h10M3 41h10" stroke="#a03f0f" stroke-width="2"/>')}
    </g>
    <rect x="353" y="97" width="12" height="50" rx="3" fill="url(#slate)" stroke="#8598ab"/>
    <path d="M383 122q19 0 29 12" stroke="#ff792e" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path class="ra-feed" d="M383 122q19 0 29 12" stroke="#ffdc81" stroke-width="3" fill="none" stroke-dasharray="4 5"/>
    <g class="ra-heat" fill="none" stroke="#ffa465" stroke-width="2" stroke-linecap="round">
      ${[231,283,335].map(x=>`<path d="M${x} 88c10-11-10-13 0-25"/>`).join('')}
    </g>
    ${caption(86,'DRIVE GEARS','M86 216v-14l45-13v-29')}
    ${caption(286,'HEATER BANDS','M286 216v-70')}`
}

function drill(){
  return `
    <ellipse cx="262" cy="211" rx="111" ry="5" fill="#070e14"/>
    <path d="M79 86H16l9-7h54" fill="url(#metal)"/>
    <clipPath id="thread"><path d="M79 86H16l9-7h54Z"/></clipPath>
    <g clip-path="url(#thread)">
      <path class="ra-bit" stroke="#112134" stroke-width="4" stroke-dasharray="5 5" d="M5 82.5h80"/>
    </g>
    <path d="M66 71l40-6h28v36h-28l-40-7Z" fill="url(#slate)" stroke="#778c9e"/>
    <rect x="72" y="70" width="10" height="25" rx="2" fill="url(#metal)"/>
    <rect x="101" y="64" width="23" height="38" rx="2" fill="url(#metal)"/>
    <rect x="122" y="56" width="53" height="54" rx="5" fill="url(#slate)" stroke="#5d7388"/>
    <rect x="172" y="55" width="16" height="56" rx="3" fill="url(#orange)"/>
    <clipPath id="chuck">
      <rect x="126" y="59" width="44" height="48" rx="3"/>
    </clipPath>
    <g clip-path="url(#chuck)">
      <g class="ra-chuck" stroke="#0c1520" stroke-width="5">
        <path d="M126 -97h44m-44 10h44m-44 10h44m-44 10h44m-44 10h44m-44 10h44m-44 10h44m-44 10h44m-44 10h44m-44 10h44m-44 10h44m-44 10h44m-44 10h44m-44 10h44m-44 10h44m-44 10h44m-44 10h44m-44 10h44m-44 10h44m-44 10h44m-44 10h44"/>
      </g>
    </g>
    <g class="ra-running" stroke="#75dbf8" fill="none" stroke-linecap="round" stroke-width="2">
      <path d="M43 68q24 14 0 29m-9-3 6 4-1-7"/>
      <path d="M119 47q-23 1-22 13m2 47q4 10 16 12"/>
    </g>
    <path class="ra-trigger" d="M214 106v20q0 10 12 10h13v-30" fill="url(#slate)" stroke="#6a8296"/>
    <path d="M188 55h36l10-6h70l30 9q21 4 21 21v14q0 15-17 18l-51 8q-18 2-13 20l13 35 17 6v15h-82v-15l13-9-6-46q-1-12-11-12h-30Z" fill="url(#orange)" stroke="#ff9a50"/>
    <path d="M338 59q17 3 17 20v14q0 13-17 18l-36 5v-13l25-7V72l-27-8v-9Z" fill="url(#slate)"/>
    <path d="M244 111q9 5 19 4l22-5q-24 8-18 29l13 36h-36l-7-50Z" fill="#12202d" stroke="#293845"/>
    <path d="M243 131h22m-21 10h25m-23 10h26m-25 10h29" stroke="#4d6072" stroke-width="3"/>
    <path d="M205 66h65l18 9-11 24h-72Z" fill="url(#slate)"/>
    <path d="M253 69l-12 15h10l-5 12 17-17h-11Z" fill="#ff8837"/>
    <path d="M300 73l-7 18m16-18-7 18m16-18-7 18" stroke="#1d2c3b" stroke-width="4"/>
    ${bolts([[196,63],[196,103],[289,61],[289,103],[340,76],[340,93]])}
    <path d="M199 174h100l13 10v22l-6 5H193l-5-5v-22Z" fill="url(#slate)" stroke="#7e95a6"/>
    <path d="M191 189h118m-117 16h116" stroke="#0e1a25" stroke-width="3"/>
    <rect x="196" y="178" width="31" height="9" rx="3" fill="url(#orange)"/>
    <g transform="translate(263 194)" fill="#78f4ff" class="ra-lamp">
      ${row(4,10,'<rect width="7" height="6" rx="1"/>')}
    </g>
    <g transform="translate(356 86)" stroke="#75dbf8" stroke-width="2" class="ra-running">
      <path d="M7 -12h20M8 0h45M7 12h29"/>
    </g>
    ${caption(97,'CHUCK','M97 216v-71l34-18v-16')}
    ${caption(251,'BATTERY','M251 216v-5')}
    ${caption(367,'MOTOR','M367 216v-77l-44-26')}`
}

const illustrations = [
  ['Injection moulding',injection],
  ['CAN communication',controller],
  ['Industrial extruder',extrusion],
  ['Cordless drill',drill]
]

// Scope paint and clip references to each drawing. Hidden siblings share the DOM.
let serial = 0
export function roleArt(index){
  const [title,draw] = illustrations[index]
  const prefix = 'role-' + (++serial) + '-'
  const art = `
    <svg class="role-art" viewBox="0 0 440 256" aria-hidden="true" focusable="false">
      <defs>${surfaces()}</defs>
      <path d="M18 31l7-14h5l-7 14Zm9 0 7-14h5l-7 14Z" fill="#ff792e"/>
      <text class="ra-title" x="48" y="29">${title}</text>
      <text x="420" y="29" text-anchor="end">FIG. 0${index+1}</text>
      <path d="M18 42H422" stroke="#314557"/>
      ${draw()}
    </svg>`
  return art.replaceAll('id="','id="'+prefix).replaceAll('url(#','url(#'+prefix)
}
