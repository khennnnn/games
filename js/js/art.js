(function () {
  'use strict';

  const DuoArena = (window.DuoArena = window.DuoArena || {});

  /* =========================================================================
     CHƠI ĐÊ — 56 BESPOKE ILLUSTRATED VECTOR COVERS (DELUXE STUDIO EDITION)
     Crafted with rich lighting, depth shadows, atmospheric layers & crisp icons.
     ========================================================================= */
  function cover(id) {
    return '<img class="cover-svg" alt="" loading="lazy" decoding="async" width="544" height="306" src="assets/covers/' + id + '.webp">';
  }
  DuoArena.SVG_ART = {
    liarsbar: function () {
      return '<img class="cover-svg" alt="" decoding="async" loading="lazy" sizes="(max-width:600px) 96vw, 360px" srcset="assets/atelier/liarsbar-thumb.webp?v=303 400w, assets/atelier/liarsbar-wide.webp?v=303 960w" src="assets/atelier/liarsbar-wide.webp?v=303">';
    },
    neonkart: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs>' +
            '<linearGradient id="a_nk2_sky" x1="0" y1="0" x2="0" y2="132" gradientUnits="userSpaceOnUse"><stop stop-color="#070a1c"/><stop offset="0.45" stop-color="#3b1d7a"/><stop offset="0.78" stop-color="#c2410c"/><stop offset="1" stop-color="#fbbf24"/></linearGradient>' +
            '<linearGradient id="a_nk2_sun" x1="240" y1="58" x2="240" y2="130" gradientUnits="userSpaceOnUse"><stop stop-color="#fef9c3"/><stop offset="0.55" stop-color="#fb923c"/><stop offset="1" stop-color="#ec4899"/></linearGradient>' +
            '<linearGradient id="a_nk2_road" x1="240" y1="126" x2="240" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#1e293b"/><stop offset="1" stop-color="#0f172a"/></linearGradient>' +
            '<linearGradient id="a_nk2_grass" x1="0" y1="126" x2="0" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#1e1b4b"/><stop offset="1" stop-color="#090d1f"/></linearGradient>' +
            '<linearGradient id="a_nk2_body" x1="188" y1="186" x2="292" y2="232" gradientUnits="userSpaceOnUse"><stop stop-color="#fb923c"/><stop offset="0.5" stop-color="#ea580c"/><stop offset="1" stop-color="#9a3412"/></linearGradient>' +
            '<linearGradient id="a_nk2_flame" x1="0" y1="220" x2="0" y2="262" gradientUnits="userSpaceOnUse"><stop stop-color="#ffffff"/><stop offset="0.35" stop-color="#38bdf8"/><stop offset="1" stop-color="#2563eb" stop-opacity="0"/></linearGradient>' +
          '</defs>' +
          '<rect width="480" height="132" fill="url(#a_nk2_sky)"/>' +
          '<circle cx="48" cy="26" r="1.5" fill="#fff" opacity="0.8"/><circle cx="112" cy="18" r="1.8" fill="#fde68a" opacity="0.75"/><circle cx="386" cy="24" r="1.6" fill="#fff" opacity="0.8"/><circle cx="432" cy="40" r="1.2" fill="#e0f2fe" opacity="0.7"/>' +
          '<circle cx="240" cy="112" r="46" fill="url(#a_nk2_sun)"/>' +
          '<rect x="190" y="102" width="100" height="3" fill="#4c1d95" opacity="0.45"/><rect x="192" y="110" width="96" height="4" fill="#7c2d12" opacity="0.5"/><rect x="198" y="119" width="84" height="4" fill="#7c2d12" opacity="0.6"/>' +
          '<polygon points="0,126 58,84 114,126 164,96 206,126" fill="#1e1b4b" opacity="0.88"/>' +
          '<polygon points="274,126 322,90 366,126 420,78 480,126" fill="#1e1b4b" opacity="0.88"/>' +
          '<rect y="126" width="480" height="144" fill="url(#a_nk2_grass)"/>' +
          '<path d="M0 144 H480 M0 168 H480 M0 202 H480 M0 244 H480" stroke="#6366f1" stroke-opacity="0.16" stroke-width="1.5"/>' +
          '<polygon points="200,126 280,126 462,270 18,270" fill="#ef4444"/>' +
          '<polygon points="206,126 274,126 436,270 44,270" fill="#f8fafc"/>' +
          '<polygon points="210,126 270,126 422,270 58,270" fill="url(#a_nk2_road)"/>' +
          '<polygon points="237,128 243,128 246,154 234,154" fill="#fde047" opacity="0.85"/>' +
          '<polygon points="235,168 245,168 249,204 231,204" fill="#fde047" opacity="0.9"/>' +
          '<polygon points="232,224 248,224 254,270 226,270" fill="#fde047" opacity="0.95"/>' +
          '<path d="M168 158 L194 148 L220 158" stroke="#38bdf8" stroke-width="4" stroke-linecap="round" opacity="0.85"/>' +
          '<path d="M162 170 L194 158 L226 170" stroke="#22d3ee" stroke-width="4" stroke-linecap="round" opacity="0.65"/>' +
          '<g transform="translate(284,144) scale(0.55)">' +
            '<ellipse cx="0" cy="34" rx="44" ry="10" fill="#020617" opacity="0.6"/>' +
            '<rect x="-42" y="10" width="84" height="22" rx="8" fill="#0284c7" stroke="#bae6fd" stroke-width="2.5"/>' +
            '<rect x="-50" y="14" width="12" height="20" rx="4" fill="#0f172a"/><rect x="38" y="14" width="12" height="20" rx="4" fill="#0f172a"/>' +
            '<circle cx="0" cy="4" r="13" fill="#fff"/><path d="M-13 4a13 13 0 0 1 26 0z" fill="#38bdf8"/>' +
          '</g>' +
          '<ellipse cx="240" cy="238" rx="70" ry="13" fill="#020617" opacity="0.65"/>' +
          '<polygon points="212,224 222,262 232,224" fill="url(#a_nk2_flame)"/>' +
          '<polygon points="248,224 258,262 268,224" fill="url(#a_nk2_flame)"/>' +
          '<rect x="172" y="202" width="22" height="32" rx="6" fill="#0f172a" stroke="#334155" stroke-width="2"/>' +
          '<rect x="286" y="202" width="22" height="32" rx="6" fill="#0f172a" stroke="#334155" stroke-width="2"/>' +
          '<path d="M196 190 L284 190 L294 224 Q240 232 186 224 Z" fill="url(#a_nk2_body)" stroke="#ffedd5" stroke-width="2.5"/>' +
          '<rect x="190" y="182" width="100" height="10" rx="4" fill="#1e293b" stroke="#fb923c" stroke-width="2"/>' +
          '<rect x="206" y="218" width="18" height="7" rx="3" fill="#fef08a"/><rect x="256" y="218" width="18" height="7" rx="3" fill="#fef08a"/>' +
          '<circle cx="240" cy="176" r="17" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>' +
          '<path d="M223 176a17 17 0 0 1 34 0z" fill="#f97316"/>' +
          '<rect x="228" y="170" width="24" height="7" rx="3.5" fill="#0f172a"/>' +
          '<path d="M22 212 L84 184 M458 212 L396 184 M14 246 L94 222 M466 246 L386 222" stroke="#fde047" stroke-opacity="0.35" stroke-width="2.5" stroke-linecap="round"/>' +
        '</svg>'
      );
    },
    goldminer: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs>' +
            '<linearGradient id="a_gm2_sky" x1="0" y1="0" x2="0" y2="90" gradientUnits="userSpaceOnUse"><stop stop-color="#1e1b4b"/><stop offset="0.45" stop-color="#9a3412"/><stop offset="0.85" stop-color="#ea580c"/><stop offset="1" stop-color="#fde047"/></linearGradient>' +
            '<linearGradient id="a_gm2_soil" x1="0" y1="84" x2="0" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#854d27"/><stop offset="0.35" stop-color="#522c14"/><stop offset="0.78" stop-color="#2b1408"/><stop offset="1" stop-color="#160903"/></linearGradient>' +
            '<radialGradient id="a_gm2_gold" cx="0.32" cy="0.3" r="0.72"><stop stop-color="#fefce8"/><stop offset="0.38" stop-color="#facc15"/><stop offset="0.78" stop-color="#d97706"/><stop offset="1" stop-color="#78350f"/></radialGradient>' +
            '<linearGradient id="a_gm2_dia" x1="274" y1="138" x2="318" y2="188" gradientUnits="userSpaceOnUse"><stop stop-color="#ffffff"/><stop offset="0.35" stop-color="#7dd3fc"/><stop offset="0.72" stop-color="#0284c7"/><stop offset="1" stop-color="#0c4a6e"/></linearGradient>' +
          '</defs>' +
          '<rect width="480" height="86" fill="url(#a_gm2_sky)"/>' +
          '<circle cx="240" cy="84" r="44" fill="#fef08a" opacity="0.38"/><circle cx="240" cy="84" r="26" fill="#fef9c3" opacity="0.75"/>' +
          '<path d="M0 84 L54 50 L110 74 L172 44 L232 84 Z" fill="#451a03" opacity="0.65"/>' +
          '<path d="M250 84 L318 46 L388 72 L438 48 L480 84 Z" fill="#451a03" opacity="0.65"/>' +
          '<rect y="84" width="480" height="186" fill="url(#a_gm2_soil)"/>' +
          '<path d="M0 124 Q120 116 240 128 T480 122 L480 156 Q360 164 240 152 T0 160 Z" fill="#000" opacity="0.14"/>' +
          '<path d="M0 198 Q140 188 260 202 T480 194 L480 232 Q340 240 220 228 T0 236 Z" fill="#000" opacity="0.16"/>' +
          '<rect y="77" width="480" height="11" fill="#3f1d0b"/><rect y="75" width="480" height="3.5" fill="#e2e8f0"/><rect y="86" width="480" height="4" fill="#1c0d06"/>' +
          '<g>' +
            '<circle cx="110" cy="77" r="7" fill="#334155" stroke="#94a3b8" stroke-width="2"/><circle cx="148" cy="77" r="7" fill="#334155" stroke="#94a3b8" stroke-width="2"/>' +
            '<rect x="92" y="42" width="74" height="34" rx="7" fill="#7c2d12" stroke="#fb923c" stroke-width="2.5"/>' +
            '<circle cx="129" cy="30" r="11" fill="#fed7aa"/><path d="M119 34 Q129 45 139 34" fill="#f8fafc"/>' +
            '<path d="M115 28a14 14 0 0 1 28 0z" fill="#f97316"/><circle cx="129" cy="20" r="4" fill="#fef08a"/>' +
          '</g>' +
          '<g>' +
            '<circle cx="332" cy="77" r="7" fill="#334155" stroke="#94a3b8" stroke-width="2"/><circle cx="370" cy="77" r="7" fill="#334155" stroke="#94a3b8" stroke-width="2"/>' +
            '<rect x="314" y="42" width="74" height="34" rx="7" fill="#1e3a5f" stroke="#38bdf8" stroke-width="2.5"/>' +
            '<circle cx="351" cy="30" r="11" fill="#fed7aa"/><path d="M341 34 Q351 45 361 34" fill="#e2e8f0"/>' +
            '<path d="M337 28a14 14 0 0 1 28 0z" fill="#38bdf8"/><circle cx="351" cy="20" r="4" fill="#fef08a"/>' +
          '</g>' +
          '<line x1="129" y1="76" x2="188" y2="178" stroke="#e2e8f0" stroke-width="3.2" stroke-dasharray="6 4"/>' +
          '<line x1="351" y1="76" x2="296" y2="156" stroke="#38bdf8" stroke-width="3.2" stroke-dasharray="6 4"/>' +
          '<path d="M174 176 L188 188 L202 176" stroke="#f8fafc" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M284 154 L296 166 L308 154" stroke="#f8fafc" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<ellipse cx="188" cy="226" rx="34" ry="8" fill="#000" opacity="0.4"/>' +
          '<polygon points="186,162 222,178 214,220 168,222 152,192" fill="url(#a_gm2_gold)" stroke="#fef08a" stroke-width="3"/>' +
          '<polygon points="182,172 204,182 198,198 172,194" fill="#fef9c3" opacity="0.45"/>' +
          '<path d="M158 160 L161 151 L164 160 L173 163 L164 166 L161 175 L158 166 L149 163 Z" fill="#fef9c3"/>' +
          '<ellipse cx="296" cy="196" rx="22" ry="6" fill="#000" opacity="0.35"/>' +
          '<polygon points="296,136 320,160 296,190 272,160" fill="url(#a_gm2_dia)" stroke="#e0f2fe" stroke-width="2.5"/>' +
          '<polygon points="296,136 306,160 296,190 286,160" fill="#ffffff" opacity="0.35"/>' +
          '<path d="M324 134 L326 127 L328 134 L335 136 L328 138 L326 145 L324 138 L317 136 Z" fill="#ffffff"/>' +
          '<rect x="372" y="180" width="46" height="54" rx="7" fill="#b91c1c" stroke="#1f2937" stroke-width="3"/>' +
          '<rect x="372" y="198" width="46" height="16" fill="#fef08a"/>' +
          '<text x="395" y="210" text-anchor="middle" fill="#7f1d1d" font-family="monospace" font-weight="800" font-size="12">TNT</text>' +
          '<circle cx="78" cy="206" r="27" fill="#475569" stroke="#1e293b" stroke-width="3.5"/><ellipse cx="70" cy="196" rx="10" ry="6" fill="#94a3b8" opacity="0.45"/>' +
          '<ellipse cx="246" cy="228" rx="22" ry="18" fill="#b45309" stroke="#fde68a" stroke-width="2.5"/>' +
          '<text x="246" y="235" text-anchor="middle" fill="#fef08a" font-weight="800" font-size="19">?</text>' +
        '</svg>'
      );
    },
    overcooked: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs>' +
            '<linearGradient id="a_oc2_bg" x1="0" y1="62" x2="0" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#fef3c7"/><stop offset="1" stop-color="#e7d3b0"/></linearGradient>' +
            '<linearGradient id="a_oc2_ctr" x1="36" y1="84" x2="36" y2="246" gradientUnits="userSpaceOnUse"><stop stop-color="#fffbeb"/><stop offset="1" stop-color="#f3e5cc"/></linearGradient>' +
            '<radialGradient id="a_oc2_bun" cx="0.4" cy="0.3" r="0.7"><stop stop-color="#fde047"/><stop offset="0.55" stop-color="#f59e0b"/><stop offset="1" stop-color="#b45309"/></radialGradient>' +
          '</defs>' +
          '<rect width="480" height="270" fill="url(#a_oc2_bg)"/>' +
          '<g opacity="0.22"><rect x="0" y="62" width="48" height="48" fill="#b45309"/><rect x="96" y="62" width="48" height="48" fill="#b45309"/><rect x="192" y="62" width="48" height="48" fill="#b45309"/><rect x="288" y="62" width="48" height="48" fill="#b45309"/><rect x="384" y="62" width="48" height="48" fill="#b45309"/><rect x="48" y="110" width="48" height="48" fill="#b45309"/><rect x="144" y="110" width="48" height="48" fill="#b45309"/><rect x="240" y="110" width="48" height="48" fill="#b45309"/><rect x="336" y="110" width="48" height="48" fill="#b45309"/><rect x="432" y="110" width="48" height="48" fill="#b45309"/></g>' +
          '<rect x="0" y="0" width="480" height="64" fill="#0f172a"/>' +
          '<rect x="18" y="10" width="134" height="44" rx="10" fill="#fffbeb" stroke="#f59e0b" stroke-width="2"/><text x="30" y="30" fill="#78350f" font-weight="800" font-size="12">🍔 BURGER</text><rect x="28" y="39" width="110" height="7" rx="3.5" fill="#22c55e"/>' +
          '<rect x="172" y="10" width="134" height="44" rx="10" fill="#fffbeb" stroke="#f59e0b" stroke-width="2"/><text x="184" y="30" fill="#78350f" font-weight="800" font-size="12">🥗 SALAD</text><rect x="182" y="39" width="76" height="7" rx="3.5" fill="#f59e0b"/>' +
          '<rect x="326" y="10" width="136" height="44" rx="10" fill="#fef2f2" stroke="#ef4444" stroke-width="2.5"/><text x="338" y="30" fill="#991b1b" font-weight="800" font-size="12">🔥 GẤP!</text><rect x="336" y="39" width="38" height="7" rx="3.5" fill="#ef4444"/>' +
          '<rect x="34" y="84" width="412" height="162" rx="22" fill="url(#a_oc2_ctr)" stroke="#78350f" stroke-width="11"/>' +
          '<rect x="44" y="94" width="392" height="142" rx="14" stroke="#d97706" stroke-opacity="0.3" stroke-width="2"/>' +
          '<ellipse cx="136" cy="204" rx="34" ry="10" fill="#78350f" opacity="0.22"/>' +
          '<circle cx="136" cy="170" r="34" fill="#f97316" stroke="#ffffff" stroke-width="4"/><circle cx="136" cy="164" r="20" fill="#fed7aa"/><circle cx="129" cy="162" r="3.2" fill="#0f172a"/><circle cx="143" cy="162" r="3.2" fill="#0f172a"/><path d="M131 171 Q136 176 141 171" stroke="#9a3412" stroke-width="2.2" stroke-linecap="round"/>' +
          '<path d="M116 146 Q116 124 136 124 Q156 124 156 146 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="2.5"/><rect x="118" y="142" width="36" height="7" rx="3" fill="#f1f5f9"/>' +
          '<ellipse cx="344" cy="204" rx="34" ry="10" fill="#78350f" opacity="0.22"/>' +
          '<circle cx="344" cy="170" r="34" fill="#0284c7" stroke="#ffffff" stroke-width="4"/><circle cx="344" cy="164" r="20" fill="#fed7aa"/><circle cx="337" cy="162" r="3.2" fill="#0f172a"/><circle cx="351" cy="162" r="3.2" fill="#0f172a"/><path d="M339 171 Q344 176 349 171" stroke="#0c4a6e" stroke-width="2.2" stroke-linecap="round"/>' +
          '<path d="M324 146 Q324 124 344 124 Q364 124 364 146 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="2.5"/><rect x="326" y="142" width="36" height="7" rx="3" fill="#e0f2fe"/>' +
          '<ellipse cx="240" cy="198" rx="44" ry="12" fill="#78350f" opacity="0.24"/>' +
          '<circle cx="240" cy="172" r="42" fill="#ffffff" stroke="#cbd5e1" stroke-width="4"/><circle cx="240" cy="172" r="33" stroke="#e2e8f0" stroke-width="2"/>' +
          '<ellipse cx="240" cy="186" rx="26" ry="10" fill="#d97706"/><ellipse cx="240" cy="178" rx="25" ry="9" fill="#5c2416"/>' +
          '<path d="M214 171 L266 171 L258 179 L240 174 L222 179 Z" fill="#facc15"/>' +
          '<ellipse cx="240" cy="167" rx="27" ry="8" fill="#22c55e"/><ellipse cx="240" cy="163" rx="22" ry="6" fill="#ef4444"/>' +
          '<path d="M214 161a26 19 0 0 1 52 0z" fill="url(#a_oc2_bun)"/>' +
          '<circle cx="230" cy="150" r="2" fill="#fef9c3"/><circle cx="242" cy="147" r="2" fill="#fef9c3"/><circle cx="252" cy="152" r="2" fill="#fef9c3"/>' +
          '<path d="M226 122 Q220 112 226 102 M240 118 Q234 108 240 98 M254 122 Q248 112 254 102" stroke="#f97316" stroke-opacity="0.55" stroke-width="3" stroke-linecap="round"/>' +
        '</svg>'
      );
    },
    bomberman: function () { return cover('bomberman'); },
    granny: function () { return cover('granny'); },
    feedcups: function () { return cover('feedcups'); },
    bubbleshooter: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs>' +
            '<linearGradient id="a_bs2_bg" x1="0" y1="0" x2="0" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#0f172a"/><stop offset="1" stop-color="#1e1b4b"/></linearGradient>' +
            '<radialGradient id="a_bs2_r" cx="0.32" cy="0.28" r="0.7"><stop stop-color="#fecaca"/><stop offset="0.35" stop-color="#ef4444"/><stop offset="1" stop-color="#991b1b"/></radialGradient>' +
            '<radialGradient id="a_bs2_b" cx="0.32" cy="0.28" r="0.7"><stop stop-color="#e0f2fe"/><stop offset="0.35" stop-color="#38bdf8"/><stop offset="1" stop-color="#0369a1"/></radialGradient>' +
            '<radialGradient id="a_bs2_g" cx="0.32" cy="0.28" r="0.7"><stop stop-color="#dcfce7"/><stop offset="0.35" stop-color="#22c55e"/><stop offset="1" stop-color="#15803d"/></radialGradient>' +
            '<radialGradient id="a_bs2_y" cx="0.32" cy="0.28" r="0.7"><stop stop-color="#fef9c3"/><stop offset="0.35" stop-color="#facc15"/><stop offset="1" stop-color="#a16207"/></radialGradient>' +
            '<radialGradient id="a_bs2_p" cx="0.32" cy="0.28" r="0.7"><stop stop-color="#f3e8ff"/><stop offset="0.35" stop-color="#a855f7"/><stop offset="1" stop-color="#6b21a8"/></radialGradient>' +
          '</defs>' +
          '<rect width="480" height="270" fill="url(#a_bs2_bg)"/>' +
          '<circle cx="114" cy="56" r="27" fill="url(#a_bs2_r)"/><circle cx="105" cy="46" r="6" fill="#fff" opacity="0.6"/>' +
          '<circle cx="170" cy="56" r="27" fill="url(#a_bs2_r)"/><circle cx="161" cy="46" r="6" fill="#fff" opacity="0.6"/>' +
          '<circle cx="226" cy="56" r="27" fill="url(#a_bs2_b)"/><circle cx="217" cy="46" r="6" fill="#fff" opacity="0.6"/>' +
          '<circle cx="282" cy="56" r="27" fill="url(#a_bs2_g)"/><circle cx="273" cy="46" r="6" fill="#fff" opacity="0.6"/>' +
          '<circle cx="338" cy="56" r="27" fill="url(#a_bs2_y)"/><circle cx="329" cy="46" r="6" fill="#fff" opacity="0.6"/>' +
          '<circle cx="394" cy="56" r="27" fill="url(#a_bs2_p)"/><circle cx="385" cy="46" r="6" fill="#fff" opacity="0.6"/>' +
          '<circle cx="142" cy="104" r="27" fill="url(#a_bs2_r)"/><circle cx="133" cy="94" r="6" fill="#fff" opacity="0.6"/>' +
          '<circle cx="198" cy="104" r="27" fill="url(#a_bs2_p)"/><circle cx="189" cy="94" r="6" fill="#fff" opacity="0.6"/>' +
          '<circle cx="254" cy="104" r="27" fill="url(#a_bs2_b)"/><circle cx="245" cy="94" r="6" fill="#fff" opacity="0.6"/>' +
          '<circle cx="310" cy="104" r="27" fill="url(#a_bs2_g)"/><circle cx="301" cy="94" r="6" fill="#fff" opacity="0.6"/>' +
          '<circle cx="366" cy="104" r="27" fill="url(#a_bs2_y)"/><circle cx="357" cy="94" r="6" fill="#fff" opacity="0.6"/>' +
          '<circle cx="142" cy="104" r="34" stroke="#fef08a" stroke-width="2.5" stroke-dasharray="6 5" opacity="0.8"/>' +
          '<line x1="240" y1="232" x2="156" y2="122" stroke="#fef08a" stroke-opacity="0.72" stroke-width="4" stroke-dasharray="9 8" stroke-linecap="round"/>' +
          '<path d="M210 250 L240 202 L270 250 Z" fill="#334155" stroke="#94a3b8" stroke-width="2.5"/>' +
          '<circle cx="240" cy="232" r="27" fill="url(#a_bs2_r)" stroke="#ffffff" stroke-width="3.5"/><circle cx="231" cy="222" r="6" fill="#fff" opacity="0.65"/>' +
          '<circle cx="294" cy="238" r="15" fill="url(#a_bs2_b)" stroke="#cbd5e1" stroke-width="2.5"/>' +
        '</svg>'
      );
    },
    xiangqi: function () { return cover('xiangqi'); },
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
          '<defs><linearGradient id="a_hk_ice" x1="0" y1="0" x2="0" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#f2f9ff"/><stop offset="1" stop-color="#dbeefa"/></linearGradient><radialGradient id="v33_lit_hockey" cx="50%" cy="42%" r="72%"><stop stop-color="#38bdf8" stop-opacity="0.22"/><stop offset="0.65" stop-color="#1e293b" stop-opacity="0"/><stop offset="1" stop-color="#0f172a" stop-opacity="0.52"/></radialGradient></defs><rect width="480" height="270" fill="#1e293b"/><rect width="480" height="270" fill="url(#v33_lit_hockey)"/>' +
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
    tank: function () { return cover('tank'); },
    battleship: function () { return cover('battleship'); },
    caro: function () { return cover('caro'); },
    othello: function () { return cover('othello'); },
    tron: function () { return cover('tron'); },
    volley: function () { return cover('volley'); },
    checkers: function () { return cover('checkers'); },
    oanquan: function () { return cover('oanquan'); },
    dots: function () { return cover('dots'); },
    memory: function () { return cover('memory'); },
    connect4: function () { return cover('connect4'); },
    coganh: function () { return cover('coganh'); },
    sumo: function () { return cover('sumo'); },
    pong: function () { return cover('pong'); },
    mines: function () { return cover('mines'); },
    reaction: function () {
      return '<img class="cover-svg" alt="" decoding="async" loading="lazy" sizes="(max-width:600px) 96vw, 360px" srcset="assets/atelier/reaction-thumb.webp?v=303 400w, assets/atelier/reaction-wide.webp?v=303 960w" src="assets/atelier/reaction-wide.webp?v=303">';
    },
    tug: function () { return cover('tug'); },
    uttt: function () { return cover('uttt'); },
    hex: function () { return cover('hex'); },
    whack: function () { return cover('whack'); },
    snake: function () { return cover('snake'); },
    penalty: function () { return cover('penalty'); },
    flappy: function () { return cover('flappy'); },
    nim: function () { return cover('nim'); },
    mancala: function () { return cover('mancala'); },
    mathduel: function () {
      return '<img class="cover-svg" alt="" decoding="async" loading="lazy" sizes="(max-width:600px) 96vw, 360px" srcset="assets/atelier/mathduel-thumb.webp?v=303 400w, assets/atelier/mathduel-wide.webp?v=303 960w" src="assets/atelier/mathduel-wide.webp?v=303">';
    },
    colorrush: function () { return cover('colorrush'); },
    rps: function () { return cover('rps'); },
    ludo: function () { return cover('ludo'); },
    uno: function () { return cover('uno'); },
    chain: function () { return cover('chain'); },
    greedy: function () { return cover('greedy'); },
    hotbomb: function () { return cover('hotbomb'); },
    quoridor: function () { return cover('quoridor'); },
    jungle: function () { return cover('jungle'); },
    artillery: function () { return cover('artillery'); },
    mastermind: function () { return cover('mastermind'); },
    race2048: function () { return cover('race2048'); },
    chess: function () {
      return (
        '<svg class="cover-svg" viewBox="0 0 480 270" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="v33_ch_bg" x1="0" y1="0" x2="480" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="#29160a"/><stop offset="0.55" stop-color="#1a0e07"/><stop offset="1" stop-color="#0b0705"/></linearGradient><radialGradient id="v33_ch_sp" cx="50%" cy="42%" r="58%"><stop stop-color="#fbbf24" stop-opacity="0.28"/><stop offset="1" stop-color="#fbbf24" stop-opacity="0"/></radialGradient><linearGradient id="v33_ch_w" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffbeb"/><stop offset="1" stop-color="#d6c5a3"/></linearGradient><linearGradient id="v33_ch_b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#475569"/><stop offset="1" stop-color="#0f172a"/></linearGradient></defs><rect width="480" height="270" fill="url(#v33_ch_bg)"/><rect width="480" height="270" fill="url(#v33_ch_sp)"/><polygon points="74,174 406,174 456,256 24,256" fill="#78350f" stroke="#d97706" stroke-width="3"/><polygon points="94,180 166,180 144,214 60,214" fill="#fef3c7"/><polygon points="238,180 310,180 326,214 242,214" fill="#fef3c7"/><polygon points="144,214 242,214 242,250 120,250" fill="#fef3c7"/><polygon points="326,214 416,214 440,250 342,250" fill="#fef3c7"/><g transform="translate(174,136)"><ellipse cx="0" cy="72" rx="44" ry="12" fill="#000" opacity="0.45"/><path d="M-32 68 L-22 14 L-14 -24 L14 -24 L22 14 L32 68 Z" fill="url(#v33_ch_w)" stroke="#78350f" stroke-width="3"/><ellipse cx="0" cy="68" rx="34" ry="8" fill="#fef3c7" stroke="#78350f" stroke-width="2.5"/><rect x="-24" y="-32" width="48" height="12" rx="6" fill="#fef3c7" stroke="#78350f" stroke-width="2.5"/><path d="M-20 -32 L-26 -62 L-8 -48 L0 -68 L8 -48 L26 -62 L20 -32 Z" fill="url(#v33_ch_w)" stroke="#78350f" stroke-width="2.5"/><rect x="-4" y="-92" width="8" height="24" rx="2" fill="#facc15" stroke="#78350f" stroke-width="2"/><rect x="-12" y="-84" width="24" height="8" rx="2" fill="#facc15" stroke="#78350f" stroke-width="2"/></g><g transform="translate(306,144)"><ellipse cx="0" cy="66" rx="42" ry="11" fill="#000" opacity="0.45"/><path d="M-30 62 L-20 12 L-12 -24 L12 -24 L20 12 L30 62 Z" fill="url(#v33_ch_b)" stroke="#94a3b8" stroke-width="2.5"/><ellipse cx="0" cy="62" rx="32" ry="8" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/><path d="M-22 -24 L-30 -60 L-10 -40 L0 -68 L10 -40 L30 -60 L22 -24 Z" fill="url(#v33_ch_b)" stroke="#facc15" stroke-width="2.4"/><circle cx="-30" cy="-62" r="5" fill="#facc15"/><circle cx="0" cy="-70" r="6" fill="#facc15"/><circle cx="30" cy="-62" r="5" fill="#facc15"/></g></svg>'
      );
    },
    tetris: function () { return cover('tetris'); },
    carrom: function () { return cover('carrom'); },
    blackjack: function () { return cover('blackjack'); },
    snakes: function () { return cover('snakes'); },
    darts: function () { return cover('darts'); }
  };
  // Static vector framing; no filters, animation or extra image downloads.
  DuoArena.GAMES.forEach(function (game) {
    var original = DuoArena.SVG_ART[game.id];
    if (!original) return;
    DuoArena.SVG_ART[game.id] = function () {
      var svg = original();
      var frame = '<g pointer-events="none" fill="none" stroke="' + game.accent + '">' +
        '<rect x="3" y="3" width="474" height="264" rx="12" stroke-opacity=".55" stroke-width="2"/>' +
        '<path d="M8 42V12H38 M442 12H472V42 M8 228V258H38 M442 258H472V228" stroke-width="3" stroke-opacity=".8"/>' +
        '</g>';
      return svg.replace(/<\/svg>\s*$/, frame + '</svg>');
    };
  });
})();
