// ============================================================
// PEDIDOS AO ARMAZÉM — separador partilhado pelos ecrãs de Registo
// (Portal, Portal PSE e app de Registos do telemóvel)
// ============================================================
// O PSE junta num só pedido os artigos de que precisa (de qualquer fornecedor),
// envia-o ao Armazém e acompanha o estado: à espera → em preparação → entregue.
// O Armazém regista a entrega e a quem entregou (página «Pedidos PSE» da Gestão de Stocks).
// Tem de ser carregado depois do supabaseClient.js e antes do script da página.
(function () {
  const tabs = document.querySelector('.reg-tabs');
  const main = document.querySelector('.reg-main') || document.querySelector('main');
  if (!tabs || !main || document.getElementById('panel-arm')) return;

  const CSS = `
  .reg-tabs.coz-n3{grid-template-columns:repeat(3,1fr)!important}
  .reg-tabs.coz-n4{grid-template-columns:repeat(4,1fr)!important}
  .reg-tabs.coz-n5{grid-template-columns:repeat(5,1fr)!important}
  @media (max-width:560px){.reg-tabs.coz-n4{grid-template-columns:1fr 1fr!important}
    .reg-tabs.coz-n5{grid-template-columns:repeat(6,1fr)!important}
    .reg-tabs.coz-n5 .reg-tab{grid-column:span 2}
    .reg-tabs.coz-n5 .reg-tab.ult2{grid-column:span 3}}
  .reg-tabs{grid-auto-rows:1fr}
  .reg-tabs .reg-tab{display:flex;align-items:center;justify-content:center;text-align:center;min-height:48px;line-height:1.2}
  .reg-tabs .reg-tab[hidden]{display:none}
  .reg-tab .arm-pin{display:inline-block;min-width:19px;height:19px;line-height:19px;border-radius:10px;background:#0b57a4;color:#fff;
    font-size:11.5px;font-weight:700;margin-left:6px;padding:0 5px;vertical-align:1px}
  .reg-tab.active .arm-pin{background:#fff;color:var(--color-primary)}
  .reg-tab .arm-pin[hidden]{display:none}
  .arm-sec{font-size:12.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--color-text-muted);margin:22px 0 10px}
  .arm-quem{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px}
  .arm-quem label{font-size:13px;font-weight:600;color:var(--color-text-muted)}
  .arm-quem input,.arm-busca input{flex:1;min-width:160px;height:44px;padding:0 12px;border:1px solid var(--color-border);border-radius:8px;
    background:var(--color-bg);font-size:15px;color:var(--color-text);font-family:inherit;box-sizing:border-box}
  .arm-quem input.campo-erro{border-color:#b3261e;box-shadow:0 0 0 3px rgba(179,38,30,.14)}
  .arm-busca{display:flex;margin-bottom:4px}
  .arm-busca input{width:100%}
  .arm-dica{font-size:12.5px;color:var(--color-text-muted);margin:6px 0 0}
  .arm-cat{border:1px solid var(--color-border);border-radius:10px;margin-top:8px;background:var(--color-surface)}
  .arm-cat>summary{list-style:none;cursor:pointer;padding:12px 14px;font-size:14.5px;font-weight:700;display:flex;justify-content:space-between;gap:10px;align-items:center}
  .arm-cat>summary::-webkit-details-marker{display:none}
  .arm-cat>summary::after{content:'▾';color:var(--color-text-muted);transition:transform .15s}
  .arm-cat[open]>summary::after{transform:rotate(180deg)}
  .arm-cat>summary small{font-weight:600;color:var(--color-text-muted);margin-left:auto}
  .arm-cat>summary b.n{background:var(--color-primary);color:#fff;border-radius:10px;padding:1px 8px;font-size:12px}
  .arm-cat .arm-grid{padding:0 10px 12px}
  .arm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:9px}
  @media (max-width:560px){.arm-grid{grid-template-columns:1fr 1fr;gap:8px}.arm-p{padding:9px 10px}.arm-p .n{font-size:13px}}
  .arm-p{position:relative;display:flex;flex-direction:column;justify-content:space-between;gap:6px;min-height:80px;padding:10px 11px;
    border:1.5px solid var(--color-border);border-radius:12px;background:var(--color-surface);text-align:left;cursor:pointer;
    font-family:inherit;color:var(--color-text);transition:transform .06s,border-color .12s,background .12s;-webkit-tap-highlight-color:transparent;user-select:none}
  .arm-p:active{transform:scale(.97)}
  .arm-p .n{font-size:13.5px;font-weight:700;line-height:1.25;overflow-wrap:anywhere}
  .arm-p.sel .n{padding-right:34px}
  .arm-p .e{font-size:12px;color:var(--color-text-muted)}
  .arm-p .e .sem{color:#b3261e;font-weight:600}
  .arm-p.sel{border-color:var(--color-primary);background:var(--color-primary-tint)}
  .arm-p .q{position:absolute;top:7px;right:7px;min-width:28px;height:26px;line-height:26px;padding:0 7px;border-radius:13px;
    background:var(--color-primary);color:#fff;font-weight:700;font-size:13.5px;text-align:center}
  .arm-p .menos{position:absolute;bottom:7px;right:7px;width:34px;height:34px;border-radius:50%;border:1.5px solid var(--color-primary);
    background:var(--color-surface);color:var(--color-primary);font-size:20px;font-weight:700;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center}
  .arm-cart{margin-top:18px;border:2px solid var(--color-primary);border-radius:12px;padding:14px;background:var(--color-primary-tint);scroll-margin-top:12px}
  .arm-cart h4{margin:0 0 6px;font-size:15px}
  .arm-cl{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px dashed var(--color-border)}
  .arm-cl:last-of-type{border-bottom:none}
  .arm-cl .nm{font-size:14px;font-weight:600;overflow-wrap:anywhere}
  .arm-cl .nm small{display:block;font-weight:400;color:var(--color-text-muted);font-size:12px}
  .arm-st{display:flex;align-items:center;gap:6px;flex:none}
  .arm-st button{width:40px;height:40px;border-radius:9px;border:1px solid var(--color-border);background:#fff;font-size:20px;font-weight:700;cursor:pointer;color:var(--color-text)}
  .arm-st input{width:58px;height:40px;text-align:center;border:1px solid var(--color-border);border-radius:9px;font-size:16px;font-weight:700;
    font-family:var(--font-mono,monospace);background:#fff;color:var(--color-text);-moz-appearance:textfield}
  .arm-st input::-webkit-outer-spin-button,.arm-st input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
  .arm-ops{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:12px}
  .arm-ops input[type=text]{flex:1;min-width:150px;height:42px;padding:0 11px;border:1px solid var(--color-border);border-radius:8px;font-size:15px;font-family:inherit;background:#fff}
  .arm-urg{display:inline-flex;align-items:center;gap:7px;height:42px;padding:0 13px;border:1.5px solid var(--color-border);border-radius:8px;background:#fff;
    font-size:14px;font-weight:600;cursor:pointer;color:var(--color-text);font-family:inherit}
  .arm-urg.on{border-color:#c0392b;background:#fdecea;color:#b3261e}
  .arm-btn{border:none;border-radius:10px;padding:13px 18px;font-size:15.5px;font-weight:700;cursor:pointer;background:var(--color-primary);color:#fff;font-family:inherit}
  .arm-btn:disabled{opacity:.55;cursor:default}
  .arm-btn.full{width:100%;margin-top:12px}
  .arm-lnk{border:none;background:none;color:var(--color-primary);font-weight:600;font-size:13.5px;cursor:pointer;padding:6px 4px;font-family:inherit;text-decoration:underline}
  .arm-lnk.red{color:#b3261e}
  .arm-ped{border:1px solid var(--color-border);border-radius:12px;padding:12px 14px;margin-bottom:9px;background:var(--color-surface)}
  .arm-ped.prep{border-color:#0b57a4}
  .arm-ped .top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:13px;color:var(--color-text-muted)}
  .arm-ped .num{font-family:var(--font-mono,monospace);font-weight:700;color:var(--color-text)}
  .arm-chip{display:inline-block;padding:2px 9px;border-radius:10px;font-size:11.5px;font-weight:700;background:#fff3d6;color:#8a5a00}
  .arm-chip.prep{background:#e3f0ff;color:#0b57a4}.arm-chip.ent{background:#d9f2e3;color:#14633c}
  .arm-chip.canc{background:#f3e3e1;color:#8c2a22}.arm-chip.urg{background:#c0392b;color:#fff}
  .arm-ped .its{margin:8px 0 2px;font-size:14px;line-height:1.6}
  .arm-ped .its small{color:var(--color-text-muted)}
  .arm-ped .its .falta{color:#b3261e;font-weight:600}
  .arm-ped .nota{font-size:13px;color:var(--color-text-muted);font-style:italic;margin-top:4px}
  .arm-ped .quem{font-size:13px;margin-top:6px;color:var(--color-text)}
  .arm-vazio{font-size:13.5px;color:var(--color-text-muted);margin:6px 0}
  .arm-barra{position:fixed;left:0;right:0;bottom:0;z-index:60;padding:10px 14px calc(10px + env(safe-area-inset-bottom));
    background:var(--color-surface);border-top:1px solid var(--color-border);box-shadow:0 -4px 14px rgba(15,40,60,.12);display:none}
  .arm-barra.show{display:block}
  .arm-barra .in{max-width:760px;margin:0 auto;display:flex;align-items:center;gap:12px}
  .arm-barra .txt{flex:1;font-size:14.5px;font-weight:600}
  .arm-barra .arm-btn{padding:11px 16px;font-size:15px}
  #panel-arm.com-barra{padding-bottom:74px}
  `;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  // separador antes de «Retirada do Armazém» (a retirada fica para a contingência)
  const btn = document.createElement('button');
  btn.className = 'reg-tab'; btn.dataset.panel = 'panel-arm'; btn.hidden = true;
  btn.innerHTML = 'Pedir ao Armazém<span class="arm-pin" id="arm-pin" hidden></span>';
  const antes = tabs.querySelector('[data-panel="panel-ret"]');
  if (antes) tabs.insertBefore(btn, antes); else tabs.appendChild(btn);

  const sec = document.createElement('section');
  sec.id = 'panel-arm'; sec.className = 'reg-panel';
  sec.innerHTML = `<div class="reg-card">
      <div class="arm-quem"><label for="arm-quem">O teu nome <span class="obrig">*</span></label>
        <input type="text" id="arm-quem" placeholder="Quem faz o pedido" autocomplete="off" maxlength="60" data-ux-off="1" /></div>
      <div id="arm-curso"></div>
      <p class="arm-sec">Pedir ao Armazém</p>
      <div class="arm-busca"><input type="search" id="arm-busca" placeholder="Procurar artigo…" autocomplete="off" aria-label="Procurar artigo" /></div>
      <p class="arm-dica">Toca num artigo para o juntar ao pedido (cada toque soma 1). Podes juntar artigos de vários fornecedores no mesmo pedido.</p>
      <div id="arm-prods"><p class="arm-vazio">A carregar artigos…</p></div>
      <div id="arm-cart"></div>
      <div id="arm-hoje"></div>
    </div>`;
  main.appendChild(sec);

  const barra = document.createElement('div');
  barra.className = 'arm-barra'; barra.id = 'arm-barra';
  barra.innerHTML = '<div class="in"><span class="txt" id="arm-barra-txt"></span><button type="button" class="arm-btn" id="arm-barra-ir">Rever e enviar</button></div>';
  document.body.appendChild(barra);

  // colunas dos separadores (partilhado com o separador «Cozinha»)
  function ajustarColunas() {
    const vis = [...tabs.querySelectorAll('.reg-tab')].filter((t) => !t.hidden);
    const n = vis.length;
    tabs.classList.toggle('coz-n3', n === 3); tabs.classList.toggle('coz-n4', n === 4); tabs.classList.toggle('coz-n5', n >= 5);
    tabs.querySelectorAll('.reg-tab').forEach((t) => t.classList.remove('ult2'));
    if (n === 5) vis.slice(-2).forEach((t) => t.classList.add('ult2'));
  }
  window.ajustarTabsRegisto = ajustarColunas;

  // ── estado ──
  let P = null, PED = null, DESVIO = 0, CART = {}, URG = false, OCUPADO = false, ABERTAS = {}, PROD_T = 0;
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fq = (n) => Number(n).toLocaleString('pt-PT', { maximumFractionDigits: 2 });
  const hm = (ts) => ts ? new Date(ts).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }) : '—';
  const ha = (ts) => { const m = Math.max(0, Math.round((Date.now() + DESVIO - new Date(ts).getTime()) / 60000)); return m < 1 ? 'agora mesmo' : m < 60 ? 'há ' + m + ' min' : 'há ' + Math.floor(m / 60) + ' h ' + (m % 60) + ' min'; };
  const un = (u) => (u ? String(u).toLowerCase().replace(/\s+/g, ' ').replace(/\.$/, '') : '');
  const norm = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const ler = (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const aviso = (t, x, o) => (typeof window.showOk === 'function' ? window.showOk(t, x, o) : alert(t + (x ? '\n\n' + x : '')));
  const erroTxt = (e) => ((e && e.message) || 'Tenta novamente.').replace(/^MOTIVO:\s*/, '');
  const prod = (id) => ((P && P.produtos) || []).find((x) => String(x.id) === String(id));
  const ativo = () => sec.classList.contains('active');

  const quemEl = sec.querySelector('#arm-quem');
  quemEl.value = ler('arm.quem') || ler('coz.quem');
  quemEl.addEventListener('input', () => { quemEl.classList.remove('campo-erro'); guardar('arm.quem', quemEl.value.trim()); });
  function quem() {
    const q = quemEl.value.trim().replace(/\s+/g, ' ');
    if (q.length < 2) {
      quemEl.classList.add('campo-erro');
      aviso('Falta o teu nome', 'Escreve o teu nome no cimo desta página. Fica guardado neste dispositivo.', { aviso: true, aoFechar: () => { quemEl.scrollIntoView({ behavior: 'smooth', block: 'center' }); quemEl.focus(); } });
      return null;
    }
    return q;
  }

  // ── leitura ──
  async function carregarPedidos() {
    if (!window.supabaseClient) return false;
    const { data, error } = await supabaseClient.rpc('listar_armazem_pedidos_pse');
    if (error || !data) return false;
    PED = data; DESVIO = new Date(data.agora).getTime() - Date.now();
    if (btn.hidden) { btn.hidden = false; ajustarColunas(); }
    desenharPedidos();
    return true;
  }
  async function carregarProdutos(forcar) {
    if (!window.supabaseClient) return;
    if (!forcar && P && Date.now() - PROD_T < 10 * 60000) return;
    const { data, error } = await supabaseClient.rpc('listar_armazem_produtos_pse');
    if (error || !data) { if (!P) document.getElementById('arm-prods').innerHTML = '<p class="arm-vazio">Não foi possível carregar os artigos. Tenta de novo daqui a pouco.</p>'; return; }
    P = data; PROD_T = Date.now();
    // artigos que entretanto deixaram de existir saem do carrinho
    Object.keys(CART).forEach((k) => { if (!prod(k)) delete CART[k]; });
    desenharProdutos(); desenharCarrinho();
  }

  // ── desenho ──
  const CHIP = { 'Pedido': ['', 'À espera do Armazém'], 'A preparar': ['prep', 'Em preparação'], 'Entregue': ['ent', 'Entregue'], 'Cancelado': ['canc', 'Cancelado'] };
  function desenharPedidos() {
    if (!PED) return;
    const peds = PED.pedidos || [];
    const curso = peds.filter((p) => p.estado === 'Pedido' || p.estado === 'A preparar');
    const fechados = peds.filter((p) => p.estado === 'Entregue' || p.estado === 'Cancelado')
      .sort((a, b) => String(b.entregue_em || b.cancelado_em || b.pedido_em).localeCompare(String(a.entregue_em || a.cancelado_em || a.pedido_em))).slice(0, 12);
    const pin = document.getElementById('arm-pin');
    pin.hidden = !curso.length; pin.textContent = curso.length;
    pin.title = curso.length ? curso.length + (curso.length === 1 ? ' pedido em curso' : ' pedidos em curso') : '';

    const linhas = (p, entregue) => (p.linhas || []).map((l) => {
      if (!entregue) return `${fq(l.qty_pedida)} ${esc(un(l.unidade))} · ${esc(l.artigo)}`;
      const e = l.qty_entregue == null ? 0 : +l.qty_entregue;
      return `${fq(e)} ${esc(un(l.unidade))} · ${esc(l.artigo)}` + (e !== +l.qty_pedida ? ` <small class="${e < +l.qty_pedida ? 'falta' : ''}">(pedido ${fq(l.qty_pedida)})</small>` : '');
    }).join('<br>');

    document.getElementById('arm-curso').innerHTML = !curso.length ? '' : '<p class="arm-sec" style="margin-top:14px">Em curso</p>' + curso.map((p) => {
      const c = CHIP[p.estado] || ['', p.estado];
      return `<div class="arm-ped${p.estado === 'A preparar' ? ' prep' : ''}">
        <div class="top"><span class="num">${esc(p.numero)}</span>${p.urgente ? '<span class="arm-chip urg">Urgente</span>' : ''}
          <span class="arm-chip ${c[0]}">${c[1]}</span><span>${ha(p.pedido_em)} · ${esc(p.pedido_por || '')}</span></div>
        <div class="its">${linhas(p, false)}</div>${p.nota ? `<div class="nota">«${esc(p.nota)}»</div>` : ''}
        ${p.estado === 'A preparar' && p.preparar_por ? `<div class="quem">${esc(p.preparar_por)} começou a preparar às ${hm(p.preparar_em)}.</div>` : ''}
        ${p.estado === 'Pedido' ? `<div style="margin-top:4px"><button type="button" class="arm-lnk red" data-cancelar="${p.id}">Cancelar pedido</button></div>` : ''}</div>`;
    }).join('');

    document.getElementById('arm-hoje').innerHTML = !fechados.length ? '' : '<p class="arm-sec">Hoje e ontem</p>' + fechados.map((p) => {
      const c = CHIP[p.estado] || ['', p.estado];
      const ent = p.estado === 'Entregue';
      const dia = (ts) => (String(ts || '').slice(0, 10) === PED.hoje ? '' : 'ontem ');
      return `<div class="arm-ped">
        <div class="top"><span class="num">${esc(p.numero)}</span><span class="arm-chip ${c[0]}">${c[1]}</span>
          <span>${ent ? dia(p.entregue_em) + 'às ' + hm(p.entregue_em) : dia(p.cancelado_em) + 'às ' + hm(p.cancelado_em)}</span></div>
        <div class="its">${linhas(p, ent)}</div>
        ${ent ? `<div class="quem">Entregue a <b>${esc(p.entregue_a || '—')}</b> por ${esc(p.entregue_por || '—')}.</div>${p.nota_entrega ? `<div class="nota">«${esc(p.nota_entrega)}»</div>` : ''}`
              : `<div class="quem">${esc(p.motivo_cancel || 'Cancelado')}${p.cancelado_por ? ' · ' + esc(p.cancelado_por) : ''}</div>`}</div>`;
    }).join('');
  }

  function tile(p) {
    const q = CART[p.id] || 0;
    const sub = esc(un(p.unidade) || 'unidade') + (p.sem_stock ? ' · <span class="sem">sem stock registado</span>' : '');
    return `<div role="button" tabindex="0" class="arm-p${q ? ' sel' : ''}" data-add="${p.id}" aria-label="${esc(p.artigo)}: juntar 1">
      <span class="n">${esc(p.artigo)}</span><span class="e">${sub}</span>
      ${q ? `<span class="q">${fq(q)}</span><button type="button" class="menos" data-rem="${p.id}" aria-label="Tirar 1 de ${esc(p.artigo)}">−</button>` : ''}</div>`;
  }
  function desenharProdutos() {
    if (!P) return;
    const el = document.getElementById('arm-prods');
    const prods = P.produtos || [];
    if (!prods.length) { el.innerHTML = '<p class="arm-vazio">Não há artigos disponíveis para pedir.</p>'; return; }
    const termo = norm(document.getElementById('arm-busca').value.trim());
    if (termo) {
      const palavras = termo.split(/\s+/);
      const res = prods.filter((p) => { const a = norm(p.artigo + ' ' + (p.categoria || '')); return palavras.every((w) => a.includes(w)); });
      el.innerHTML = !res.length ? '<p class="arm-vazio">Nenhum artigo encontrado. Experimenta outra palavra.</p>'
        : `<p class="arm-sec" style="margin-top:12px">${res.length === 1 ? '1 artigo' : res.length + ' artigos'}</p><div class="arm-grid">${res.slice(0, 60).map(tile).join('')}</div>`;
      return;
    }
    const freq = (P.frequentes || []).map(prod).filter(Boolean);
    const cats = [];
    prods.forEach((p) => { const c = p.categoria || 'Outros'; if (!cats.includes(c)) cats.push(c); });
    cats.sort((a, b) => (a === 'Outros') - (b === 'Outros') || a.localeCompare(b, 'pt'));
    el.innerHTML = (freq.length ? `<p class="arm-sec" style="margin-top:12px">Mais pedidos</p><div class="arm-grid">${freq.map(tile).join('')}</div>` : '') +
      `<p class="arm-sec">Todos os artigos</p>` +
      cats.map((c) => {
        const lst = prods.filter((p) => (p.categoria || 'Outros') === c);
        const noCarrinho = lst.reduce((n, p) => n + (CART[p.id] ? 1 : 0), 0);
        return `<details class="arm-cat" data-cat="${esc(c)}"${ABERTAS[c] ? ' open' : ''}><summary>${esc(c)}${noCarrinho ? ` <b class="n">${noCarrinho}</b>` : ''}<small>${lst.length}</small></summary>
          <div class="arm-grid">${lst.map(tile).join('')}</div></details>`;
      }).join('');
  }

  function desenharCarrinho() {
    const el = document.getElementById('arm-cart');
    const foco = document.activeElement;
    if (foco && el.contains(foco) && foco.tagName === 'INPUT' && foco.dataset.qin) { desenharBarra(); return; }
    const ids = Object.keys(CART).filter((k) => CART[k] > 0 && prod(k));
    const notaEl = document.getElementById('arm-nota');
    const notaAntes = (notaEl || {}).value || '';
    const focoNota = notaEl && document.activeElement === notaEl ? [notaEl.selectionStart, notaEl.selectionEnd] : null;
    el.innerHTML = !ids.length ? '' : `<div class="arm-cart" id="arm-cart-box">
        <h4>O teu pedido · ${ids.length === 1 ? '1 artigo' : ids.length + ' artigos'}</h4>
        ${ids.map((id) => { const p = prod(id); return `<div class="arm-cl"><div class="nm">${esc(p.artigo)}<small>${esc(un(p.unidade) || 'unidade')}${p.sem_stock ? ' · sem stock registado' : ''}</small></div>
          <div class="arm-st"><button type="button" data-q="${id}:-1" aria-label="Menos">−</button>
          <input type="number" min="0" max="200" step="1" inputmode="numeric" data-qin="${id}" value="${CART[id]}" aria-label="Quantidade de ${esc(p.artigo)}" />
          <button type="button" data-q="${id}:1" aria-label="Mais">+</button></div></div>`; }).join('')}
        <div class="arm-ops"><button type="button" class="arm-urg${URG ? ' on' : ''}" id="arm-urg">${URG ? '⚡ Urgente' : 'Marcar como urgente'}</button>
          <input type="text" id="arm-nota" maxlength="200" placeholder="Nota para o Armazém (opcional)" value="${esc(notaAntes)}" /></div>
        <button type="button" class="arm-btn full" id="arm-enviar"${OCUPADO ? ' disabled' : ''}>${OCUPADO ? 'A enviar…' : 'Enviar pedido ao Armazém'}</button>
        <div style="text-align:center"><button type="button" class="arm-lnk" id="arm-limpar">Limpar pedido</button></div></div>`;
    if (focoNota) { const n = document.getElementById('arm-nota'); if (n) { n.focus({ preventScroll: true }); try { n.setSelectionRange(focoNota[0], focoNota[1]); } catch (e) {} } }
    observarCarrinho();
    desenharBarra();
  }

  // barra fixa em baixo: mostra o que já está no pedido enquanto se escolhe
  let carrinhoVisivel = false, obs = null;
  function observarCarrinho() {
    const box = document.getElementById('arm-cart-box');
    if (obs) obs.disconnect();
    carrinhoVisivel = false;
    if (!box || !('IntersectionObserver' in window)) return;
    obs = new IntersectionObserver((ent) => { carrinhoVisivel = ent.some((e) => e.isIntersecting); desenharBarra(); }, { threshold: 0.15 });
    obs.observe(box);
  }
  function desenharBarra() {
    const ids = Object.keys(CART).filter((k) => CART[k] > 0);
    const mostrar = ativo() && ids.length > 0 && !carrinhoVisivel;
    barra.classList.toggle('show', mostrar);
    sec.classList.toggle('com-barra', ativo() && ids.length > 0);
    if (mostrar) {
      const tot = ids.reduce((n, k) => n + CART[k], 0);
      document.getElementById('arm-barra-txt').textContent = (ids.length === 1 ? '1 artigo' : ids.length + ' artigos') + ' · ' + fq(tot) + (tot === 1 ? ' unidade' : ' unidades');
    }
  }

  function desenharTudo() { desenharProdutos(); desenharCarrinho(); }

  // ── ações ──
  function mudar(id, delta) {
    const p = prod(id); if (!p) return;
    const q = Math.min(200, Math.max(0, (CART[id] || 0) + delta));
    if (q) CART[id] = q; else delete CART[id];
    desenharTudo();
  }

  async function enviar() {
    const q = quem(); if (!q) return;
    const linhas = Object.keys(CART).filter((k) => CART[k] > 0 && prod(k)).map((k) => ({ produto_id: +k, qty: Math.round(CART[k]) }));
    if (!linhas.length || OCUPADO) return;
    OCUPADO = true; desenharCarrinho();
    const nota = ((document.getElementById('arm-nota') || {}).value || '').trim();
    const { data, error } = await supabaseClient.rpc('armazem_pedir', { p_linhas: linhas, p_urgente: URG, p_nota: nota || null, p_quem: q });
    OCUPADO = false;
    if (error) { desenharCarrinho(); aviso('Não foi possível enviar', erroTxt(error), { aviso: true }); carregarProdutos(true); return; }
    CART = {}; URG = false; const n = document.getElementById('arm-nota'); if (n) n.value = '';
    document.getElementById('arm-busca').value = '';
    desenharTudo();
    aviso('Pedido enviado', 'O Armazém já recebeu o pedido ' + ((data && data.numero) || '') + '. Acompanha aqui o estado: em preparação e entregue.',
      { aoFechar: () => sec.scrollIntoView({ behavior: 'smooth', block: 'start' }) });
    await carregarPedidos();
    carregarProdutos(true);
  }

  async function cancelar(id) {
    const p = ((PED && PED.pedidos) || []).find((x) => String(x.id) === String(id)); if (!p) return;
    if (!confirm('Cancelar o pedido ' + p.numero + '?')) return;
    const { error } = await supabaseClient.rpc('armazem_pedido_cancelar', { p_id: +id, p_motivo: 'Cancelado por quem pediu', p_quem: quemEl.value.trim() || null });
    if (error) aviso('Não foi possível cancelar', erroTxt(error), { aviso: true });
    await carregarPedidos();
  }

  sec.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-rem],[data-add],[data-q],[data-cancelar],#arm-urg,#arm-enviar,#arm-limpar');
    if (!t) return;
    if (t.dataset.rem) { ev.stopPropagation(); mudar(t.dataset.rem, -1); }
    else if (t.dataset.add) mudar(t.dataset.add, 1);
    else if (t.dataset.q) { const [id, s] = t.dataset.q.split(':'); mudar(id, +s); }
    else if (t.dataset.cancelar) cancelar(t.dataset.cancelar);
    else if (t.id === 'arm-urg') { URG = !URG; desenharCarrinho(); }
    else if (t.id === 'arm-enviar') enviar();
    else if (t.id === 'arm-limpar') { if (confirm('Limpar o pedido?')) { CART = {}; URG = false; desenharTudo(); } }
  });
  sec.addEventListener('keydown', (ev) => {
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.dataset && ev.target.dataset.add) { ev.preventDefault(); mudar(ev.target.dataset.add, 1); }
  });
  sec.addEventListener('toggle', (ev) => {
    const d = ev.target; if (d && d.dataset && d.dataset.cat) ABERTAS[d.dataset.cat] = d.open;
  }, true);
  sec.addEventListener('input', (ev) => {
    if (ev.target.id === 'arm-busca') { desenharProdutos(); return; }
    const id = ev.target.dataset && ev.target.dataset.qin; if (!id) return;
    const v = Math.floor(+ev.target.value);
    if (ev.target.value !== '' && v > 0) { CART[id] = Math.min(200, v); desenharProdutos(); desenharBarra(); }
  });
  sec.addEventListener('focusout', (ev) => {
    const id = ev.target.dataset && ev.target.dataset.qin; if (!id) return;
    const v = Math.floor(+ev.target.value);
    if (ev.target.value !== '' && v > 0) { ev.target.value = CART[id]; return; } // só acerta o número, sem redesenhar (não tira o foco do campo seguinte)
    delete CART[id];
    setTimeout(desenharTudo, 120);
  });
  barra.querySelector('#arm-barra-ir').addEventListener('click', () => {
    const box = document.getElementById('arm-cart-box'); if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // ── atualização: só com o separador aberto (20 s); os artigos a cada 10 min ──
  let ultimo = 0;
  async function ciclo(forcar) {
    if (document.hidden) return;
    if (!forcar && !ativo()) return;
    if (!forcar && Date.now() - ultimo < 20000 - 500) return;
    ultimo = Date.now();
    try { await carregarPedidos(); if (ativo()) await carregarProdutos(false); } catch (e) {}
  }
  setInterval(() => ciclo(false), 5000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ativo()) ciclo(true); });
  btn.addEventListener('click', () => { setTimeout(() => { ciclo(true); desenharBarra(); }, 0); });
  tabs.addEventListener('click', () => setTimeout(desenharBarra, 0));
  ajustarColunas();
  (async function arrancar() {
    try {
      const { data } = await supabaseClient.auth.getSession();
      if (data && data.session) {
        ultimo = Date.now();
        const ok = await carregarPedidos();
        if (ok && location.hash === '#pedir-armazem') btn.click();
      }
    } catch (e) {}
  })();
  window.ArmazemPedir = { recarregar: () => ciclo(true) };
})();

// ============================================================
// RETIRADA DO ARMAZÉM (contingência) — mesmo formato do «Pedir ao Armazém»
// ============================================================
// Para quando o Armazém não está presente: o PSE vai buscar os artigos e regista
// aqui o que retirou (vários artigos de uma vez). O stock é descontado logo e
// fica no Histórico como retirada de contingência, em nome de quem retirou.
(function () {
  const sec = document.getElementById('panel-ret');
  const tabs = document.querySelector('.reg-tabs');
  if (!sec || !tabs || document.getElementById('ctg-prods')) return;

  const st = document.createElement('style');
  st.textContent = '#panel-ret.com-barra{padding-bottom:74px}.ctg-aviso{background:#fff7e6;border:1px solid #f0d9a8;border-radius:10px;padding:11px 13px;font-size:13.5px;line-height:1.45;color:#6b4a00;margin:0 0 14px}' +
    '.ctg-rec{display:flex;gap:10px;flex-wrap:wrap;align-items:baseline;padding:8px 0;border-bottom:1px dashed var(--color-border);font-size:13.5px}.ctg-rec:last-child{border-bottom:none}' +
    '.ctg-rec .h{font-family:var(--font-mono,monospace);color:var(--color-text-muted);font-size:12.5px}.ctg-rec .p{font-weight:600;flex:1;min-width:150px}.ctg-rec .q{color:var(--color-text-muted);font-size:12.5px;width:100%}';
  document.head.appendChild(st);

  sec.innerHTML = `<div class="reg-card">
      <p class="ctg-aviso">📦 Usa esta opção só em <b>contingência</b>, quando tiveres de ir tu buscar os produtos ao armazém. O que registares é descontado do stock e fica no histórico do Armazém.</p>
      <div class="arm-quem"><label for="ctg-quem">Retirado por <span class="obrig">*</span></label>
        <input type="text" id="ctg-quem" placeholder="Primeiro e último nome" autocomplete="off" maxlength="60" data-ux-off="1" /></div>
      <p class="arm-sec">Retirar do Armazém</p>
      <div class="arm-busca"><input type="search" id="ctg-busca" placeholder="Procurar artigo…" autocomplete="off" aria-label="Procurar artigo" /></div>
      <p class="arm-dica">Toca em cada artigo que retiraste (cada toque soma 1). Podes registar vários artigos de uma vez.</p>
      <div id="ctg-prods"><p class="arm-vazio">A carregar artigos…</p></div>
      <div id="ctg-cart"></div>
      <p class="arm-sec">Retiradas de contingência · últimos 7 dias</p>
      <div id="ctg-recentes"><p class="arm-vazio">—</p></div>
    </div>`;
  const barra = document.createElement('div');
  barra.className = 'arm-barra'; barra.id = 'ctg-barra';
  barra.innerHTML = '<div class="in"><span class="txt" id="ctg-barra-txt"></span><button type="button" class="arm-btn" id="ctg-barra-ir">Rever e registar</button></div>';
  document.body.appendChild(barra);

  let P = null, CART = {}, OCUPADO = false, ABERTAS = {}, T_PROD = 0;
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fq = (n) => Number(n).toLocaleString('pt-PT', { maximumFractionDigits: 2 });
  const un = (u) => (u ? String(u).toLowerCase().replace(/\s+/g, ' ').replace(/\.$/, '') : '');
  const norm = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const ler = (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const aviso = (t, x, o) => (typeof window.showOk === 'function' ? window.showOk(t, x, o) : alert(t + (x ? '\n\n' + x : '')));
  const erroTxt = (e) => ((e && e.message) || 'Tenta novamente.').replace(/^MOTIVO:\s*/, '');
  const prod = (id) => ((P && P.produtos) || []).find((x) => String(x.id) === String(id));
  const maxDe = (p) => Math.min(100, Math.floor(Number(p.qty_stock) || 0));
  const ativo = () => sec.classList.contains('active');

  // o nome é o mesmo nos dois separadores do Armazém
  const quemEl = sec.querySelector('#ctg-quem');
  quemEl.value = ler('arm.quem') || ler('coz.quem');
  quemEl.addEventListener('input', () => {
    quemEl.classList.remove('campo-erro'); guardar('arm.quem', quemEl.value.trim());
    const o = document.getElementById('arm-quem'); if (o) o.value = quemEl.value;
  });
  const outro = document.getElementById('arm-quem');
  if (outro) outro.addEventListener('input', () => { quemEl.value = outro.value; });

  async function carregarProdutos(forcar) {
    if (!window.supabaseClient) return;
    if (!forcar && P && Date.now() - T_PROD < 60000) return;
    const { data, error } = await supabaseClient.rpc('listar_contingencia_produtos');
    if (error || !data) { if (!P) document.getElementById('ctg-prods').innerHTML = '<p class="arm-vazio">Sem acesso aos artigos do armazém. Tenta de novo daqui a pouco.</p>'; return; }
    P = data; T_PROD = Date.now();
    Object.keys(CART).forEach((k) => { const p = prod(k); if (!p) delete CART[k]; else if (CART[k] > maxDe(p)) CART[k] = maxDe(p); if (!CART[k]) delete CART[k]; });
    desenharTudo();
  }
  async function carregarRecentes() {
    const el = document.getElementById('ctg-recentes');
    const { data, error } = await supabaseClient.rpc('contingencia_recentes', { p_dias: 7 });
    if (error) { el.innerHTML = '<p class="arm-vazio">Não foi possível carregar.</p>'; return; }
    if (!data || !data.length) { el.innerHTML = '<p class="arm-vazio">Sem retiradas nos últimos 7 dias.</p>'; return; }
    el.innerHTML = data.map((r) => {
      const d = new Date(r.ts);
      const q = d.toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
      return `<div class="ctg-rec"><span class="h">${q}</span><span class="p">${fq(Math.abs(r.qty))} ${esc(un(r.unidade))} · ${esc(r.artigo)}</span>
        <span class="q">${esc(r.utilizador || '')}${r.obs ? ' — ' + esc(r.obs) : ''}</span></div>`;
    }).join('');
  }

  function tile(p) {
    const q = CART[p.id] || 0, mx = maxDe(p);
    return `<div role="button" tabindex="0" class="arm-p${q ? ' sel' : ''}" data-add="${p.id}" aria-label="${esc(p.artigo)}: retirar mais 1">
      <span class="n">${esc(p.artigo)}</span><span class="e">${esc(un(p.unidade) || 'unidade')} · há ${fq(p.qty_stock)}${q >= mx ? ' <span class="sem">(máx.)</span>' : ''}</span>
      ${q ? `<span class="q">${fq(q)}</span><button type="button" class="menos" data-rem="${p.id}" aria-label="Tirar 1 de ${esc(p.artigo)}">−</button>` : ''}</div>`;
  }
  function desenharProdutos() {
    if (!P) return;
    const el = document.getElementById('ctg-prods');
    const prods = P.produtos || [];
    if (!prods.length) { el.innerHTML = '<p class="arm-vazio">Não há artigos com stock no armazém.</p>'; return; }
    const termo = norm(document.getElementById('ctg-busca').value.trim());
    if (termo) {
      const palavras = termo.split(/\s+/);
      const res = prods.filter((p) => { const a = norm(p.artigo + ' ' + (p.categoria || '')); return palavras.every((w) => a.includes(w)); });
      el.innerHTML = !res.length ? '<p class="arm-vazio">Nenhum artigo encontrado. Experimenta outra palavra.</p>'
        : `<p class="arm-sec" style="margin-top:12px">${res.length === 1 ? '1 artigo' : res.length + ' artigos'}</p><div class="arm-grid">${res.slice(0, 60).map(tile).join('')}</div>`;
      return;
    }
    const freq = (P.frequentes || []).map(prod).filter(Boolean);
    const cats = [];
    prods.forEach((p) => { const c = p.categoria || 'Outros'; if (!cats.includes(c)) cats.push(c); });
    cats.sort((a, b) => (a === 'Outros') - (b === 'Outros') || a.localeCompare(b, 'pt'));
    el.innerHTML = (freq.length ? `<p class="arm-sec" style="margin-top:12px">Mais pedidos</p><div class="arm-grid">${freq.map(tile).join('')}</div>` : '') +
      `<p class="arm-sec">Todos os artigos</p>` +
      cats.map((c) => {
        const lst = prods.filter((p) => (p.categoria || 'Outros') === c);
        const n = lst.reduce((k, p) => k + (CART[p.id] ? 1 : 0), 0);
        return `<details class="arm-cat" data-cat="${esc(c)}"${ABERTAS[c] ? ' open' : ''}><summary>${esc(c)}${n ? ` <b class="n">${n}</b>` : ''}<small>${lst.length}</small></summary>
          <div class="arm-grid">${lst.map(tile).join('')}</div></details>`;
      }).join('');
  }
  function desenharCarrinho() {
    const el = document.getElementById('ctg-cart');
    const foco = document.activeElement;
    if (foco && el.contains(foco) && foco.tagName === 'INPUT' && foco.dataset.qin) { desenharBarra(); return; }
    const ids = Object.keys(CART).filter((k) => CART[k] > 0 && prod(k));
    const obsEl = document.getElementById('ctg-obs');
    const obsAntes = (obsEl || {}).value || '';
    const focoObs = obsEl && document.activeElement === obsEl ? [obsEl.selectionStart, obsEl.selectionEnd] : null;
    el.innerHTML = !ids.length ? '' : `<div class="arm-cart" id="ctg-cart-box">
        <h4>O que retiraste · ${ids.length === 1 ? '1 artigo' : ids.length + ' artigos'}</h4>
        ${ids.map((id) => { const p = prod(id); return `<div class="arm-cl"><div class="nm">${esc(p.artigo)}<small>${esc(un(p.unidade) || 'unidade')} · há ${fq(p.qty_stock)}, ficam ${fq(Number(p.qty_stock) - CART[id])}</small></div>
          <div class="arm-st"><button type="button" data-q="${id}:-1" aria-label="Menos">−</button>
          <input type="number" min="0" max="${maxDe(p)}" step="1" inputmode="numeric" data-qin="${id}" value="${CART[id]}" aria-label="Quantidade de ${esc(p.artigo)}" />
          <button type="button" data-q="${id}:1" aria-label="Mais">+</button></div></div>`; }).join('')}
        <div class="arm-ops"><input type="text" id="ctg-obs" maxlength="200" placeholder="Motivo (opcional). Ex.: fim de stock no buffet" value="${esc(obsAntes)}" /></div>
        <button type="button" class="arm-btn full" id="ctg-enviar"${OCUPADO ? ' disabled' : ''}>${OCUPADO ? 'A registar…' : 'Registar retirada'}</button>
        <div style="text-align:center"><button type="button" class="arm-lnk" id="ctg-limpar">Limpar</button></div></div>`;
    if (focoObs) { const n = document.getElementById('ctg-obs'); if (n) { n.focus({ preventScroll: true }); try { n.setSelectionRange(focoObs[0], focoObs[1]); } catch (e) {} } }
    observar(); desenharBarra();
  }
  let visivel = false, obs = null;
  function observar() {
    const box = document.getElementById('ctg-cart-box');
    if (obs) obs.disconnect();
    visivel = false;
    if (!box || !('IntersectionObserver' in window)) return;
    obs = new IntersectionObserver((ent) => { visivel = ent.some((e) => e.isIntersecting); desenharBarra(); }, { threshold: 0.15 });
    obs.observe(box);
  }
  function desenharBarra() {
    const ids = Object.keys(CART).filter((k) => CART[k] > 0);
    const mostrar = ativo() && ids.length > 0 && !visivel;
    barra.classList.toggle('show', mostrar);
    sec.classList.toggle('com-barra', ativo() && ids.length > 0);
    if (mostrar) {
      const tot = ids.reduce((n, k) => n + CART[k], 0);
      document.getElementById('ctg-barra-txt').textContent = (ids.length === 1 ? '1 artigo' : ids.length + ' artigos') + ' · ' + fq(tot) + (tot === 1 ? ' unidade' : ' unidades');
    }
  }
  function desenharTudo() { desenharProdutos(); desenharCarrinho(); }

  function mudar(id, delta) {
    const p = prod(id); if (!p) return;
    const q = Math.min(maxDe(p), Math.max(0, (CART[id] || 0) + delta));
    if (q) CART[id] = q; else delete CART[id];
    desenharTudo();
  }

  async function enviar() {
    if (OCUPADO) return;
    const quem = quemEl.value.trim().replace(/\s+/g, ' ');
    if (quem.split(' ').filter(Boolean).length < 2) {
      quemEl.classList.add('campo-erro');
      aviso('Quem retirou?', 'Indica o primeiro e o último nome de quem está a retirar os produtos.', { aviso: true, aoFechar: () => { quemEl.scrollIntoView({ behavior: 'smooth', block: 'center' }); quemEl.focus(); } });
      return;
    }
    const ids = Object.keys(CART).filter((k) => CART[k] > 0 && prod(k));
    if (!ids.length) return;
    const resumo = ids.map((k) => { const p = prod(k); return '• ' + fq(CART[k]) + ' ' + un(p.unidade) + ' de ' + p.artigo; }).join('\n');
    if (!confirm('Confirmas a retirada?\n\n' + resumo + '\n\nRetirado por: ' + quem + '\n\nO stock do armazém é descontado já.')) return;
    OCUPADO = true; desenharCarrinho();
    const motivo = ((document.getElementById('ctg-obs') || {}).value || '').trim();
    const { data, error } = await supabaseClient.rpc('retirada_contingencia_lote', {
      p_linhas: ids.map((k) => ({ produto_id: +k, qty: Math.round(CART[k]) })), p_quem: quem, p_obs: motivo || null });
    OCUPADO = false;
    if (error) { desenharCarrinho(); aviso('Não foi possível registar', erroTxt(error), { aviso: true }); carregarProdutos(true); return; }
    const n = (data || []).length || ids.length;
    CART = {}; const o = document.getElementById('ctg-obs'); if (o) o.value = '';
    document.getElementById('ctg-busca').value = '';
    desenharTudo();
    aviso('Retirada registada', (n === 1 ? '1 artigo descontado' : n + ' artigos descontados') + ' do stock do armazém, em nome de ' + quem + '.',
      { aoFechar: () => document.getElementById('ctg-recentes').scrollIntoView({ behavior: 'smooth', block: 'center' }) });
    await carregarProdutos(true); carregarRecentes();
  }

  sec.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-rem],[data-add],[data-q],#ctg-enviar,#ctg-limpar');
    if (!t) return;
    if (t.dataset.rem) { ev.stopPropagation(); mudar(t.dataset.rem, -1); }
    else if (t.dataset.add) mudar(t.dataset.add, 1);
    else if (t.dataset.q) { const [id, s] = t.dataset.q.split(':'); mudar(id, +s); }
    else if (t.id === 'ctg-enviar') enviar();
    else if (t.id === 'ctg-limpar') { if (confirm('Limpar a lista?')) { CART = {}; desenharTudo(); } }
  });
  sec.addEventListener('keydown', (ev) => {
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.dataset && ev.target.dataset.add) { ev.preventDefault(); mudar(ev.target.dataset.add, 1); }
  });
  sec.addEventListener('toggle', (ev) => { const d = ev.target; if (d && d.dataset && d.dataset.cat) ABERTAS[d.dataset.cat] = d.open; }, true);
  sec.addEventListener('input', (ev) => {
    if (ev.target.id === 'ctg-busca') { desenharProdutos(); return; }
    const id = ev.target.dataset && ev.target.dataset.qin; if (!id) return;
    const p = prod(id), v = Math.floor(+ev.target.value);
    if (p && ev.target.value !== '' && v > 0) { CART[id] = Math.min(maxDe(p), v); desenharProdutos(); desenharBarra(); }
  });
  sec.addEventListener('focusout', (ev) => {
    const id = ev.target.dataset && ev.target.dataset.qin; if (!id) return;
    const v = Math.floor(+ev.target.value);
    if (ev.target.value !== '' && v > 0 && CART[id]) { ev.target.value = CART[id]; setTimeout(desenharCarrinho, 120); return; }
    delete CART[id]; setTimeout(desenharTudo, 120);
  });
  barra.querySelector('#ctg-barra-ir').addEventListener('click', () => {
    const box = document.getElementById('ctg-cart-box'); if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // carrega ao abrir o separador (e ao voltar à página), não em segundo plano
  let jaRec = false;
  async function abrir(forcar) {
    if (!ativo() || document.hidden) return;
    try { await carregarProdutos(forcar); if (!jaRec || forcar) { jaRec = true; await carregarRecentes(); } } catch (e) {}
  }
  tabs.addEventListener('click', () => setTimeout(() => { desenharBarra(); abrir(false); }, 0));
  window.addEventListener('hashchange', () => setTimeout(() => { desenharBarra(); abrir(false); }, 0));
  document.addEventListener('visibilitychange', () => abrir(false));
  (async function arrancar() {
    try { const { data } = await supabaseClient.auth.getSession(); if (data && data.session) setTimeout(() => abrir(false), 300); } catch (e) {}
  })();
  window.ArmazemRetirar = { recarregar: () => abrir(true) };
})();
