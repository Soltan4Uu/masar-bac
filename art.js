const art=(view,svg)=>`<svg class="art" viewBox="0 0 ${view}" aria-hidden="true" fill="none" xmlns="http://www.w3.org/2000/svg">${svg}</svg>`
const star=(x,y,s,c='#ffb947')=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 -9Q1 -1 8 0Q1 1 0 9Q-1 1 -8 0Q-1 -1 0 -9" fill="${c}"/>`;
const drawings={
book:art('90 76',`<ellipse cx="44" cy="65" rx="33" ry="4.2" fill="#92ccbd" opacity=".37"/>
<g transform="rotate(-8 45 42)" stroke-linejoin="round">
<path d="m9 21 31 4q6-2 11-.2L79 20v38L53 61q-6 7-15 0l-29-3z" fill="#118d87" stroke="#0b7f77" stroke-width="4"/>
<path d="M45 57Q37 51 11 53V18Q32 14 45 22Q58 12 78 17V53Q58 50 45 57" fill="#b8e6da" stroke="#21a999" stroke-width="3"/>
<path d="M45 54Q32 47 14 49V13Q33 12 45 21V54" fill="#fdfefa"/><path d="M45 54Q56 46 75 49V13Q55 12 45 21V54" fill="#fff"/>
<path d="M45 54 40 18 45 21 50 18 48 52" fill="#c4efed"/>
<path d="M20 23q8-.5 16 3m-16 5q8-.5 16 3m-16 5q7-.5 11 1M55 25q5-2 13-2m-13 10q5-2 13-2m-13 10q5-2 13-2" stroke="#88cfc9" stroke-width="2.5" stroke-linecap="round"/>
<path d="M25 13v21l4-4 4 5V15" fill="#ffa83e"/></g>${star(11,13,.88,'#2abc9f')}${star(72,8,.6)}`),
paper:art('90 76',`<ellipse cx="46" cy="66" rx="31" ry="4" fill="#9270cb" opacity=".19"/>
<g transform="rotate(-12 43 40)"><rect x="16" y="12" width="42" height="52" rx="6" fill="#9873ee"/><rect x="20" y="14" width="38" height="47" rx="5" fill="#b79cff"/></g>
<g transform="rotate(8 41 39)">
<rect x="25" y="10" width="40" height="53" rx="5" fill="#8967e4"/><rect x="24" y="7" width="40" height="53" rx="5" fill="white" stroke="#c5adff" stroke-width="1.5"/>
<path d="M31 19H47M31 26H54M31 33H52M31 40H47M31 47H43" stroke="#c8b8f3" stroke-width="3" stroke-linecap="round"/>
<circle cx="56" cy="16" r="10" fill="#7b54df"/><path d="m51 16 3 3 6-6" stroke="white" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>
<g transform="rotate(37 62 44)"><rect x="57" y="20" width="10" height="38" rx="2" fill="#ed8a31"/><rect x="57" y="20" width="6" height="38" fill="#ffbf48"/>
<path d="m57 57 5 10 5-10" fill="#ffd496"/><path d="m60 63 2 4 2-4" fill="#583666"/>
<rect x="57" y="17" width="10" height="11" rx="4" fill="#ff7f78"/><path d="M57 26h10" stroke="#7154c3" stroke-width="4"/></g>${star(10,13,.75)}${star(77,51,.75,'#a883f5')}`),
calc:art('90 76',`<ellipse cx="44" cy="66" rx="28" ry="4" fill="#f89a61" opacity=".22"/>
<g transform="rotate(-13 43 38)"><rect x="22" y="9" width="45" height="56" rx="8" fill="#e56845"/><rect x="20" y="6" width="44" height="56" rx="8" fill="#ff9562"/><rect x="24" y="10" width="36" height="17" rx="4" fill="#e87941"/>
<rect x="25" y="11" width="34" height="14" rx="3" fill="#fff7e7"/>
<path d="M48 15v6m6-6v6" stroke="#c46844" stroke-width="2.5" stroke-linecap="round"/>
${[0,1,2,3,4,5,6,7].map(i=>`<rect x="${26+(i%3)*12}" y="${30+Math.floor(i/3)*10}" width="8.5" height="7" rx="2" fill="${i===5?'#a44f45':'#ffefd6'}"/>`).join('')}
<rect x="50" y="40" width="8.5" height="17" fill="#ab5141" rx="2"/><path d="M52.5 48h3.5m-1.8-1.8v3.6" stroke="white" stroke-width="1.4" stroke-linecap="round"/></g>
${star(73,18,1.1,'#fa8b52')}${star(12,50,.8)}<circle cx="75" cy="50" r="2" fill="#ffb76c"/>`),
cal:art('90 76',`<ellipse cx="44" cy="64" rx="32" ry="4" fill="#588ede" opacity=".16"/>
<g transform="rotate(9 45 37)">
<rect x="16" y="16" width="57" height="46" rx="8" fill="#4284cf"/><rect x="14" y="13" width="56" height="46" rx="7" fill="#94c5ff"/>
<rect x="14" y="13" width="56" height="43" rx="7" fill="#fff"/>
<path d="M14 20q0-7 7-7h42q7 0 7 7v7H14" fill="#5999f8"/>
<path d="M27 9v9m29-9v9" stroke="#3462b7" stroke-width="5" stroke-linecap="round"/>
${[0,1,2,3,4,5,6,7].map(i=>`<rect x="${21+(i%4)*11}" y="${32+Math.floor(i/4)*10}" width="7" height="6" rx="1.6" fill="${i===1?'#fd986a':'#bad6ff'}"/>`).join('')}</g>
<circle cx="66" cy="50" r="13" fill="#397bdf"/><path d="m60 50 4 4 8-9" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${star(78,12,.75)}${star(10,52,.7,'#6198ef')}`),
goal:art('172 102',`<ellipse cx="86" cy="94" rx="58" ry="5" fill="#cfc1ff" opacity=".5"/>
<path d="M50 91Q41 70 17 68Q21 87 50 91M115 91Q131 58 156 56Q144 85 115 91" fill="#9880ef"/>
<path d="M56 91Q37 68 46 47Q56 48 61 90M122 90Q136 69 158 78Q150 89 122 90" fill="#b6a5f8"/>
<path d="m40 90 87-1M63 25H45q0 25 25 30m39-30h18q0 25-25 30" stroke="#ec922a" stroke-width="7" stroke-linejoin="round"/>
<path d="M79 57v16l-10 6h34l-10-6V57" fill="#e7902b"/><rect x="66" y="78" width="40" height="8" rx="3" fill="#6445ce"/><rect x="58" y="85" width="55" height="9" rx="4" fill="#8363f0"/>
<path d="M60 19H112Q112 64 86 65Q60 64 60 19" fill="#ffb934"/><path d="M62 22Q62 57 81 62Q69 53 70 22" fill="#ffdb76"/>
<path d="M87 65q27-5 25-46h-8q1 37-17 46" fill="#ff982d"/><rect x="55" y="14" width="62" height="10" rx="5" fill="#ffca55"/>
<path d="m86 28 4 8 9 1-7 7 2 9-8-4-8 4 2-9-7-7 9-1Z" fill="#fff9d7"/>
${star(28,39,1.2,'#9675ee')}${star(141,25,.95)}${star(117,66,.88,'#8b6ce5')}${star(42,10,.58)}
<path d="m18 21-3-5m121 30 5-2m-13-33 3-5M30 57l-4 2" stroke="#fa9d7b" stroke-width="3" stroke-linecap="round"/>`),
avatar:art('48 48',`<circle cx="24" cy="24" r="24" fill="#dcd3ff"/><path d="M4 48q4-14 20-14t20 14" fill="#7051d6"/><path d="M19 29h10v9q-5 6-10 0" fill="#f5ad77"/><circle cx="12" cy="25" r="4" fill="#fcb681"/><circle cx="36" cy="25" r="4" fill="#fcb681"/><rect x="12" y="10" width="24" height="26" rx="11" fill="#ffca97"/><path d="M11 24Q4 9 17 8Q26 0 33 6Q43 3 38 13q3 4-2 11l-3-10q-6 5-17 2l-3 8" fill="#392962"/><g stroke="#392962" stroke-width="1.6" fill="none"><circle cx="18" cy="24" r="5"/><circle cx="30" cy="24" r="5"/><path d="M23 24h2m-4 6q3 3 6 0"/></g><g fill="#392962"><circle cx="18" cy="24" r="1.3"/><circle cx="30" cy="24" r="1.3"/></g>`)
};
