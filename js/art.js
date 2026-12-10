(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  /* =========================================================================
     CHƠI ĐÊ — 53 BESPOKE ILLUSTRATED VECTOR COVERS (ZERO NEON!)
     Crafted in warm editorial / tabletop / studio styles per game world.
     ========================================================================= */
  DuoArena.SVG_ART = {
    neonkart: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs><linearGradient id="a_nk_sky" x1="0" y1="0" x2="0" y2="128" gradientUnits="userSpaceOnUse"><stop stop-color="#090b1a"/><stop offset="0.58" stop-color="#4c1d95"/><stop offset="1" stop-color="#f97316"/></linearGradient></defs>' +
          '<rect width="480" height="128" fill="url(#a_nk_sky)"/>' +
          '<circle cx="240" cy="118" r="46" fill="#fde047" opacity="0.88"/>' +
          '<rect y="124" width="480" height="146" fill="#111827"/>' +
          '<polygon points="196,124 284,124 440,270 40,270" fill="#ef4444"/>' +
          '<polygon points="204,124 276,124 404,270 76,270" fill="#334155"/>' +
          '<polygon points="237,124 243,124 252,270 228,270" fill="#fde047" opacity="0.8"/>' +
          '<rect x="190" y="196" width="100" height="28" rx="10" fill="#f97316" stroke="#fff" stroke-width="3"/>' +
          '<rect x="176" y="206" width="18" height="28" rx="5" fill="#0f172a"/><rect x="286" y="206" width="18" height="28" rx="5" fill="#0f172a"/>' +
          '<circle cx="240" cy="186" r="14" fill="#fff"/><path d="M226 186a14 14 0 0 1 28 0z" fill="#f97316"/>' +
          '<polygon points="218,224 224,252 230,224" fill="#38bdf8"/><polygon points="250,224 256,252 262,224" fill="#38bdf8"/>' +
          '<rect x="266" y="152" width="46" height="16" rx="6" fill="#38bdf8" stroke="#fff" stroke-width="2"/>' +
        '</svg>'
      );
    },
    goldminer: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs>' +
            '<linearGradient id="a_gm_sky" x1="0" y1="0" x2="0" y2="90" gradientUnits="userSpaceOnUse"><stop stop-color="#1e1b4b"/><stop offset="0.55" stop-color="#c2410c"/><stop offset="1" stop-color="#f59e0b"/></linearGradient>' +
            '<linearGradient id="a_gm_soil" x1="0" y1="84" x2="0" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#7c4720"/><stop offset="0.45" stop-color="#452410"/><stop offset="1" stop-color="#1c0d06"/></linearGradient>' +
            '<radialGradient id="a_gm_gold" cx="0.35" cy="0.35" r="0.7"><stop stop-color="#fef9c3"/><stop offset="0.45" stop-color="#facc15"/><stop offset="1" stop-color="#b45309"/></radialGradient>' +
          '</defs>' +
          '<rect width="480" height="86" fill="url(#a_gm_sky)"/>' +
          '<circle cx="240" cy="82" r="34" fill="#fde047" opacity="0.45"/>' +
          '<rect y="84" width="480" height="186" fill="url(#a_gm_soil)"/>' +
          '<rect y="78" width="480" height="12" fill="#451a03"/><rect y="76" width="480" height="3" fill="#cbd5e1"/>' +
          '<rect x="94" y="42" width="68" height="36" rx="7" fill="#5c2808" stroke="#f97316" stroke-width="3"/>' +
          '<circle cx="128" cy="34" r="10" fill="#fed7aa"/><path d="M116 32a12 12 0 0 1 24 0z" fill="#f97316"/><circle cx="128" cy="24" r="3.5" fill="#fef08a"/>' +
          '<rect x="318" y="42" width="68" height="36" rx="7" fill="#5c2808" stroke="#38bdf8" stroke-width="3"/>' +
          '<circle cx="352" cy="34" r="10" fill="#fed7aa"/><path d="M340 32a12 12 0 0 1 24 0z" fill="#38bdf8"/><circle cx="352" cy="24" r="3.5" fill="#fef08a"/>' +
          '<line x1="128" y1="78" x2="188" y2="184" stroke="#e2e8f0" stroke-width="3.5" stroke-dasharray="6 4"/>' +
          '<line x1="352" y1="78" x2="294" y2="162" stroke="#e2e8f0" stroke-width="3.5" stroke-dasharray="6 4"/>' +
          '<polygon points="188,164 218,182 210,218 170,220 156,190" fill="url(#a_gm_gold)" stroke="#fef08a" stroke-width="3"/>' +
          '<polygon points="294,142 316,162 294,188 272,162" fill="#38bdf8" stroke="#ffffff" stroke-width="2.5"/>' +
          '<rect x="364" y="182" width="40" height="48" rx="6" fill="#dc2626" stroke="#1f2937" stroke-width="3"/>' +
          '<rect x="364" y="198" width="40" height="14" fill="#fef08a"/>' +
          '<text x="384" y="209" text-anchor="middle" fill="#7f1d1d" font-family="monospace" font-weight="900" font-size="11">TNT</text>' +
          '<circle cx="88" cy="206" r="24" fill="#475569" stroke="#1e293b" stroke-width="3"/>' +
          '<ellipse cx="242" cy="222" rx="20" ry="17" fill="#b45309" stroke="#fde68a" stroke-width="2.5"/>' +
          '<text x="242" y="228" text-anchor="middle" fill="#fef08a" font-weight="900" font-size="18">?</text>' +
        '</svg>'
      );
    },
    overcooked: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#f5ead6"/>' +
          '<rect x="0" y="0" width="480" height="62" fill="#0f172a"/>' +
          '<rect x="20" y="10" width="128" height="42" rx="9" fill="#fffbeb" stroke="#d97706" stroke-width="2"/><rect x="30" y="38" width="102" height="6" rx="3" fill="#22c55e"/>' +
          '<rect x="164" y="10" width="128" height="42" rx="9" fill="#fffbeb" stroke="#d97706" stroke-width="2"/><rect x="174" y="38" width="68" height="6" rx="3" fill="#f59e0b"/>' +
          '<rect x="308" y="10" width="128" height="42" rx="9" fill="#fef2f2" stroke="#ef4444" stroke-width="2.5"/><rect x="318" y="38" width="32" height="6" rx="3" fill="#ef4444"/>' +
          '<rect x="36" y="86" width="408" height="156" rx="20" fill="#faf6ef" stroke="#92400e" stroke-width="12"/>' +
          '<circle cx="144" cy="168" r="34" fill="#f97316" stroke="#ffffff" stroke-width="4"/><circle cx="144" cy="164" r="20" fill="#fed7aa"/><circle cx="137" cy="162" r="3" fill="#0f172a"/><circle cx="151" cy="162" r="3" fill="#0f172a"/><circle cx="144" cy="136" r="17" fill="#fff7ed" stroke="#cbd5e1" stroke-width="2"/>' +
          '<circle cx="336" cy="168" r="34" fill="#38bdf8" stroke="#ffffff" stroke-width="4"/><circle cx="336" cy="164" r="20" fill="#fed7aa"/><circle cx="329" cy="162" r="3" fill="#0f172a"/><circle cx="343" cy="162" r="3" fill="#0f172a"/><circle cx="336" cy="136" r="17" fill="#e0f2fe" stroke="#cbd5e1" stroke-width="2"/>' +
          '<circle cx="240" cy="170" r="38" fill="#ffffff" stroke="#cbd5e1" stroke-width="4"/>' +
          '<ellipse cx="240" cy="182" rx="24" ry="10" fill="#d97706"/><ellipse cx="240" cy="174" rx="23" ry="9" fill="#5c2416"/><rect x="218" y="164" width="44" height="7" rx="3" fill="#facc15"/><ellipse cx="240" cy="162" rx="24" ry="8" fill="#22c55e"/><path d="M216 158a24 16 0 0 1 48 0z" fill="#f59e0b"/>' +
        '</svg>'
      );
    },
    bomberman: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#0f172a"/>' +
          '<rect x="28" y="22" width="424" height="226" rx="16" fill="#212e40" stroke="#475569" stroke-width="6"/>' +
          '<rect x="78" y="60" width="52" height="52" rx="7" fill="#c2410c" stroke="#431407" stroke-width="3"/>' +
          '<rect x="350" y="154" width="52" height="52" rx="7" fill="#c2410c" stroke="#431407" stroke-width="3"/>' +
          '<rect x="176" y="110" width="128" height="50" rx="14" fill="#ea580c" opacity="0.9"/>' +
          '<rect x="215" y="54" width="50" height="162" rx="14" fill="#ea580c" opacity="0.9"/>' +
          '<rect x="227" y="76" width="26" height="118" rx="9" fill="#fef08a"/>' +
          '<rect x="198" y="122" width="84" height="26" rx="9" fill="#fef08a"/>' +
          '<circle cx="240" cy="135" r="27" fill="#0f172a" stroke="#ef4444" stroke-width="4"/>' +
          '<circle cx="256" cy="110" r="8" fill="#fef08a"/>' +
          '<circle cx="108" cy="186" r="24" fill="#f97316" stroke="#fff" stroke-width="3"/><rect x="94" y="178" width="28" height="14" rx="6" fill="#0f172a"/><circle cx="102" cy="185" r="3" fill="#fff"/><circle cx="114" cy="185" r="3" fill="#fff"/>' +
          '<circle cx="372" cy="88" r="24" fill="#38bdf8" stroke="#fff" stroke-width="3"/><rect x="358" y="80" width="28" height="14" rx="6" fill="#0f172a"/><circle cx="366" cy="87" r="3" fill="#fff"/><circle cx="378" cy="87" r="3" fill="#fff"/>' +
        '</svg>'
      );
    },
    granny: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs><radialGradient id="a_gr_fl" cx="0.5" cy="0.5" r="0.65"><stop stop-color="#3b2618"/><stop offset="0.65" stop-color="#181210"/><stop offset="1" stop-color="#050507"/></radialGradient></defs>' +
          '<rect width="480" height="270" fill="url(#a_gr_fl)"/>' +
          '<polygon points="0,0 165,42 165,228 0,270" fill="#2c221a" opacity="0.7"/>' +
          '<polygon points="480,0 315,42 315,228 480,270" fill="#261d16" opacity="0.7"/>' +
          '<rect x="176" y="28" width="128" height="184" rx="10" fill="#5c1e12" stroke="#b45309" stroke-width="4"/>' +
          '<line x1="174" y1="84" x2="306" y2="104" stroke="#b45309" stroke-width="12"/>' +
          '<line x1="174" y1="142" x2="306" y2="122" stroke="#b45309" stroke-width="12"/>' +
          '<circle cx="240" cy="112" r="16" fill="#facc15" stroke="#713f12" stroke-width="3"/>' +
          '<circle cx="240" cy="216" r="34" fill="#e2e8f0" stroke="#dc2626" stroke-width="4"/>' +
          '<circle cx="228" cy="212" r="7" fill="#09090b"/><circle cx="252" cy="212" r="7" fill="#09090b"/>' +
          '<circle cx="228" cy="212" r="3.5" fill="#ef4444"/><circle cx="252" cy="212" r="3.5" fill="#ef4444"/>' +
          '<text x="240" y="24" text-anchor="middle" fill="#dc2626" font-family="serif" font-weight="900" font-size="16" letter-spacing="4">3D HORROR · DAY 1</text>' +
        '</svg>'
      );
    },
    feedcups: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#fdf2f8"/>' +
          '<rect x="0" y="0" width="480" height="68" fill="#312e81"/>' +
          '<polygon points="104,102 174,102 164,212 114,212" fill="#b45309" stroke="#ffffff" stroke-width="5"/>' +
          '<ellipse cx="139" cy="108" rx="33" ry="11" fill="#fef3c7"/>' +
          '<circle cx="128" cy="196" r="6" fill="#1c1917"/><circle cx="142" cy="200" r="6" fill="#1c1917"/><circle cx="154" cy="194" r="6" fill="#1c1917"/>' +
          '<polygon points="205,88 275,88 265,212 215,212" fill="#16a34a" stroke="#ffffff" stroke-width="5"/>' +
          '<ellipse cx="240" cy="96" rx="33" ry="12" fill="#ffffff"/>' +
          '<rect x="234" y="48" width="12" height="48" rx="6" fill="#f43f5e"/>' +
          '<polygon points="306,102 376,102 366,212 316,212" fill="#db2777" stroke="#ffffff" stroke-width="5"/>' +
          '<ellipse cx="341" cy="108" rx="33" ry="11" fill="#ffe4e6"/>' +
        '</svg>'
      );
    },
    bubbleshooter: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#0b1120"/>' +
          '<circle cx="120" cy="64" r="26" fill="#ef4444"/><circle cx="111" cy="55" r="7" fill="#fff" opacity="0.55"/>' +
          '<circle cx="174" cy="64" r="26" fill="#ef4444"/><circle cx="165" cy="55" r="7" fill="#fff" opacity="0.55"/>' +
          '<circle cx="228" cy="64" r="26" fill="#38bdf8"/><circle cx="219" cy="55" r="7" fill="#fff" opacity="0.55"/>' +
          '<circle cx="282" cy="64" r="26" fill="#22c55e"/><circle cx="273" cy="55" r="7" fill="#fff" opacity="0.55"/>' +
          '<circle cx="336" cy="64" r="26" fill="#facc15"/><circle cx="327" cy="55" r="7" fill="#fff" opacity="0.55"/>' +
          '<circle cx="147" cy="110" r="26" fill="#ef4444"/><circle cx="138" cy="101" r="7" fill="#fff" opacity="0.55"/>' +
          '<circle cx="201" cy="110" r="26" fill="#a855f7"/><circle cx="192" cy="101" r="7" fill="#fff" opacity="0.55"/>' +
          '<circle cx="255" cy="110" r="26" fill="#38bdf8"/><circle cx="246" cy="101" r="7" fill="#fff" opacity="0.55"/>' +
          '<circle cx="309" cy="110" r="26" fill="#22c55e"/><circle cx="300" cy="101" r="7" fill="#fff" opacity="0.55"/>' +
          '<line x1="240" y1="230" x2="174" y2="128" stroke="#ffffff" stroke-opacity="0.55" stroke-width="4" stroke-dasharray="8 8"/>' +
          '<circle cx="240" cy="230" r="26" fill="#ef4444" stroke="#ffffff" stroke-width="4"/>' +
        '</svg>'
      );
    },
    xiangqi: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#d4a363"/>' +
          '<rect x="34" y="22" width="412" height="226" fill="#e5be84" stroke="#5c3317" stroke-width="5"/>' +
          '<line x1="34" y1="135" x2="446" y2="135" stroke="#5c3317" stroke-width="3"/>' +
          '<line x1="184" y1="22" x2="296" y2="135" stroke="#6b3e1b" stroke-width="2"/>' +
          '<line x1="296" y1="22" x2="184" y2="135" stroke="#6b3e1b" stroke-width="2"/>' +
          '<circle cx="176" cy="135" r="46" fill="#fef3c7" stroke="#b91c1c" stroke-width="5"/>' +
          '<text x="176" y="151" text-anchor="middle" fill="#b91c1c" font-family="serif" font-weight="800" font-size="44">帥</text>' +
          '<circle cx="304" cy="135" r="46" fill="#fef3c7" stroke="#0f172a" stroke-width="5"/>' +
          '<text x="304" y="151" text-anchor="middle" fill="#0f172a" font-family="serif" font-weight="800" font-size="44">將</text>' +
        '</svg>'
      );
    },
    firewater: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs>' +
            '<linearGradient id="a_fw_bg" x1="0" y1="0" x2="480" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#3b2f28"/><stop offset="0.55" stop-color="#2c2420"/><stop offset="1" stop-color="#1e2a30"/></linearGradient>' +
            '<linearGradient id="a_fw_st" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7c6858"/><stop offset="1" stop-color="#534439"/></linearGradient>' +
          '</defs>' +
          '<rect width="480" height="270" fill="url(#a_fw_bg)"/>' +
          '<circle cx="128" cy="110" r="82" fill="#f97316" fill-opacity="0.18"/>' +
          '<circle cx="352" cy="110" r="82" fill="#38bdf8" fill-opacity="0.18"/>' +
          '<rect x="0" y="212" width="480" height="58" fill="url(#a_fw_st)"/>' +
          '<rect x="0" y="210" width="480" height="6" fill="#a08874"/>' +
          '<rect x="44" y="138" width="142" height="18" rx="5" fill="#6b584b" stroke="#9c8573" stroke-width="2"/>' +
          '<rect x="294" y="138" width="142" height="18" rx="5" fill="#6b584b" stroke="#9c8573" stroke-width="2"/>' +
          '<rect x="168" y="209" width="66" height="11" rx="5.5" fill="#ea580c"/><rect x="176" y="210" width="50" height="3.5" rx="2" fill="#fde047"/>' +
          '<rect x="246" y="209" width="66" height="11" rx="5.5" fill="#0284c7"/><rect x="254" y="210" width="50" height="3.5" rx="2" fill="#bae6fd"/>' +
          '<rect x="86" y="70" width="50" height="68" rx="14" fill="#5c2416" stroke="#fb923c" stroke-width="3"/><circle cx="111" cy="102" r="9" fill="#fed7aa"/>' +
          '<rect x="344" y="70" width="50" height="68" rx="14" fill="#133a52" stroke="#38bdf8" stroke-width="3"/><circle cx="369" cy="102" r="9" fill="#bae6fd"/>' +
          '<path d="M126 196C126 170 140 156 146 142C158 158 166 172 166 196C166 208 158 214 146 214C134 214 126 208 126 196Z" fill="#f97316"/>' +
          '<path d="M135 198C135 182 142 172 146 164C152 174 157 183 157 198C157 205 152 208 146 208C140 208 135 205 135 198Z" fill="#fde047" opacity="0.5"/>' +
          '<circle cx="141" cy="190" r="3.4" fill="#fff"/><circle cx="151" cy="190" r="3.4" fill="#fff"/><circle cx="142" cy="190" r="1.5" fill="#1c1917"/><circle cx="152" cy="190" r="1.5" fill="#1c1917"/>' +
          '<path d="M314 196C314 174 324 156 334 142C344 156 354 174 354 196C354 208 346 214 334 214C322 214 314 208 314 196Z" fill="#0ea5e9"/>' +
          '<circle cx="329" cy="190" r="3.4" fill="#fff"/><circle cx="339" cy="190" r="3.4" fill="#fff"/><circle cx="328" cy="190" r="1.5" fill="#0f172a"/><circle cx="338" cy="190" r="1.5" fill="#0f172a"/>' +
          '<polygon points="240,56 254,74 240,92 226,74" fill="#facc15" stroke="#fef9c3" stroke-width="2"/>' +
        '</svg>'
      );
    },
    hockey: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs><linearGradient id="a_hk_ice" x1="0" y1="0" x2="0" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#f2f9ff"/><stop offset="1" stop-color="#dbeefa"/></linearGradient></defs>' +
          '<rect width="480" height="270" fill="#1e293b"/>' +
          '<rect x="18" y="16" width="444" height="238" rx="28" fill="url(#a_hk_ice)" stroke="#94a3b8" stroke-width="4"/>' +
          '<rect x="150" y="18" width="6" height="234" fill="#3b82f6" opacity="0.28"/>' +
          '<rect x="324" y="18" width="6" height="234" fill="#3b82f6" opacity="0.28"/>' +
          '<rect x="237" y="18" width="6" height="234" fill="#e11d48" opacity="0.45"/>' +
          '<circle cx="240" cy="135" r="46" stroke="#e11d48" stroke-opacity="0.45" stroke-width="3.5"/>' +
          '<path d="M20 92 A43 43 0 0 1 20 178" fill="#e11d48" fill-opacity="0.12" stroke="#e11d48" stroke-width="3"/>' +
          '<path d="M460 92 A43 43 0 0 0 460 178" fill="#0284c7" fill-opacity="0.12" stroke="#0284c7" stroke-width="3"/>' +
          '<circle cx="122" cy="148" r="32" fill="#0f172a" fill-opacity="0.14" transform="translate(0,5)"/>' +
          '<circle cx="122" cy="148" r="30" fill="#e11d48" stroke="#fff" stroke-width="5"/><circle cx="122" cy="148" r="13" fill="#9f1239"/>' +
          '<circle cx="358" cy="122" r="32" fill="#0f172a" fill-opacity="0.14" transform="translate(0,5)"/>' +
          '<circle cx="358" cy="122" r="30" fill="#0284c7" stroke="#fff" stroke-width="5"/><circle cx="358" cy="122" r="13" fill="#075985"/>' +
          '<path d="M164 138L244 108" stroke="#f59e0b" stroke-opacity="0.35" stroke-width="10" stroke-linecap="round"/>' +
          '<circle cx="250" cy="108" r="16" fill="#0f172a" stroke="#f59e0b" stroke-width="3.5"/><circle cx="250" cy="108" r="5" fill="#facc15"/>' +
        '</svg>'
      );
    },
    tank: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs><linearGradient id="a_tk_bg" x1="0" y1="0" x2="480" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#f4e4c7"/><stop offset="1" stop-color="#dec092"/></linearGradient></defs>' +
          '<rect width="480" height="270" fill="url(#a_tk_bg)"/>' +
          '<g stroke="#b89460" stroke-opacity="0.28" stroke-width="1"><path d="M60 0V270M120 0V270M180 0V270M240 0V270M300 0V270M360 0V270M420 0V270M0 68H480M0 135H480M0 202H480"/></g>' +
          '<rect x="216" y="68" width="52" height="140" rx="10" fill="#78350f" fill-opacity="0.18" transform="translate(5,6)"/>' +
          '<rect x="216" y="68" width="52" height="140" rx="10" fill="#9a6842" stroke="#694122" stroke-width="3"/>' +
          '<g transform="translate(115,156) rotate(-18)">' +
            '<rect x="-27" y="-23" width="54" height="10" rx="4" fill="#334155"/><rect x="-27" y="13" width="54" height="10" rx="4" fill="#334155"/>' +
            '<rect x="-22" y="-16" width="44" height="32" rx="7" fill="#d97706" stroke="#78350f" stroke-width="2.5"/>' +
            '<rect x="4" y="-4" width="34" height="8" rx="3" fill="#92400e"/><circle cx="0" cy="0" r="11" fill="#f59e0b" stroke="#fff" stroke-width="2.5"/>' +
          '</g>' +
          '<g transform="translate(366,114) rotate(162)">' +
            '<rect x="-27" y="-23" width="54" height="10" rx="4" fill="#334155"/><rect x="-27" y="13" width="54" height="10" rx="4" fill="#334155"/>' +
            '<rect x="-22" y="-16" width="44" height="32" rx="7" fill="#2563eb" stroke="#1e3a8a" stroke-width="2.5"/>' +
            '<rect x="4" y="-4" width="34" height="8" rx="3" fill="#1d4ed8"/><circle cx="0" cy="0" r="11" fill="#3b82f6" stroke="#fff" stroke-width="2.5"/>' +
          '</g>' +
          '<path d="M168 124L240 34L314 96" stroke="#b91c1c" stroke-width="3.2" stroke-dasharray="7 6" stroke-linecap="round"/>' +
          '<circle cx="240" cy="34" r="8" fill="#ea580c" stroke="#fff" stroke-width="2"/><circle cx="314" cy="96" r="11" fill="#f97316" fill-opacity="0.35"/>' +
        '</svg>'
      );
    },
    battleship: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs><linearGradient id="a_bs_sea" x1="0" y1="0" x2="480" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#dbeafe"/><stop offset="0.5" stop-color="#bfdbfe"/><stop offset="1" stop-color="#93c5fd"/></linearGradient></defs>' +
          '<rect width="480" height="270" fill="url(#a_bs_sea)"/>' +
          '<g stroke="#2563eb" stroke-opacity="0.16" stroke-width="1"><path d="M60 0V270M120 0V270M180 0V270M240 0V270M300 0V270M360 0V270M420 0V270M0 54H480M0 108H480M0 162H480M0 216H480"/></g>' +
          '<circle cx="240" cy="135" r="98" stroke="#1d4ed8" stroke-opacity="0.22" stroke-width="2" stroke-dasharray="6 6"/>' +
          '<path d="M72 140C97 113 138 107 186 107H348C380 107 406 125 418 140C406 155 380 173 348 173H186C138 173 97 167 72 140Z" fill="#1e3a8a" fill-opacity="0.18"/>' +
          '<path d="M70 135C95 108 136 102 184 102H346C378 102 404 120 416 135C404 150 378 168 346 168H184C136 168 95 162 70 135Z" fill="#475569" stroke="#1e293b" stroke-width="2.8"/>' +
          '<path d="M104 135C120 120 150 116 188 116H338C362 116 382 124 392 135C382 146 362 154 338 154H188C150 154 120 150 104 135Z" fill="#334155"/>' +
          '<rect x="206" y="120" width="66" height="30" rx="7" fill="#64748b" stroke="#e2e8f0" stroke-width="2"/>' +
          '<circle cx="152" cy="135" r="12" fill="#94a3b8" stroke="#1e293b" stroke-width="2"/><line x1="118" y1="131" x2="148" y2="131" stroke="#f8fafc" stroke-width="3.2"/><line x1="118" y1="139" x2="148" y2="139" stroke="#f8fafc" stroke-width="3.2"/>' +
          '<circle cx="326" cy="135" r="12" fill="#94a3b8" stroke="#1e293b" stroke-width="2"/><line x1="330" y1="131" x2="362" y2="131" stroke="#f8fafc" stroke-width="3.2"/><line x1="330" y1="139" x2="362" y2="139" stroke="#f8fafc" stroke-width="3.2"/>' +
          '<circle cx="294" cy="84" r="18" fill="#ef4444" stroke="#fff" stroke-width="3"/>' +
          '<path d="M287 77L301 91M301 77L287 91" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>' +
        '</svg>'
      );
    },
    caro: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs><linearGradient id="a_cr_wd" x1="0" y1="0" x2="480" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#f3dbb0"/><stop offset="1" stop-color="#d4a564"/></linearGradient></defs>' +
          '<rect width="480" height="270" fill="#6b4223"/>' +
          '<rect x="76" y="18" width="328" height="234" rx="16" fill="url(#a_cr_wd)" stroke="#4a2b13" stroke-width="4"/>' +
          '<g stroke="#85562b" stroke-opacity="0.45" stroke-width="2"><path d="M132 18V252M186 18V252M240 18V252M294 18V252M348 18V252M76 66H404M76 112H404M76 158H404M76 204H404"/></g>' +
          '<line x1="158" y1="186" x2="322" y2="42" stroke="#dc2626" stroke-opacity="0.22" stroke-width="14" stroke-linecap="round"/>' +
          '<g stroke="#dc2626" stroke-width="5.5" stroke-linecap="round">' +
            '<path d="M148 170L170 192M170 170L148 192"/><path d="M202 124L224 146M224 124L202 146"/>' +
            '<path d="M256 78L278 100M278 78L256 100"/><path d="M310 32L332 54M332 32L310 54"/>' +
          '</g>' +
          '<g stroke="#1d4ed8" stroke-width="5.2"><circle cx="159" cy="135" r="12"/><circle cx="213" cy="181" r="12"/><circle cx="267" cy="135" r="12"/><circle cx="321" cy="135" r="12"/></g>' +
        '</svg>'
      );
    },
    othello: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#593118"/>' +
          '<rect x="104" y="16" width="272" height="238" rx="18" fill="#0d6e4c" stroke="#3d1e0c" stroke-width="5"/>' +
          '<g stroke="#fef08a" stroke-opacity="0.28" stroke-width="2"><path d="M172 16V254M240 16V254M308 16V254M104 75H376M104 135H376M104 195H376"/></g>' +
          '<circle cx="206" cy="108" r="24" fill="#000" fill-opacity="0.22"/><circle cx="206" cy="105" r="23" fill="#fffdf7" stroke="#cbd5e1" stroke-width="2"/>' +
          '<circle cx="274" cy="168" r="24" fill="#000" fill-opacity="0.22"/><circle cx="274" cy="165" r="23" fill="#fffdf7" stroke="#cbd5e1" stroke-width="2"/>' +
          '<circle cx="274" cy="108" r="24" fill="#000" fill-opacity="0.25"/><circle cx="274" cy="105" r="23" fill="#1e293b" stroke="#475569" stroke-width="2"/>' +
          '<circle cx="206" cy="168" r="24" fill="#000" fill-opacity="0.25"/><circle cx="206" cy="165" r="23" fill="#1e293b" stroke="#475569" stroke-width="2"/>' +
          '<circle cx="138" cy="105" r="23" fill="#1e293b" stroke="#475569" stroke-width="2"/>' +
          '<circle cx="342" cy="165" r="10" fill="#fef08a" fill-opacity="0.35" stroke="#fde047" stroke-width="2.5"/>' +
        '</svg>'
      );
    },
    tron: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs><linearGradient id="a_tr_bg" x1="0" y1="0" x2="0" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#1e293b"/><stop offset="1" stop-color="#334155"/></linearGradient></defs>' +
          '<rect width="480" height="270" fill="url(#a_tr_bg)"/>' +
          '<g stroke="#64748b" stroke-opacity="0.2" stroke-width="1"><path d="M40 0V270M80 0V270M120 0V270M160 0V270M200 0V270M240 0V270M280 0V270M320 0V270M360 0V270M400 0V270M440 0V270M0 45H480M0 90H480M0 135H480M0 180H480M0 225H480"/></g>' +
          '<path d="M44 202H172V112H256V166" stroke="#f97316" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.22"/>' +
          '<path d="M44 202H172V112H256V166" stroke="#fb923c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<circle cx="256" cy="166" r="9" fill="#fff" stroke="#f97316" stroke-width="3.5"/>' +
          '<path d="M436 68H308V186H198V144" stroke="#0ea5e9" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.22"/>' +
          '<path d="M436 68H308V186H198V144" stroke="#38bdf8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<circle cx="198" cy="144" r="9" fill="#fff" stroke="#0ea5e9" stroke-width="3.5"/>' +
        '</svg>'
      );
    },
    volley: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs><linearGradient id="a_vl_sky" x1="0" y1="0" x2="0" y2="216" gradientUnits="userSpaceOnUse"><stop stop-color="#38bdf8"/><stop offset="0.58" stop-color="#fb923c"/><stop offset="1" stop-color="#fde68a"/></linearGradient></defs>' +
          '<rect width="480" height="270" fill="url(#a_vl_sky)"/>' +
          '<circle cx="240" cy="158" r="44" fill="#fef9c3" opacity="0.88"/>' +
          '<rect x="0" y="190" width="480" height="26" fill="#0284c7" opacity="0.72"/>' +
          '<rect x="0" y="212" width="480" height="58" fill="#eab676"/><rect x="0" y="210" width="480" height="5" fill="#fef3c7"/>' +
          '<rect x="236" y="136" width="8" height="78" rx="4" fill="#78350f"/><rect x="235" y="136" width="10" height="10" rx="2" fill="#fff"/>' +
          '<path d="M98 212 A42 42 0 0 1 182 212 Z" fill="#ea580c" stroke="#fff" stroke-width="3"/>' +
          '<circle cx="154" cy="192" r="6" fill="#fff"/><circle cx="156" cy="191" r="2.8" fill="#0f172a"/>' +
          '<path d="M298 212 A42 42 0 0 1 382 212 Z" fill="#0284c7" stroke="#fff" stroke-width="3"/>' +
          '<circle cx="326" cy="192" r="6" fill="#fff"/><circle cx="324" cy="191" r="2.8" fill="#0f172a"/>' +
          '<path d="M168 134 Q240 48 318 96" stroke="#fff" stroke-width="3" stroke-dasharray="7 6" stroke-opacity="0.75"/>' +
          '<circle cx="268" cy="78" r="21" fill="#fffbeb" stroke="#f59e0b" stroke-width="3"/>' +
          '<path d="M251 74 Q268 86 285 74" stroke="#f59e0b" stroke-width="2.5" fill="none"/>' +
        '</svg>'
      );
    },
    checkers: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#4a2811"/>' +
          '<rect x="92" y="18" width="296" height="234" rx="14" fill="#7c4b27" stroke="#2d1607" stroke-width="5"/>' +
          '<g fill="#f2dbb6">' +
            '<rect x="96" y="22" width="72" height="56"/><rect x="240" y="22" width="72" height="56"/>' +
            '<rect x="168" y="78" width="72" height="57"/><rect x="312" y="78" width="72" height="57"/>' +
            '<rect x="96" y="135" width="72" height="57"/><rect x="240" y="135" width="72" height="57"/>' +
            '<rect x="168" y="192" width="72" height="56"/><rect x="312" y="192" width="72" height="56"/>' +
          '</g>' +
          '<circle cx="204" cy="50" r="20" fill="#fffbeb" stroke="#d4c09e" stroke-width="3"/>' +
          '<circle cx="276" cy="106" r="20" fill="#fffbeb" stroke="#d4c09e" stroke-width="3"/>' +
          '<circle cx="204" cy="164" r="22" fill="#dc2626" stroke="#fecaca" stroke-width="3"/>' +
          '<path d="M193 171L197 156L204 163L211 156L215 171H193Z" fill="#fde047"/>' +
          '<circle cx="132" cy="220" r="20" fill="#dc2626" stroke="#fecaca" stroke-width="3"/>' +
          '<path d="M218 148L334 56" stroke="#fde047" stroke-width="3.5" stroke-dasharray="6 6" stroke-linecap="round"/>' +
        '</svg>'
      );
    },
    oanquan: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs><linearGradient id="a_oq_bg" x1="0" y1="0" x2="480" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#f6e7cb"/><stop offset="1" stop-color="#e3c699"/></linearGradient></defs>' +
          '<rect width="480" height="270" fill="url(#a_oq_bg)"/>' +
          '<rect x="36" y="52" width="408" height="166" rx="83" fill="#7c4a24" stroke="#4a2811" stroke-width="5"/>' +
          '<rect x="44" y="60" width="392" height="150" rx="75" fill="#5e3617"/>' +
          '<g stroke="#d49b54" stroke-width="2.5">' +
            '<line x1="120" y1="60" x2="120" y2="210"/><line x1="360" y1="60" x2="360" y2="210"/><line x1="120" y1="135" x2="360" y2="135"/>' +
            '<line x1="168" y1="60" x2="168" y2="210"/><line x1="216" y1="60" x2="216" y2="210"/><line x1="264" y1="60" x2="264" y2="210"/><line x1="312" y1="60" x2="312" y2="210"/>' +
          '</g>' +
          '<circle cx="82" cy="135" r="20" fill="#10b981" stroke="#d1fae5" stroke-width="3"/>' +
          '<circle cx="398" cy="135" r="20" fill="#10b981" stroke="#d1fae5" stroke-width="3"/>' +
          '<g fill="#f1f5f9"><circle cx="144" cy="96" r="6"/><circle cx="155" cy="102" r="6"/><circle cx="192" cy="96" r="6"/><circle cx="240" cy="96" r="6"/><circle cx="288" cy="174" r="6"/><circle cx="240" cy="174" r="6"/><circle cx="192" cy="174" r="6"/><circle cx="336" cy="174" r="6"/></g>' +
        '</svg>'
      );
    },
    dots: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#fffdf5"/>' +
          '<g stroke="#3b82f6" stroke-opacity="0.16" stroke-width="1"><path d="M0 42H480M0 84H480M0 126H480M0 168H480M0 210H480M0 252H480M70 0V270M112 0V270M154 0V270M196 0V270M238 0V270M280 0V270M322 0V270M364 0V270M406 0V270"/></g>' +
          '<line x1="56" y1="0" x2="56" y2="270" stroke="#f43f5e" stroke-opacity="0.32" stroke-width="2"/>' +
          '<rect x="112" y="42" width="84" height="84" rx="8" fill="#e11d48" fill-opacity="0.16"/>' +
          '<rect x="196" y="126" width="84" height="84" rx="8" fill="#2563eb" fill-opacity="0.16"/>' +
          '<path d="M112 42H196V126H112V42Z" stroke="#e11d48" stroke-width="5.5" stroke-linejoin="round"/>' +
          '<path d="M196 126H280V210H196V126Z" stroke="#2563eb" stroke-width="5.5" stroke-linejoin="round"/>' +
          '<line x1="280" y1="42" x2="364" y2="42" stroke="#64748b" stroke-width="4" stroke-dasharray="8 6"/>' +
          '<line x1="280" y1="42" x2="280" y2="126" stroke="#e11d48" stroke-width="5.5"/>' +
          '<g fill="#1e293b" stroke="#fff" stroke-width="2">' +
            '<circle cx="112" cy="42" r="7"/><circle cx="196" cy="42" r="7"/><circle cx="280" cy="42" r="7"/><circle cx="364" cy="42" r="7"/>' +
            '<circle cx="112" cy="126" r="7"/><circle cx="196" cy="126" r="7"/><circle cx="280" cy="126" r="7"/><circle cx="364" cy="126" r="7"/>' +
            '<circle cx="112" cy="210" r="7"/><circle cx="196" cy="210" r="7"/><circle cx="280" cy="210" r="7"/><circle cx="364" cy="210" r="7"/>' +
          '</g>' +
        '</svg>'
      );
    },
    memory: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#0d5e41"/>' +
          '<rect x="76" y="38" width="90" height="114" rx="14" fill="#1e1b4b" stroke="#eab308" stroke-width="3"/>' +
          '<circle cx="121" cy="95" r="18" stroke="#fde047" stroke-width="2" stroke-dasharray="5 4"/>' +
          '<rect x="195" y="30" width="90" height="114" rx="14" fill="#fffdf7" stroke="#f43f5e" stroke-width="3"/>' +
          '<polygon points="240,58 252,82 278,86 259,104 263,130 240,117 217,130 221,104 202,86 228,82" fill="#f43f5e"/>' +
          '<rect x="314" y="38" width="90" height="114" rx="14" fill="#1e1b4b" stroke="#eab308" stroke-width="3"/>' +
          '<rect x="136" y="130" width="90" height="114" rx="14" fill="#fffdf7" stroke="#0284c7" stroke-width="3"/>' +
          '<circle cx="181" cy="187" r="24" stroke="#0284c7" stroke-width="6"/>' +
          '<rect x="254" y="130" width="90" height="114" rx="14" fill="#fffdf7" stroke="#f43f5e" stroke-width="3"/>' +
          '<polygon points="299,158 311,182 337,186 318,204 322,230 299,217 276,230 280,204 261,186 287,182" fill="#f43f5e"/>' +
        '</svg>'
      );
    },
    connect4: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs><linearGradient id="a_c4_bg" x1="0" y1="0" x2="480" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#f1f5f9"/><stop offset="1" stop-color="#dbeafe"/></linearGradient></defs>' +
          '<rect width="480" height="270" fill="url(#a_c4_bg)"/>' +
          '<rect x="92" y="22" width="296" height="226" rx="22" fill="#2563eb" stroke="#1e40af" stroke-width="4"/>' +
          '<g fill="#e2e8f0">' +
            '<circle cx="144" cy="72" r="18"/><circle cx="192" cy="72" r="18"/><circle cx="240" cy="72" r="18"/><circle cx="288" cy="72" r="18"/><circle cx="336" cy="72" r="18"/>' +
            '<circle cx="144" cy="120" r="18"/><circle cx="192" cy="120" r="18"/><circle cx="240" cy="120" r="18"/><circle cx="288" cy="120" r="18"/><circle cx="336" cy="120" r="18"/>' +
            '<circle cx="144" cy="168" r="18"/><circle cx="192" cy="168" r="18"/><circle cx="240" cy="168" r="18"/><circle cx="288" cy="168" r="18"/><circle cx="336" cy="168" r="18"/>' +
            '<circle cx="144" cy="216" r="18"/><circle cx="192" cy="216" r="18"/><circle cx="240" cy="216" r="18"/><circle cx="288" cy="216" r="18"/><circle cx="336" cy="216" r="18"/>' +
          '</g>' +
          '<g fill="#ef4444" stroke="#b91c1c" stroke-width="2"><circle cx="144" cy="216" r="17"/><circle cx="192" cy="168" r="17"/><circle cx="240" cy="120" r="17"/><circle cx="288" cy="72" r="17"/></g>' +
          '<g fill="#facc15" stroke="#ca8a04" stroke-width="2"><circle cx="192" cy="216" r="17"/><circle cx="240" cy="216" r="17"/><circle cx="240" cy="168" r="17"/><circle cx="288" cy="168" r="17"/><circle cx="288" cy="120" r="17"/><circle cx="288" cy="216" r="17"/></g>' +
        '</svg>'
      );
    },
    coganh: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#4f1717"/>' +
          '<rect x="128" y="23" width="224" height="224" rx="14" fill="#701f1f" stroke="#eab308" stroke-width="4"/>' +
          '<g stroke="#facc15" stroke-opacity="0.58" stroke-width="2">' +
            '<path d="M184 23V247M240 23V247M296 23V247M128 79H352M128 135H352M128 191H352"/>' +
            '<path d="M128 23L352 247M352 23L128 247M240 23L128 135L240 247L352 135Z"/>' +
          '</g>' +
          '<circle cx="184" cy="135" r="15" fill="#0284c7" stroke="#e0f2fe" stroke-width="2.5"/>' +
          '<circle cx="296" cy="135" r="15" fill="#0284c7" stroke="#e0f2fe" stroke-width="2.5"/>' +
          '<circle cx="240" cy="135" r="17" fill="#f59e0b" stroke="#fef9c3" stroke-width="3"/>' +
          '<circle cx="240" cy="79" r="15" fill="#f59e0b" stroke="#fef3c7" stroke-width="2.5"/>' +
          '<circle cx="240" cy="191" r="15" fill="#f59e0b" stroke="#fef3c7" stroke-width="2.5"/>' +
        '</svg>'
      );
    },
    sumo: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#452b1a"/>' +
          '<circle cx="240" cy="135" r="110" fill="#e5c792" stroke="#92400e" stroke-width="10"/>' +
          '<circle cx="240" cy="135" r="110" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="12 10"/>' +
          '<rect x="210" y="108" width="5" height="54" fill="#fff" opacity="0.8"/><rect x="265" y="108" width="5" height="54" fill="#fff" opacity="0.8"/>' +
          '<circle cx="192" cy="135" r="34" fill="#dc2626" stroke="#fff" stroke-width="4"/>' +
          '<circle cx="205" cy="125" r="5" fill="#fff"/><circle cx="205" cy="145" r="5" fill="#fff"/>' +
          '<circle cx="288" cy="135" r="34" fill="#2563eb" stroke="#fff" stroke-width="4"/>' +
          '<circle cx="275" cy="125" r="5" fill="#fff"/><circle cx="275" cy="145" r="5" fill="#fff"/>' +
          '<path d="M236 96L244 135L236 174" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>' +
        '</svg>'
      );
    },
    pong: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#0c4a8a"/>' +
          '<rect x="22" y="18" width="436" height="234" rx="14" fill="#0f5ca8" stroke="#fff" stroke-width="5"/>' +
          '<line x1="22" y1="135" x2="458" y2="135" stroke="#fff" stroke-opacity="0.35" stroke-width="3"/>' +
          '<rect x="237" y="14" width="6" height="242" fill="#f8fafc"/>' +
          '<rect x="52" y="76" width="14" height="92" rx="7" fill="#ef4444" stroke="#fff" stroke-width="2.5"/>' +
          '<rect x="414" y="106" width="14" height="92" rx="7" fill="#14b8a6" stroke="#fff" stroke-width="2.5"/>' +
          '<path d="M135 154L295 104" stroke="#fb923c" stroke-width="8" stroke-opacity="0.32" stroke-linecap="round"/>' +
          '<circle cx="298" cy="103" r="14" fill="#fb923c" stroke="#fff" stroke-width="2.5"/>' +
        '</svg>'
      );
    },
    mines: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#e2e8f0"/>' +
          '<g fill="#cbd5e1" stroke="#94a3b8" stroke-width="2">' +
            '<rect x="116" y="34" width="56" height="56" rx="9"/><rect x="180" y="34" width="56" height="56" rx="9"/><rect x="244" y="34" width="56" height="56" rx="9"/><rect x="308" y="34" width="56" height="56" rx="9"/>' +
            '<rect x="116" y="98" width="56" height="56" rx="9"/><rect x="180" y="98" width="56" height="56" rx="9" fill="#f8fafc"/><rect x="244" y="98" width="56" height="56" rx="9" fill="#fee2e2" stroke="#ef4444"/><rect x="308" y="98" width="56" height="56" rx="9"/>' +
            '<rect x="116" y="162" width="56" height="56" rx="9" fill="#f8fafc"/><rect x="180" y="162" width="56" height="56" rx="9" fill="#dbeafe" stroke="#2563eb"/><rect x="244" y="162" width="56" height="56" rx="9" fill="#f8fafc"/><rect x="308" y="162" width="56" height="56" rx="9"/>' +
          '</g>' +
          '<text x="208" y="136" text-anchor="middle" fill="#2563eb" font-size="28" font-weight="800" font-family="monospace">2</text>' +
          '<text x="144" y="200" text-anchor="middle" fill="#16a34a" font-size="28" font-weight="800" font-family="monospace">1</text>' +
          '<text x="272" y="200" text-anchor="middle" fill="#dc2626" font-size="28" font-weight="800" font-family="monospace">3</text>' +
          '<circle cx="272" cy="126" r="14" fill="#ef4444"/><circle cx="208" cy="190" r="14" fill="#2563eb"/>' +
        '</svg>'
      );
    },
    reaction: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#fefce8"/>' +
          '<rect x="34" y="34" width="168" height="202" rx="22" fill="#fff7ed" stroke="#f97316" stroke-width="3"/>' +
          '<rect x="278" y="34" width="168" height="202" rx="22" fill="#eff6ff" stroke="#2563eb" stroke-width="3"/>' +
          '<circle cx="240" cy="135" r="46" fill="#10b981" stroke="#fff" stroke-width="5"/>' +
          '<path d="M245 106L222 140H240L234 166L258 130H240L245 106Z" fill="#fef08a"/>' +
          '<text x="118" y="144" text-anchor="middle" fill="#ea580c" font-size="24" font-weight="800" font-family="monospace">178ms</text>' +
          '<text x="362" y="144" text-anchor="middle" fill="#1d4ed8" font-size="24" font-weight="800" font-family="monospace">204ms</text>' +
        '</svg>'
      );
    },
    tug: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs><linearGradient id="a_tg_bg" x1="0" y1="0" x2="480" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#fff7ed"/><stop offset="0.5" stop-color="#f8fafc"/><stop offset="1" stop-color="#eff6ff"/></linearGradient></defs>' +
          '<rect width="480" height="270" fill="url(#a_tg_bg)"/>' +
          '<rect x="28" y="96" width="424" height="78" rx="39" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2.5"/>' +
          '<rect x="28" y="96" width="70" height="78" rx="39" fill="#f97316" fill-opacity="0.28"/>' +
          '<rect x="382" y="96" width="70" height="78" rx="39" fill="#2563eb" fill-opacity="0.28"/>' +
          '<line x1="240" y1="82" x2="240" y2="188" stroke="#64748b" stroke-width="2.5" stroke-dasharray="6 6"/>' +
          '<line x1="68" y1="135" x2="412" y2="135" stroke="#b45309" stroke-width="11" stroke-linecap="round"/>' +
          '<circle cx="212" cy="135" r="24" fill="#ef4444" stroke="#fff" stroke-width="4"/>' +
          '<path d="M126 135H90M90 135L104 121M90 135L104 149" stroke="#ea580c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M354 135H390M390 135L376 121M390 135L376 149" stroke="#2563eb" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>'
      );
    },
    uttt: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#eef2ff"/>' +
          '<rect x="122" y="18" width="236" height="234" rx="18" fill="#ffffff" stroke="#4f46e5" stroke-width="3.5"/>' +
          '<g stroke="#cbd5e1" stroke-width="2.5"><path d="M200 18V252M280 18V252M122 96H358M122 174H358"/></g>' +
          '<rect x="206" y="102" width="68" height="66" rx="10" fill="#fef3c7" stroke="#f59e0b" stroke-width="2.5"/>' +
          '<path d="M142 38L180 76M180 38L142 76" stroke="#e11d48" stroke-width="6" stroke-linecap="round"/>' +
          '<circle cx="319" cy="57" r="20" stroke="#2563eb" stroke-width="5.5"/>' +
          '<path d="M222 194L260 232M260 194L222 232" stroke="#e11d48" stroke-width="6" stroke-linecap="round"/>' +
          '<circle cx="161" cy="213" r="20" stroke="#2563eb" stroke-width="5.5"/>' +
          '<g stroke="#d97706" stroke-width="3.5" stroke-linecap="round"><path d="M226 120L240 134M240 120L226 134"/><circle cx="255" cy="149" r="7"/></g>' +
        '</svg>'
      );
    },
    hex: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#f0fdfa"/>' +
          '<path d="M108 58L320 58" stroke="#0284c7" stroke-width="7" stroke-linecap="round"/>' +
          '<path d="M160 212L372 212" stroke="#0284c7" stroke-width="7" stroke-linecap="round"/>' +
          '<path d="M98 70L148 202" stroke="#ea580c" stroke-width="7" stroke-linecap="round"/>' +
          '<path d="M332 70L382 202" stroke="#ea580c" stroke-width="7" stroke-linecap="round"/>' +
          '<g stroke="#94a3b8" stroke-width="2">' +
            '<polygon points="150,76 172,88 172,114 150,126 128,114 128,88" fill="#ffffff"/>' +
            '<polygon points="198,76 220,88 220,114 198,126 176,114 176,88" fill="#0284c7" stroke="#fff"/>' +
            '<polygon points="246,76 268,88 268,114 246,126 224,114 224,88" fill="#ffffff"/>' +
            '<polygon points="294,76 316,88 316,114 294,126 272,114 272,88" fill="#ffffff"/>' +
            '<polygon points="174,114 196,126 196,152 174,164 152,152 152,126" fill="#f97316" stroke="#fff"/>' +
            '<polygon points="222,114 244,126 244,152 222,164 200,152 200,126" fill="#f97316" stroke="#facc15" stroke-width="3"/>' +
            '<polygon points="270,114 292,126 292,152 270,164 248,152 248,126" fill="#f97316" stroke="#fff"/>' +
            '<polygon points="318,114 340,126 340,152 318,164 296,152 296,126" fill="#ffffff"/>' +
            '<polygon points="198,152 220,164 220,190 198,202 176,190 176,164" fill="#ffffff"/>' +
            '<polygon points="246,152 268,164 268,190 246,202 224,190 224,164" fill="#0284c7" stroke="#fff"/>' +
            '<polygon points="294,152 316,164 316,190 294,202 272,190 272,164" fill="#ffffff"/>' +
          '</g>' +
        '</svg>'
      );
    },
    whack: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#fef3c7"/>' +
          '<g fill="#fffbeb" stroke="#d97706" stroke-opacity="0.35" stroke-width="2">' +
            '<rect x="96" y="34" width="66" height="62" rx="14"/><rect x="174" y="34" width="66" height="62" rx="14" fill="#fde047" stroke="#ca8a04" stroke-width="3"/>' +
            '<rect x="252" y="34" width="66" height="62" rx="14"/><rect x="330" y="34" width="66" height="62" rx="14"/>' +
            '<rect x="96" y="106" width="66" height="62" rx="14"/><rect x="174" y="106" width="66" height="62" rx="14"/>' +
            '<rect x="252" y="106" width="66" height="62" rx="14" fill="#bae6fd" stroke="#0284c7" stroke-width="3"/><rect x="330" y="106" width="66" height="62" rx="14"/>' +
            '<rect x="96" y="178" width="66" height="62" rx="14" fill="#fecdd3" stroke="#e11d48" stroke-width="2.5"/><rect x="174" y="178" width="66" height="62" rx="14"/>' +
            '<rect x="252" y="178" width="66" height="62" rx="14"/><rect x="330" y="178" width="66" height="62" rx="14" fill="#fde047" stroke="#ca8a04" stroke-width="3"/>' +
          '</g>' +
          '<path d="M210 47L195 67H207L202 83L219 63H207L210 47Z" fill="#b45309"/>' +
          '<polygon points="285,119 301,137 285,155 269,137" fill="#0284c7"/>' +
          '<circle cx="129" cy="209" r="13" fill="#e11d48"/>' +
          '<path d="M366 191L351 211H363L358 227L375 207H363L366 191Z" fill="#b45309"/>' +
        '</svg>'
      );
    },
    snake: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#dcfce7"/>' +
          '<g fill="#bbf7d0">' +
            '<rect x="0" y="0" width="60" height="45"/><rect x="120" y="0" width="60" height="45"/><rect x="240" y="0" width="60" height="45"/><rect x="360" y="0" width="60" height="45"/>' +
            '<rect x="60" y="45" width="60" height="45"/><rect x="180" y="45" width="60" height="45"/><rect x="300" y="45" width="60" height="45"/><rect x="420" y="45" width="60" height="45"/>' +
            '<rect x="0" y="90" width="60" height="45"/><rect x="120" y="90" width="60" height="45"/><rect x="240" y="90" width="60" height="45"/><rect x="360" y="90" width="60" height="45"/>' +
            '<rect x="60" y="135" width="60" height="45"/><rect x="180" y="135" width="60" height="45"/><rect x="300" y="135" width="60" height="45"/><rect x="420" y="135" width="60" height="45"/>' +
            '<rect x="0" y="180" width="60" height="45"/><rect x="120" y="180" width="60" height="45"/><rect x="240" y="180" width="60" height="45"/><rect x="360" y="180" width="60" height="45"/>' +
            '<rect x="60" y="225" width="60" height="45"/><rect x="180" y="225" width="60" height="45"/><rect x="300" y="225" width="60" height="45"/><rect x="420" y="225" width="60" height="45"/>' +
          '</g>' +
          '<path d="M72 200H152V120H216" stroke="#ea580c" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<circle cx="216" cy="120" r="14" fill="#fb923c"/><circle cx="220" cy="115" r="3" fill="#fff"/><circle cx="220" cy="125" r="3" fill="#fff"/><circle cx="221" cy="115" r="1.4" fill="#0f172a"/><circle cx="221" cy="125" r="1.4" fill="#0f172a"/>' +
          '<path d="M408 72H328V160H268" stroke="#2563eb" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<circle cx="268" cy="160" r="14" fill="#3b82f6"/><circle cx="264" cy="155" r="3" fill="#fff"/><circle cx="264" cy="165" r="3" fill="#fff"/><circle cx="263" cy="155" r="1.4" fill="#0f172a"/><circle cx="263" cy="165" r="1.4" fill="#0f172a"/>' +
          '<polygon points="240,66 256,82 240,98 224,82" fill="#0284c7" stroke="#fff" stroke-width="2.5"/>' +
          '<circle cx="152" cy="68" r="12" fill="#ef4444" stroke="#fff" stroke-width="2"/><circle cx="348" cy="206" r="12" fill="#ef4444" stroke="#fff" stroke-width="2"/>' +
        '</svg>'
      );
    },
    penalty: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs><linearGradient id="a_pn_sky" x1="0" y1="0" x2="0" y2="180" gradientUnits="userSpaceOnUse"><stop stop-color="#38bdf8"/><stop offset="1" stop-color="#bae6fd"/></linearGradient></defs>' +
          '<rect width="480" height="270" fill="url(#a_pn_sky)"/>' +
          '<rect x="0" y="176" width="480" height="94" fill="#16a34a"/>' +
          '<rect x="0" y="206" width="480" height="30" fill="#15803d" opacity="0.45"/>' +
          '<path d="M108 178V46H372V178" stroke="#ffffff" stroke-width="7" stroke-linejoin="round"/>' +
          '<g stroke="#ffffff" stroke-opacity="0.32" stroke-width="1.5"><path d="M148 46V178M188 46V178M228 46V178M268 46V178M308 46V178M348 46V178M108 80H372M108 114H372M108 148H372"/></g>' +
          '<g transform="translate(278,130) rotate(26)"><rect x="-14" y="-22" width="28" height="44" rx="8" fill="#ea580c" stroke="#fff" stroke-width="2"/><circle cx="0" cy="-30" r="10" fill="#fde68a"/><circle cx="-22" cy="-12" r="7" fill="#fff"/><circle cx="22" cy="-12" r="7" fill="#fff"/></g>' +
          '<path d="M240 232Q188 158 148 82" stroke="#fef08a" stroke-width="4" stroke-dasharray="7 6" stroke-linecap="round"/>' +
          '<circle cx="148" cy="82" r="15" fill="#fff" stroke="#0f172a" stroke-width="2.5"/><circle cx="148" cy="82" r="5" fill="#0f172a"/>' +
        '</svg>'
      );
    },
    flappy: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs><linearGradient id="a_fl_sky" x1="0" y1="0" x2="0" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#38bdf8"/><stop offset="1" stop-color="#e0f2fe"/></linearGradient></defs>' +
          '<rect width="480" height="270" fill="url(#a_fl_sky)"/>' +
          '<g fill="#ffffff" opacity="0.88"><circle cx="76" cy="56" r="22"/><circle cx="102" cy="54" r="28"/><circle cx="132" cy="60" r="20"/><circle cx="316" cy="48" r="18"/><circle cx="338" cy="46" r="24"/><circle cx="362" cy="52" r="18"/></g>' +
          '<g fill="#22c55e" stroke="#15803d" stroke-width="3">' +
            '<rect x="214" y="-4" width="48" height="88"/><rect x="208" y="72" width="60" height="14" rx="4"/>' +
            '<rect x="214" y="178" width="48" height="96"/><rect x="208" y="176" width="60" height="14" rx="4"/>' +
            '<rect x="356" y="-4" width="48" height="122"/><rect x="350" y="106" width="60" height="14" rx="4"/>' +
            '<rect x="356" y="214" width="48" height="60"/><rect x="350" y="212" width="60" height="14" rx="4"/>' +
          '</g>' +
          '<circle cx="134" cy="116" r="20" fill="#f97316" stroke="#fff" stroke-width="3"/><circle cx="141" cy="111" r="5" fill="#fff"/><circle cx="143" cy="111" r="2.3" fill="#0f172a"/><polygon points="152,114 166,118 152,122" fill="#facc15"/>' +
          '<circle cx="174" cy="154" r="20" fill="#2563eb" stroke="#fff" stroke-width="3"/><circle cx="181" cy="149" r="5" fill="#fff"/><circle cx="183" cy="149" r="2.3" fill="#0f172a"/><polygon points="192,152 206,156 192,160" fill="#facc15"/>' +
        '</svg>'
      );
    },
    nim: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs><linearGradient id="a_nm_bg" x1="0" y1="0" x2="480" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#f7ebd4"/><stop offset="1" stop-color="#e5caa0"/></linearGradient></defs>' +
          '<rect width="480" height="270" fill="url(#a_nm_bg)"/>' +
          '<g fill="#d97706" stroke="#fffbeb" stroke-width="3">' +
            '<circle cx="240" cy="52" r="16"/>' +
            '<circle cx="196" cy="106" r="16"/><circle cx="240" cy="106" r="16"/><circle cx="284" cy="106" r="16"/>' +
            '<circle cx="152" cy="160" r="16"/><circle cx="196" cy="160" r="16"/><circle cx="240" cy="160" r="16"/><circle cx="284" cy="160" r="16" fill="#0284c7" stroke="#fff"/><circle cx="328" cy="160" r="16" fill="#0284c7" stroke="#fff"/>' +
            '<circle cx="108" cy="214" r="16"/><circle cx="152" cy="214" r="16"/><circle cx="196" cy="214" r="16"/><circle cx="240" cy="214" r="16"/><circle cx="284" cy="214" r="16"/><circle cx="328" cy="214" r="16"/><circle cx="372" cy="214" r="16"/>' +
          '</g>' +
        '</svg>'
      );
    },
    mancala: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#f3e5cd"/>' +
          '<rect x="28" y="54" width="424" height="162" rx="34" fill="#8b5a2b" stroke="#5c3718" stroke-width="5"/>' +
          '<rect x="44" y="72" width="48" height="126" rx="24" fill="#5c3718" stroke="#d49b54" stroke-width="2.5"/>' +
          '<rect x="388" y="72" width="48" height="126" rx="24" fill="#5c3718" stroke="#d49b54" stroke-width="2.5"/>' +
          '<g fill="#5c3718" stroke="#a67241" stroke-width="2">' +
            '<circle cx="128" cy="104" r="20"/><circle cx="174" cy="104" r="20"/><circle cx="220" cy="104" r="20"/><circle cx="266" cy="104" r="20"/><circle cx="312" cy="104" r="20"/><circle cx="358" cy="104" r="20"/>' +
            '<circle cx="128" cy="166" r="20"/><circle cx="174" cy="166" r="20"/><circle cx="220" cy="166" r="20"/><circle cx="266" cy="166" r="20"/><circle cx="312" cy="166" r="20"/><circle cx="358" cy="166" r="20"/>' +
          '</g>' +
          '<g fill="#38bdf8"><circle cx="124" cy="100" r="5"/><circle cx="133" cy="107" r="5"/><circle cx="218" cy="102" r="5"/><circle cx="310" cy="105" r="5"/><circle cx="68" cy="135" r="6"/></g>' +
          '<g fill="#fb923c"><circle cx="174" cy="164" r="5"/><circle cx="264" cy="162" r="5"/><circle cx="272" cy="170" r="5"/><circle cx="356" cy="166" r="5"/><circle cx="412" cy="135" r="6"/></g>' +
        '</svg>'
      );
    },
    mathduel: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#eef2ff"/>' +
          '<rect x="74" y="32" width="332" height="106" rx="22" fill="#ffffff" stroke="#6366f1" stroke-width="3.5"/>' +
          '<text x="240" y="99" text-anchor="middle" fill="#1e1b4b" font-size="44" font-weight="800" font-family="monospace">12 × 7 = ?</text>' +
          '<rect x="74" y="158" width="156" height="70" rx="18" fill="#fff7ed" stroke="#f97316" stroke-width="3"/>' +
          '<text x="152" y="203" text-anchor="middle" fill="#ea580c" font-size="30" font-weight="800" font-family="monospace">84</text>' +
          '<rect x="250" y="158" width="156" height="70" rx="18" fill="#eff6ff" stroke="#2563eb" stroke-width="3"/>' +
          '<text x="328" y="203" text-anchor="middle" fill="#1d4ed8" font-size="30" font-weight="800" font-family="monospace">78</text>' +
        '</svg>'
      );
    },
    colorrush: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#fdf2f8"/>' +
          '<rect x="64" y="34" width="352" height="116" rx="24" fill="#ffffff" stroke="#ec4899" stroke-width="3"/>' +
          '<text x="240" y="114" text-anchor="middle" fill="#0284c7" font-size="56" font-weight="900" font-family="sans-serif">ĐỎ</text>' +
          '<circle cx="126" cy="204" r="24" fill="#ef4444" stroke="#fff" stroke-width="3.5"/>' +
          '<circle cx="202" cy="204" r="24" fill="#0284c7" stroke="#facc15" stroke-width="4.5"/>' +
          '<circle cx="278" cy="204" r="24" fill="#10b981" stroke="#fff" stroke-width="3.5"/>' +
          '<circle cx="354" cy="204" r="24" fill="#facc15" stroke="#fff" stroke-width="3.5"/>' +
        '</svg>'
      );
    },
    rps: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#f5f3ff"/>' +
          '<circle cx="240" cy="135" r="84" stroke="#a855f7" stroke-width="2.5" stroke-dasharray="8 6" stroke-opacity="0.5"/>' +
          '<circle cx="240" cy="54" r="29" fill="#ffffff" stroke="#f97316" stroke-width="3.5"/><text x="240" y="64" text-anchor="middle" font-size="26">✊</text>' +
          '<circle cx="318" cy="112" r="29" fill="#ffffff" stroke="#0ea5e9" stroke-width="3.5"/><text x="318" y="122" text-anchor="middle" font-size="26">✋</text>' +
          '<circle cx="288" cy="200" r="29" fill="#ffffff" stroke="#ef4444" stroke-width="3.5"/><text x="288" y="210" text-anchor="middle" font-size="26">✌️</text>' +
          '<circle cx="192" cy="200" r="29" fill="#ffffff" stroke="#10b981" stroke-width="3.5"/><text x="192" y="210" text-anchor="middle" font-size="26">🦎</text>' +
          '<circle cx="162" cy="112" r="29" fill="#ffffff" stroke="#eab308" stroke-width="3.5"/><text x="162" y="122" text-anchor="middle" font-size="26">⚡</text>' +
        '</svg>'
      );
    },
    ludo: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#e7dcc6"/>' +
          '<rect x="128" y="20" width="224" height="230" rx="20" fill="#fffdf7" stroke="#8b5a2b" stroke-width="4"/>' +
          '<rect x="138" y="30" width="76" height="76" rx="12" fill="#ffedd5" stroke="#f97316" stroke-width="2.5"/>' +
          '<rect x="266" y="30" width="76" height="76" rx="12" fill="#e0f2fe" stroke="#0ea5e9" stroke-width="2.5"/>' +
          '<rect x="138" y="164" width="76" height="76" rx="12" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/>' +
          '<rect x="266" y="164" width="76" height="76" rx="12" fill="#f3e8ff" stroke="#a855f7" stroke-width="2.5"/>' +
          '<polygon points="214,106 266,106 240,135" fill="#0ea5e9" fill-opacity="0.7"/>' +
          '<polygon points="214,164 266,164 240,135" fill="#a855f7" fill-opacity="0.7"/>' +
          '<polygon points="214,106 214,164 240,135" fill="#f97316" fill-opacity="0.7"/>' +
          '<polygon points="266,106 266,164 240,135" fill="#16a34a" fill-opacity="0.7"/>' +
          '<circle cx="164" cy="56" r="10" fill="#f97316"/><circle cx="190" cy="82" r="10" fill="#f97316"/>' +
          '<circle cx="292" cy="56" r="10" fill="#0ea5e9"/><circle cx="318" cy="82" r="10" fill="#0ea5e9"/>' +
          '<circle cx="164" cy="190" r="10" fill="#16a34a"/><circle cx="318" cy="216" r="10" fill="#a855f7"/>' +
          '<rect x="220" y="115" width="40" height="40" rx="9" fill="#ffffff" stroke="#d97706" stroke-width="2.5"/>' +
          '<circle cx="232" cy="127" r="3" fill="#0f172a"/><circle cx="248" cy="127" r="3" fill="#0f172a"/><circle cx="240" cy="135" r="3" fill="#0f172a"/><circle cx="232" cy="143" r="3" fill="#0f172a"/><circle cx="248" cy="143" r="3" fill="#0f172a"/>' +
        '</svg>'
      );
    },
    uno: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#0d6043"/>' +
          '<g transform="translate(154,142) rotate(-18)"><rect x="-42" y="-64" width="84" height="128" rx="14" fill="#dc2626" stroke="#ffffff" stroke-width="4"/><ellipse cx="0" cy="0" rx="28" ry="44" transform="rotate(24)" fill="#991b1b" stroke="#fff" stroke-opacity="0.5" stroke-width="2"/><text x="0" y="14" text-anchor="middle" fill="#fff" font-size="38" font-weight="900" font-family="sans-serif">+2</text></g>' +
          '<g transform="translate(240,132)"><rect x="-44" y="-68" width="88" height="136" rx="14" fill="#1e293b" stroke="#ffffff" stroke-width="4"/><path d="M-24 0A24 24 0 0 1 0-24L0 0Z" fill="#ef4444"/><path d="M0-24A24 24 0 0 1 24 0L0 0Z" fill="#0ea5e9"/><path d="M24 0A24 24 0 0 1 0 24L0 0Z" fill="#10b981"/><path d="M0 24A24 24 0 0 1 -24 0L0 0Z" fill="#facc15"/><text x="0" y="54" text-anchor="middle" fill="#fde047" font-size="22" font-weight="900" font-family="sans-serif">+4</text></g>' +
          '<g transform="translate(326,142) rotate(18)"><rect x="-42" y="-64" width="84" height="128" rx="14" fill="#0284c7" stroke="#ffffff" stroke-width="4"/><ellipse cx="0" cy="0" rx="28" ry="44" transform="rotate(24)" fill="#0369a1" stroke="#fff" stroke-opacity="0.5" stroke-width="2"/><text x="0" y="14" text-anchor="middle" fill="#fff" font-size="38" font-weight="900" font-family="sans-serif">7</text></g>' +
        '</svg>'
      );
    },
    chain: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#fdf4ff"/>' +
          '<g stroke="#e9d5ff" stroke-width="2"><rect x="110" y="34" width="260" height="202" rx="18" fill="#ffffff" stroke="#c084fc" stroke-width="3"/><path d="M175 34V236M240 34V236M305 34V236M110 101H370M110 168H370"/></g>' +
          '<circle cx="207" cy="135" r="24" fill="#fce7f3" stroke="#ec4899" stroke-width="2" stroke-dasharray="5 4"/>' +
          '<circle cx="199" cy="130" r="10" fill="#e11d48" stroke="#fff" stroke-width="1.5"/><circle cx="215" cy="132" r="10" fill="#ec4899" stroke="#fff" stroke-width="1.5"/><circle cx="207" cy="144" r="10" fill="#f43f5e" stroke="#fff" stroke-width="1.5"/>' +
          '<circle cx="272" cy="135" r="11" fill="#0284c7" stroke="#fff" stroke-width="1.5"/><circle cx="285" cy="135" r="11" fill="#38bdf8" stroke="#fff" stroke-width="1.5"/>' +
          '<circle cx="142" cy="68" r="11" fill="#10b981" stroke="#fff" stroke-width="1.5"/><circle cx="337" cy="202" r="11" fill="#9333ea" stroke="#fff" stroke-width="1.5"/>' +
          '<circle cx="272" cy="68" r="10" fill="#f97316" stroke="#fff" stroke-width="1.5"/><circle cx="284" cy="72" r="10" fill="#fb923c" stroke="#fff" stroke-width="1.5"/>' +
        '</svg>'
      );
    },
    greedy: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#0b5c3e"/>' +
          '<g transform="translate(182,134) rotate(-14)"><rect x="-46" y="-46" width="92" height="92" rx="18" fill="#fffdf7" stroke="#d4c09e" stroke-width="3.5"/><circle cx="-22" cy="-22" r="8" fill="#dc2626"/><circle cx="22" cy="-22" r="8" fill="#dc2626"/><circle cx="0" cy="0" r="8" fill="#dc2626"/><circle cx="-22" cy="22" r="8" fill="#dc2626"/><circle cx="22" cy="22" r="8" fill="#dc2626"/></g>' +
          '<g transform="translate(298,128) rotate(16)"><rect x="-46" y="-46" width="92" height="92" rx="18" fill="#fffdf7" stroke="#d4c09e" stroke-width="3.5"/><circle cx="-22" cy="-22" r="8" fill="#1e293b"/><circle cx="22" cy="-22" r="8" fill="#1e293b"/><circle cx="-22" cy="0" r="8" fill="#1e293b"/><circle cx="22" cy="0" r="8" fill="#1e293b"/><circle cx="-22" cy="22" r="8" fill="#1e293b"/><circle cx="22" cy="22" r="8" fill="#1e293b"/></g>' +
          '<text x="240" y="238" text-anchor="middle" fill="#fef08a" font-size="20" font-weight="800" font-family="monospace">x2 BONUS · 100 PTS</text>' +
        '</svg>'
      );
    },
    hotbomb: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#fff1f2"/>' +
          '<circle cx="240" cy="148" r="78" fill="#fecdd3"/>' +
          '<circle cx="240" cy="152" r="56" fill="#1e293b" stroke="#f97316" stroke-width="5"/>' +
          '<path d="M266 106Q294 74 326 84" stroke="#b45309" stroke-width="6" stroke-linecap="round"/>' +
          '<circle cx="330" cy="84" r="14" fill="#facc15" stroke="#ea580c" stroke-width="3"/>' +
          '<text x="240" y="166" text-anchor="middle" fill="#fde047" font-size="36" font-weight="900" font-family="monospace">03.4</text>' +
        '</svg>'
      );
    },
    quoridor: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#e9d8bd"/>' +
          '<rect x="132" y="22" width="216" height="226" rx="16" fill="#5c3718" stroke="#3b210d" stroke-width="4"/>' +
          '<g fill="#8c5a32">' +
            '<rect x="144" y="34" width="38" height="38" rx="6"/><rect x="194" y="34" width="38" height="38" rx="6"/><rect x="244" y="34" width="38" height="38" rx="6"/><rect x="294" y="34" width="38" height="38" rx="6"/>' +
            '<rect x="144" y="84" width="38" height="38" rx="6"/><rect x="194" y="84" width="38" height="38" rx="6"/><rect x="244" y="84" width="38" height="38" rx="6"/><rect x="294" y="84" width="38" height="38" rx="6"/>' +
            '<rect x="144" y="134" width="38" height="38" rx="6"/><rect x="194" y="134" width="38" height="38" rx="6"/><rect x="244" y="134" width="38" height="38" rx="6"/><rect x="294" y="134" width="38" height="38" rx="6"/>' +
            '<rect x="144" y="184" width="38" height="38" rx="6"/><rect x="194" y="184" width="38" height="38" rx="6"/><rect x="244" y="184" width="38" height="38" rx="6"/><rect x="294" y="184" width="38" height="38" rx="6"/>' +
          '</g>' +
          '<rect x="192" y="124" width="90" height="9" rx="4.5" fill="#f5d08a" stroke="#92400e" stroke-width="1.5"/>' +
          '<rect x="234" y="34" width="9" height="88" rx="4.5" fill="#f5d08a" stroke="#92400e" stroke-width="1.5"/>' +
          '<circle cx="213" cy="153" r="14" fill="#ea580c" stroke="#fff" stroke-width="3"/>' +
          '<circle cx="263" cy="103" r="14" fill="#0284c7" stroke="#fff" stroke-width="3"/>' +
        '</svg>'
      );
    },
    jungle: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#1e5631"/>' +
          '<rect x="92" y="22" width="296" height="226" rx="18" fill="#2e7d47" stroke="#5c3a1e" stroke-width="5"/>' +
          '<rect x="142" y="92" width="76" height="86" rx="10" fill="#0ea5e9" stroke="#bae6fd" stroke-width="2.5"/>' +
          '<rect x="262" y="92" width="76" height="86" rx="10" fill="#0ea5e9" stroke="#bae6fd" stroke-width="2.5"/>' +
          '<circle cx="180" cy="60" r="24" fill="#ea580c" stroke="#fff" stroke-width="3"/><text x="180" y="69" text-anchor="middle" font-size="24">🐯</text>' +
          '<circle cx="300" cy="210" r="24" fill="#2563eb" stroke="#fff" stroke-width="3"/><text x="300" y="219" text-anchor="middle" font-size="24">🐘</text>' +
          '<circle cx="180" cy="135" r="18" fill="#ea580c" stroke="#fde047" stroke-width="2.5"/><text x="180" y="142" text-anchor="middle" font-size="18">🐭</text>' +
        '</svg>'
      );
    },
    artillery: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs><linearGradient id="a_ar_sky" x1="0" y1="0" x2="0" y2="210" gradientUnits="userSpaceOnUse"><stop stop-color="#312e81"/><stop offset="0.48" stop-color="#be185d"/><stop offset="0.82" stop-color="#f97316"/><stop offset="1" stop-color="#fde047"/></linearGradient></defs>' +
          '<rect width="480" height="270" fill="url(#a_ar_sky)"/>' +
          '<circle cx="240" cy="132" r="46" fill="#fef9c3" opacity="0.88"/>' +
          '<path d="M0 198Q95 160 165 186Q240 124 318 186Q400 158 480 192V270H0Z" fill="#5c3a21" stroke="#84cc16" stroke-width="4.5"/>' +
          '<path d="M98 164Q240 24 386 164" stroke="#fff" stroke-width="3.5" stroke-dasharray="8 6"/>' +
          '<circle cx="248" cy="74" r="9" fill="#fef08a" stroke="#fff" stroke-width="2"/>' +
          '<rect x="74" y="164" width="38" height="18" rx="6" fill="#ea580c" stroke="#fff" stroke-width="2"/><line x1="94" y1="168" x2="118" y2="148" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
          '<rect x="368" y="164" width="38" height="18" rx="6" fill="#0284c7" stroke="#fff" stroke-width="2"/><line x1="386" y1="168" x2="362" y2="148" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
        '</svg>'
      );
    },
    mastermind: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#f8f5ec"/>' +
          '<rect x="86" y="30" width="308" height="210" rx="22" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>' +
          '<g><circle cx="144" cy="84" r="18" fill="#ef4444"/><circle cx="200" cy="84" r="18" fill="#0ea5e9"/><circle cx="256" cy="84" r="18" fill="#facc15"/><circle cx="312" cy="84" r="18" fill="#10b981"/></g>' +
          '<g><circle cx="356" cy="76" r="6" fill="#10b981"/><circle cx="372" cy="76" r="6" fill="#10b981"/><circle cx="356" cy="92" r="6" fill="#f59e0b"/><circle cx="372" cy="92" r="6" fill="#cbd5e1"/></g>' +
          '<g><circle cx="144" cy="146" r="18" fill="#9333ea"/><circle cx="200" cy="146" r="18" fill="#0ea5e9"/><circle cx="256" cy="146" r="18" fill="#f97316"/><circle cx="312" cy="146" r="18" fill="#10b981"/></g>' +
          '<rect x="122" y="190" width="236" height="30" rx="10" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="2"/>' +
          '<text x="240" y="211" text-anchor="middle" fill="#6366f1" font-size="16" font-weight="800" font-family="monospace">?   ?   ?   ?</text>' +
        '</svg>'
      );
    },
    race2048: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#faf8ef"/>' +
          '<rect x="132" y="22" width="216" height="226" rx="18" fill="#bbada0"/>' +
          '<rect x="146" y="36" width="88" height="88" rx="12" fill="#f2b179"/><text x="190" y="92" text-anchor="middle" fill="#ffffff" font-size="30" font-weight="800" font-family="monospace">512</text>' +
          '<rect x="246" y="36" width="88" height="88" rx="12" fill="#f65e3b"/><text x="290" y="92" text-anchor="middle" fill="#ffffff" font-size="26" font-weight="800" font-family="monospace">1024</text>' +
          '<rect x="146" y="136" width="88" height="88" rx="12" fill="#eee4da"/><text x="190" y="192" text-anchor="middle" fill="#776e65" font-size="30" font-weight="800" font-family="monospace">256</text>' +
          '<rect x="246" y="136" width="88" height="88" rx="12" fill="#edc22e"/><text x="290" y="192" text-anchor="middle" fill="#ffffff" font-size="26" font-weight="900" font-family="monospace">2048</text>' +
        '</svg>'
      );
    },
    chess: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#4a2811"/>' +
          '<rect x="104" y="18" width="272" height="234" rx="14" fill="#8b5a2b" stroke="#2d1607" stroke-width="5"/>' +
          '<g fill="#f3dfc1">' +
            '<rect x="108" y="22" width="66" height="57"/><rect x="240" y="22" width="66" height="57"/>' +
            '<rect x="174" y="79" width="66" height="57"/><rect x="306" y="79" width="66" height="57"/>' +
            '<rect x="108" y="136" width="66" height="57"/><rect x="240" y="136" width="66" height="57"/>' +
            '<rect x="174" y="193" width="66" height="55"/><rect x="306" y="193" width="66" height="55"/>' +
          '</g>' +
          '<text x="207" y="122" text-anchor="middle" fill="#1e293b" font-size="44">♛</text>' +
          '<text x="273" y="179" text-anchor="middle" fill="#ffffff" stroke="#1e293b" stroke-width="1.2" font-size="46">♔</text>' +
          '<text x="141" y="179" text-anchor="middle" fill="#ffffff" stroke="#1e293b" stroke-width="1.2" font-size="42">♘</text>' +
          '<text x="339" y="122" text-anchor="middle" fill="#1e293b" font-size="42">♜</text>' +
        '</svg>'
      );
    },
    tetris: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#f1f5f9"/>' +
          '<rect x="64" y="20" width="150" height="230" rx="14" fill="#1e293b" stroke="#cbd5e1" stroke-width="3"/>' +
          '<rect x="266" y="20" width="150" height="230" rx="14" fill="#1e293b" stroke="#cbd5e1" stroke-width="3"/>' +
          '<g>' +
            '<rect x="76" y="212" width="26" height="26" rx="4" fill="#0ea5e9"/><rect x="104" y="212" width="26" height="26" rx="4" fill="#0ea5e9"/><rect x="132" y="212" width="26" height="26" rx="4" fill="#0ea5e9"/><rect x="160" y="212" width="26" height="26" rx="4" fill="#0ea5e9"/>' +
            '<rect x="104" y="184" width="26" height="26" rx="4" fill="#f97316"/><rect x="132" y="184" width="26" height="26" rx="4" fill="#f97316"/><rect x="132" y="156" width="26" height="26" rx="4" fill="#f97316"/>' +
            '<rect x="104" y="72" width="26" height="26" rx="4" fill="#a855f7"/><rect x="132" y="72" width="26" height="26" rx="4" fill="#a855f7"/><rect x="160" y="72" width="26" height="26" rx="4" fill="#a855f7"/><rect x="132" y="44" width="26" height="26" rx="4" fill="#a855f7"/>' +
            '<rect x="278" y="212" width="26" height="26" rx="4" fill="#eab308"/><rect x="306" y="212" width="26" height="26" rx="4" fill="#eab308"/><rect x="278" y="184" width="26" height="26" rx="4" fill="#eab308"/><rect x="306" y="184" width="26" height="26" rx="4" fill="#eab308"/>' +
            '<rect x="334" y="212" width="26" height="26" rx="4" fill="#16a34a"/><rect x="362" y="212" width="26" height="26" rx="4" fill="#16a34a"/><rect x="306" y="100" width="26" height="26" rx="4" fill="#ef4444"/><rect x="334" y="100" width="26" height="26" rx="4" fill="#ef4444"/><rect x="334" y="128" width="26" height="26" rx="4" fill="#ef4444"/><rect x="362" y="128" width="26" height="26" rx="4" fill="#ef4444"/>' +
          '</g>' +
          '<text x="240" y="144" text-anchor="middle" fill="#475569" font-size="22" font-weight="900" font-family="sans-serif">VS</text>' +
        '</svg>'
      );
    },
    carrom: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#5c3418"/>' +
          '<rect x="116" y="18" width="248" height="234" rx="18" fill="#f6e6c6" stroke="#8b5a2b" stroke-width="5"/>' +
          '<circle cx="132" cy="34" r="14" fill="#1c120a"/><circle cx="348" cy="34" r="14" fill="#1c120a"/><circle cx="132" cy="236" r="14" fill="#1c120a"/><circle cx="348" cy="236" r="14" fill="#1c120a"/>' +
          '<circle cx="240" cy="135" r="44" stroke="#b45309" stroke-opacity="0.38" stroke-width="2"/>' +
          '<circle cx="240" cy="135" r="13" fill="#dc2626" stroke="#fef3c7" stroke-width="2.5"/>' +
          '<circle cx="216" cy="122" r="12" fill="#ea580c" stroke="#fff" stroke-width="2"/><circle cx="264" cy="122" r="12" fill="#0284c7" stroke="#fff" stroke-width="2"/>' +
          '<circle cx="216" cy="148" r="12" fill="#0284c7" stroke="#fff" stroke-width="2"/><circle cx="264" cy="148" r="12" fill="#ea580c" stroke="#fff" stroke-width="2"/>' +
          '<path d="M240 202L240 156" stroke="#dc2626" stroke-width="3" stroke-dasharray="6 5"/>' +
          '<circle cx="240" cy="206" r="16" fill="#ffffff" stroke="#334155" stroke-width="3"/><circle cx="240" cy="206" r="8" stroke="#ea580c" stroke-width="2"/>' +
        '</svg>'
      );
    },
    blackjack: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#0b5e40"/>' +
          '<g transform="translate(198,136) rotate(-12)">' +
            '<rect x="-46" y="-68" width="92" height="136" rx="14" fill="#fffdf7" stroke="#cbd5e1" stroke-width="3"/>' +
            '<text x="-30" y="-36" fill="#0f172a" font-size="24" font-weight="900" font-family="sans-serif">A</text>' +
            '<text x="0" y="20" text-anchor="middle" fill="#0f172a" font-size="46">♠</text>' +
          '</g>' +
          '<g transform="translate(274,136) rotate(11)">' +
            '<rect x="-46" y="-68" width="92" height="136" rx="14" fill="#fffdf7" stroke="#cbd5e1" stroke-width="3"/>' +
            '<text x="-30" y="-36" fill="#dc2626" font-size="24" font-weight="900" font-family="sans-serif">K</text>' +
            '<text x="0" y="20" text-anchor="middle" fill="#dc2626" font-size="46">♥</text>' +
          '</g>' +
          '<rect x="176" y="214" width="128" height="32" rx="16" fill="#facc15"/><text x="240" y="236" text-anchor="middle" fill="#0f172a" font-size="17" font-weight="900" font-family="sans-serif">XÌ DÁCH 21</text>' +
        '</svg>'
      );
    },
    snakes: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#fffdf5"/>' +
          '<g stroke="#cbd5e1" stroke-width="2">' +
            '<rect x="110" y="22" width="65" height="56" fill="#fef3c7"/><rect x="175" y="22" width="65" height="56" fill="#e0f2fe"/><rect x="240" y="22" width="65" height="56" fill="#dcfce7"/><rect x="305" y="22" width="65" height="56" fill="#fde047"/>' +
            '<rect x="110" y="78" width="65" height="56" fill="#fce7f3"/><rect x="175" y="78" width="65" height="56" fill="#fffdf7"/><rect x="240" y="78" width="65" height="56" fill="#fef3c7"/><rect x="305" y="78" width="65" height="56" fill="#e0f2fe"/>' +
            '<rect x="110" y="134" width="65" height="56" fill="#dcfce7"/><rect x="175" y="134" width="65" height="56" fill="#fce7f3"/><rect x="240" y="134" width="65" height="56" fill="#e0f2fe"/><rect x="305" y="134" width="65" height="56" fill="#fffdf7"/>' +
            '<rect x="110" y="190" width="65" height="56" fill="#e0f2fe"/><rect x="175" y="190" width="65" height="56" fill="#fef3c7"/><rect x="240" y="190" width="65" height="56" fill="#dcfce7"/><rect x="305" y="190" width="65" height="56" fill="#fce7f3"/>' +
          '</g>' +
          '<g stroke="#92400e" stroke-width="5" stroke-linecap="round"><line x1="146" y1="224" x2="206" y2="54"/><line x1="168" y1="230" x2="228" y2="60"/></g>' +
          '<g stroke="#d97706" stroke-width="4"><line x1="154" y1="202" x2="176" y2="208"/><line x1="166" y1="166" x2="188" y2="172"/><line x1="178" y1="130" x2="200" y2="136"/><line x1="190" y1="94" x2="212" y2="100"/></g>' +
          '<path d="M336 62Q268 112 318 158T274 226" stroke="#16a34a" stroke-width="11" stroke-linecap="round" fill="none"/>' +
          '<circle cx="336" cy="62" r="9" fill="#dc2626" stroke="#fff" stroke-width="2"/>' +
          '<circle cx="140" cy="218" r="11" fill="#ea580c" stroke="#fff" stroke-width="2.5"/><circle cx="338" cy="50" r="11" fill="#2563eb" stroke="#fff" stroke-width="2.5"/>' +
        '</svg>'
      );
    },
    darts: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#e2e8f0"/>' +
          '<circle cx="240" cy="135" r="112" fill="#1e293b"/>' +
          '<circle cx="240" cy="135" r="92" fill="#faf3e0" stroke="#dc2626" stroke-width="10"/>' +
          '<circle cx="240" cy="135" r="64" fill="#1e293b" stroke="#16a34a" stroke-width="9"/>' +
          '<circle cx="240" cy="135" r="34" fill="#faf3e0"/>' +
          '<circle cx="240" cy="135" r="18" fill="#16a34a"/>' +
          '<circle cx="240" cy="135" r="8" fill="#dc2626"/>' +
          '<line x1="240" y1="135" x2="328" y2="54" stroke="#f97316" stroke-width="5" stroke-linecap="round"/>' +
          '<polygon points="328,54 352,42 340,68" fill="#ea580c"/>' +
        '</svg>'
      );
    }
  };
})();
