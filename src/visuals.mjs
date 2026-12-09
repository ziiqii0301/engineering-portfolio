const icons = {
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H5m6 6-6-6 6-6"/>',
  up: '<path d="M12 20V5m-6 6 6-6 6 6"/>',
  mark: '<path d="M3 18h18M5 18V9h14v9M5 16l7-10 7 10M12 6v12"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  network: '<path d="M12 5v7M5 19v-7h14v7"/><circle cx="12" cy="4" r="2"/><circle cx="5" cy="20" r="2"/><circle cx="19" cy="20" r="2"/>',
  people: '<circle cx="12" cy="7" r="3"/><path d="M5 21v-2a7 7 0 0 1 14 0v2M3 14a4 4 0 0 1 3-3m15 3a4 4 0 0 0-3-3"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="1.5"/><path d="m4 17 5-5 4 4 3-3 4 4"/>',
  video: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m10 8 6 4-6 4z"/>',
  zoom: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4m-9.5-12v5m-2.5-2.5h5"/>'
};

export function icon(name) {
  return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${icons[name]}</svg>`;
}

const drawings = {
  bridge: `
    <g class="draft-guide"><path d="M34 216h492M55 75v174m450-174v174M55 240h450m-450-5v10m450-10v10M280 62v151M38 126v84m-6-84h12m-12 84h12"/></g>
    <g class="draft-fill"><path d="M59 184 129 106 431 106 501 184Z"/><path d="M52 184h456v11H52z"/></g>
    <g class="draft-main">
      <path d="M59 184 129 106h302l70 78M59 184h442M129 106l73 78 78-78 78 78 73-78M129 106v78m73-78v78m78-78v78m78-78v78m73-78v78M59 195h442M129 195v21m302-21v21M115 216h28m274 0h28"/>
      <path d="M59 181 129 103h302l70 78M74 195l10 14h-20zm402 0 10 14h-20z"/>
    </g>
    <g class="draft-points"><circle cx="129" cy="106" r="4"/><circle cx="202" cy="184" r="4"/><circle cx="280" cy="106" r="4"/><circle cx="358" cy="184" r="4"/><circle cx="431" cy="106" r="4"/></g>
    <g class="draft-guide"><path d="M130 101l-35-35H61m369 35 29-35h33M277 230v20m6-20v20"/></g>
    <g class="draft-type"><text x="60" y="58">A</text><text x="484" y="58">A′</text><text x="260" y="273">SPAN</text></g>`,
  arm: `
    <g class="draft-guide"><path d="M105 215h347M142 72v154m262-161v150M181 89h198M244 38v170M109 226h303"/><circle cx="245" cy="114" r="74"/></g>
    <g class="draft-fill"><path d="M125 195h129l19 15v11H106v-11zM164 195v-30l50-57 21 15-41 56v16zM210 111l-31-61 22-13 41 58zM203 53l93 13-3 23-94-8z"/><rect x="291" y="63" width="34" height="29" rx="5"/></g>
    <g class="draft-main"><circle cx="229" cy="110" r="17"/><circle cx="229" cy="110" r="6"/><circle cx="192" cy="55" r="17"/><circle cx="192" cy="55" r="6"/><path d="M325 69h17l16 12-15 13h-18m17-28 20-8 15 12m-35 27 20 8 15-12M134 210h104M174 195h15"/></g>
    <g class="draft-guide"><path d="M284 181h32l24-30h76m-18-3 18 3-12 14"/></g>`,
  solar: `
    <g class="draft-guide"><path d="M95 199h369M133 64v151m278-135v135M98 216h363M132 60h280"/><circle cx="361" cy="119" r="54"/></g>
    <g class="draft-fill"><path d="M153 67h125l-35 100H118zM166 167l-11 32h80l-9-32z"/><rect x="312" y="79" width="100" height="86" rx="8"/></g>
    <g class="draft-main"><path d="M145 91h125m-134 25h125m-134 25h125m-58-74-35 100m77-100-35 100M293 131h19m-69 37 47 19h73v-22"/><circle cx="362" cy="122" r="33"/><circle cx="362" cy="122" r="5"/><path d="M363 116c-13-19 17-23 17-10 0 5-6 9-12 13m-10 2c-23-1-12 24 0 18 5-3 7-8 6-12m3-1c9 21 28 1 16-6-4-2-9-1-15 2"/><path d="M83 59h19m-9-10v20m14 9 13 9m-25 7 15 6m13-43 5 13"/></g>`
};

export function artwork(name) {
  const viewBox = name === 'bridge' ? '0 35 560 250' : '65 24 420 210';
  return `<svg class="drawing" viewBox="${viewBox}" aria-hidden="true" focusable="false">${drawings[name]}</svg>`;
}
