// ============================================================
// PEDIDOS À COZINHA — separador partilhado pelos ecrãs de Registo
// (Portal, Portal PSE e app de Registos do telemóvel)
// ============================================================
// Acrescenta o separador «Cozinha» aos registos: o PSE pede (um toque = uma
// embalagem), acompanha o estado e confirma a receção. As quantidades que
// contam para a listagem mensal são as confirmadas aqui.
// Tem de ser carregado depois do supabaseClient.js e antes do script da página.
(function () {
  const tabs = document.querySelector('.reg-tabs');
  const main = document.querySelector('.reg-main') || document.querySelector('main');
  if (!tabs || !main || document.getElementById('panel-coz')) return;

  const CSS = `
  .reg-tabs.coz-n3{grid-template-columns:repeat(3,1fr)!important}
  .reg-tabs.coz-n4{grid-template-columns:repeat(4,1fr)!important}
  @media (max-width:560px){.reg-tabs.coz-n4{grid-template-columns:1fr 1fr!important}}
  .reg-tab .coz-pin{display:inline-block;min-width:19px;height:19px;line-height:19px;border-radius:10px;background:#c0392b;color:#fff;
    font-size:11.5px;font-weight:700;margin-left:6px;padding:0 5px;vertical-align:1px}
  .reg-tab .coz-pin[hidden]{display:none}
  .coz-sec{font-size:12.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--color-text-muted);margin:22px 0 10px}
  .coz-sec:first-child{margin-top:0}
  .coz-quem{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:16px}
  .coz-quem label{font-size:13px;font-weight:600;color:var(--color-text-muted)}
  .coz-quem input{flex:1;min-width:160px;height:44px;padding:0 12px;border:1px solid var(--color-border);border-radius:8px;
    background:var(--color-bg);font-size:15px;color:var(--color-text);font-family:inherit}
  .coz-quem input.campo-erro{border-color:#b3261e;box-shadow:0 0 0 3px rgba(179,38,30,.14)}
  .coz-cat{font-size:12px;font-weight:600;color:var(--color-text-muted);margin:14px 0 6px}
  .coz-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:9px}
  .coz-p{position:relative;display:flex;flex-direction:column;justify-content:space-between;gap:6px;min-height:86px;padding:11px 12px;
    border:1.5px solid var(--color-border);border-radius:12px;background:var(--color-surface);text-align:left;cursor:pointer;
    font-family:inherit;color:var(--color-text);transition:transform .06s,border-color .12s,background .12s;-webkit-tap-highlight-color:transparent;user-select:none}
  .coz-p:active{transform:scale(.97)}
  .coz-p .n{font-size:14.5px;font-weight:700;line-height:1.2}
  .coz-p .e{font-size:12px;color:var(--color-text-muted)}
  .coz-p.sel{border-color:var(--color-primary);background:var(--color-primary-tint)}
  .coz-p .q{position:absolute;top:8px;right:8px;min-width:30px;height:26px;line-height:26px;padding:0 7px;border-radius:13px;
    background:var(--color-primary);color:#fff;font-weight:700;font-size:13.5px;text-align:center}
  .coz-p .menos{position:absolute;bottom:7px;right:7px;width:34px;height:34px;border-radius:50%;border:1.5px solid var(--color-primary);
    background:var(--color-surface);color:var(--color-primary);font-size:20px;font-weight:700;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center}
  .coz-p.ind{opacity:.5;cursor:not-allowed;background:var(--color-bg)}
  .coz-p.ind .e{color:#b3261e;font-weight:600}
  .coz-cart{margin-top:16px;border:2px solid var(--color-primary);border-radius:12px;padding:14px;background:var(--color-primary-tint)}
  .coz-cart .lin{display:flex;justify-content:space-between;gap:10px;font-size:14.5px;padding:3px 0}
  .coz-cart .lin b{font-family:var(--font-mono,monospace)}
  .coz-cart .ops{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:12px}
  .coz-cart .ops input[type=text]{flex:1;min-width:150px;height:42px;padding:0 11px;border:1px solid var(--color-border);border-radius:8px;font-size:15px;font-family:inherit;background:#fff}
  .coz-urg{display:inline-flex;align-items:center;gap:7px;height:42px;padding:0 13px;border:1.5px solid var(--color-border);border-radius:8px;background:#fff;
    font-size:14px;font-weight:600;cursor:pointer;color:var(--color-text);font-family:inherit}
  .coz-urg.on{border-color:#c0392b;background:#fdecea;color:#b3261e}
  .coz-btn{border:none;border-radius:10px;padding:13px 18px;font-size:15.5px;font-weight:700;cursor:pointer;background:var(--color-primary);color:#fff;font-family:inherit}
  .coz-btn:disabled{opacity:.55;cursor:default}
  .coz-btn.full{width:100%;margin-top:12px}
  .coz-btn.verde{background:#1b7a4b}
  .coz-lnk{border:none;background:none;color:var(--color-primary);font-weight:600;font-size:13.5px;cursor:pointer;padding:6px 4px;font-family:inherit;text-decoration:underline}
  .coz-lnk.red{color:#b3261e}
  .coz-ped{border:1px solid var(--color-border);border-radius:12px;padding:12px 14px;margin-bottom:9px;background:var(--color-surface)}
  .coz-ped.ent{border:2px solid #1b7a4b;background:#f1faf5}
  .coz-ped .top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:13px;color:var(--color-text-muted)}
  .coz-ped .num{font-family:var(--font-mono,monospace);font-weight:700;color:var(--color-text)}
  .coz-chip{display:inline-block;padding:2px 9px;border-radius:10px;font-size:11.5px;font-weight:700;background:#e8edf5;color:#34507e}
  .coz-chip.Aceite{background:#fff3d6;color:#8a5a00}.coz-chip.Pronto{background:#e3f0ff;color:#0b57a4}
  .coz-chip.Entregue{background:#d9f2e3;color:#14633c}.coz-chip.Recebido{background:#e9f5ee;color:#1b7a4b}
  .coz-chip.Cancelado{background:#f3e3e1;color:#8c2a22}.coz-chip.urg{background:#c0392b;color:#fff}
  .coz-ped .its{margin:8px 0 2px;font-size:14.5px;line-height:1.6}
  .coz-ped .its small{color:var(--color-text-muted)}
  .coz-ped .nota{font-size:13px;color:var(--color-text-muted);font-style:italic;margin-top:4px}
  .coz-ped .acs{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px}
  .coz-rl{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px dashed var(--color-border)}
  .coz-rl:last-of-type{border-bottom:none}
  .coz-rl .nm{font-size:14.5px;font-weight:600}
  .coz-rl .nm small{display:block;font-weight:400;color:var(--color-text-muted);font-size:12px}
  .coz-st{display:flex;align-items:center;gap:6px}
  .coz-st button{width:40px;height:40px;border-radius:9px;border:1px solid var(--color-border);background:#fff;font-size:20px;font-weight:700;cursor:pointer;color:var(--color-text)}
  .coz-st input{width:74px;height:40px;text-align:center;border:1px solid var(--color-border);border-radius:9px;font-size:16px;font-weight:700;
    font-family:var(--font-mono,monospace);background:#fff;color:var(--color-text)}
  .coz-vazio{font-size:13.5px;color:var(--color-text-muted);margin:0}
  `;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  const btn = document.createElement('button');
  btn.className = 'reg-tab'; btn.dataset.panel = 'panel-coz'; btn.hidden = true;
  btn.innerHTML = 'Cozinha<span class="coz-pin" id="coz-pin" hidden></span>';
  tabs.appendChild(btn);

  const sec = document.createElement('section');
  sec.id = 'panel-coz'; sec.className = 'reg-panel';
  sec.innerHTML = `<div class="reg-card">
      <div class="coz-quem"><label for="coz-quem">O teu nome <span class="obrig">*</span></label>
        <input type="text" id="coz-quem" placeholder="Quem pede ou recebe" autocomplete="off" maxlength="60" /></div>
      <div id="coz-receber"></div>
      <p class="coz-sec">Pedir à cozinha</p>
      <div id="coz-prods"><p class="coz-vazio">A carregar…</p></div>
      <div id="coz-cart"></div>
      <div id="coz-curso"></div>
      <div id="coz-hoje"></div>
    </div>`;
  main.appendChild(sec);

  function ajustarColunas() {
    // com o separador «Pedir ao Armazém» carregado, é ele que acerta as colunas (5 separadores)
    if (typeof window.ajustarTabsRegisto === 'function') return window.ajustarTabsRegisto();
    const n = [...tabs.querySelectorAll('.reg-tab')].filter((t) => !t.hidden).length;
    tabs.classList.toggle('coz-n3', n === 3); tabs.classList.toggle('coz-n4', n >= 4);
  }

  // ── estado ──
  let E = null, DESVIO = 0, CART = {}, URG = false, OCUPADO = false, ABERTO = {}, REC = {};
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fq = (n) => Number(n).toLocaleString('pt-PT', { maximumFractionDigits: 2 });
  const hm = (ts) => ts ? new Date(ts).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }) : '—';
  const ha = (ts) => { const m = Math.max(0, Math.round((Date.now() + DESVIO - new Date(ts).getTime()) / 60000)); return m < 1 ? 'agora mesmo' : m < 60 ? 'há ' + m + ' min' : 'há ' + Math.floor(m / 60) + ' h ' + (m % 60) + ' min'; };
  const un = (l) => (l.unidade ? ' ' + String(l.unidade).toLowerCase().replace(/\.$/, '') : '');
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const ler = (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const aviso = (t, x, o) => (typeof window.showOk === 'function' ? window.showOk(t, x, o) : alert(t + (x ? '\n\n' + x : '')));
  const erroTxt = (e) => ((e && e.message) || 'Tenta novamente.').replace(/^MOTIVO:\s*/, '');

  const quemEl = sec.querySelector('#coz-quem');
  quemEl.value = ler('coz.quem');
  quemEl.addEventListener('input', () => { quemEl.classList.remove('campo-erro'); guardar('coz.quem', quemEl.value.trim()); });
  function quem() {
    const q = quemEl.value.trim();
    if (q.length < 2) {
      quemEl.classList.add('campo-erro');
      aviso('Falta o teu nome', 'Escreve o teu nome no cimo desta página. Fica guardado neste dispositivo.', { aviso: true, aoFechar: () => { quemEl.scrollIntoView({ behavior: 'smooth', block: 'center' }); quemEl.focus(); } });
      return null;
    }
    return q;
  }

  async function carregar() {
    if (!window.supabaseClient) return;
    const { data, error } = await supabaseClient.rpc('cozinha_estado');
    if (error || !data) return;
    E = data; DESVIO = new Date(data.agora).getTime() - Date.now();
    const usar = (E.produtos || []).length > 0 || (E.pedidos || []).some((p) => !['Recebido', 'Cancelado'].includes(p.estado));
    btn.hidden = !usar && !sec.classList.contains('active'); ajustarColunas();
    desenhar();
  }

  function desenhar() {
    if (!E) return;
    const peds = E.pedidos || [];
    const entregues = peds.filter((p) => p.estado === 'Entregue');
    const curso = peds.filter((p) => ['Pedido', 'Aceite', 'Pronto'].includes(p.estado));
    const hoje = peds.filter((p) => ['Recebido', 'Cancelado'].includes(p.estado) && p.dia === E.hoje);
    const pin = document.getElementById('coz-pin');
    pin.hidden = !entregues.length; pin.textContent = entregues.length;
    // não redesenhar enquanto alguém escreve numa quantidade
    const foco = document.activeElement;
    if (foco && sec.contains(foco) && foco.tagName === 'INPUT' && foco.id !== 'coz-quem') return;

    // 1 · por confirmar
    const cartaoRec = (p) => {
      const linhas = (p.linhas || []).map((l) => {
        const env = l.qty_enviada != null ? +l.qty_enviada : +l.qty_pedida;
        if (!(REC[p.id] && l.id in REC[p.id])) (REC[p.id] = REC[p.id] || {})[l.id] = env;
        const dif = env !== +l.qty_pedida;
        return `<div class="coz-rl"><div class="nm">${esc(l.produto)}<small>pedido ${fq(l.qty_pedida)}${dif ? ' · a cozinha enviou <b>' + fq(env) + '</b>' + (l.motivo_ajuste ? ' (' + esc(l.motivo_ajuste) + ')' : '') : ''}</small></div>
          <div class="coz-st"><button type="button" data-rec="${p.id}:${l.id}:-1" aria-label="Menos">−</button>
          <input type="number" min="0" step="1" inputmode="decimal" data-recin="${p.id}:${l.id}" value="${REC[p.id][l.id]}" aria-label="Quantidade recebida de ${esc(l.produto)}" />
          <button type="button" data-rec="${p.id}:${l.id}:1" aria-label="Mais">+</button></div></div>`;
      }).join('');
      return `<div class="coz-ped ent"><div class="top"><span class="num">${esc(p.numero)}</span>
          <span class="coz-chip ${esc(p.estado)}">${p.estado === 'Entregue' ? 'Entregue às ' + hm(p.entregue_em) : esc(p.estado)}</span>
          <span>pedido às ${hm(p.pedido_em)} por ${esc(p.pedido_por || '—')}</span></div>
        <div style="margin-top:8px">${linhas}</div>
        <button type="button" class="coz-btn verde full" data-confirmar="${p.id}">Confirmar receção</button></div>`;
    };
    const porConfirmar = entregues.concat(curso.filter((p) => ABERTO[p.id]));
    document.getElementById('coz-receber').innerHTML = porConfirmar.length
      ? `<p class="coz-sec">Chegou da cozinha · confirma o que recebeste</p>` + porConfirmar.map(cartaoRec).join('') : '';

    // 2 · produtos
    const prods = E.produtos || [];
    const emCurso = {};
    curso.concat(entregues).forEach((p) => (p.linhas || []).forEach((l) => { emCurso[l.produto_id] = (emCurso[l.produto_id] || 0) + +(l.qty_enviada != null ? l.qty_enviada : l.qty_pedida); }));
    const cats = [];
    prods.forEach((p) => { const c = p.categoria || 'Outros'; if (!cats.includes(c)) cats.push(c); });
    document.getElementById('coz-prods').innerHTML = !prods.length
      ? '<p class="coz-vazio">Ainda não há produtos disponíveis para pedir à cozinha.</p>'
      : cats.map((c) => (cats.length > 1 ? `<div class="coz-cat">${esc(c)}</div>` : '') + '<div class="coz-grid">' +
          prods.filter((p) => (p.categoria || 'Outros') === c).map((p) => {
            const q = CART[p.id] || 0, emb = +p.emb || 1;
            const sub = p.indisp ? 'Indisponível na cozinha' : (emb > 1 ? '+' + fq(emb) + ' por toque' : 'toca para pedir') + (emCurso[p.id] ? ' · ' + fq(emCurso[p.id]) + ' em curso' : '');
            return `<div role="button" tabindex="0" class="coz-p${q ? ' sel' : ''}${p.indisp ? ' ind' : ''}" data-add="${p.id}" aria-disabled="${p.indisp ? 'true' : 'false'}">
              <span class="n">${esc(p.nome)}</span><span class="e">${esc(sub)}</span>
              ${q ? `<span class="q">${fq(q)}</span><button type="button" class="menos" data-rem="${p.id}" aria-label="Menos">−</button>` : ''}</div>`;
          }).join('') + '</div>').join('');

    // 3 · carrinho
    const ids = Object.keys(CART).filter((k) => CART[k] > 0);
    const notaAntes = (document.getElementById('coz-nota') || {}).value || '';
    document.getElementById('coz-cart').innerHTML = !ids.length ? '' : `<div class="coz-cart">
        ${ids.map((id) => { const p = prods.find((x) => String(x.id) === id) || {}; return `<div class="lin"><span>${esc(p.nome || '?')}</span><b>${fq(CART[id])}${un(p)}</b></div>`; }).join('')}
        <div class="ops"><button type="button" class="coz-urg${URG ? ' on' : ''}" id="coz-urg">${URG ? '⚡ Urgente' : 'Marcar como urgente'}</button>
          <input type="text" id="coz-nota" maxlength="140" placeholder="Nota para a cozinha (opcional)" value="${esc(notaAntes)}" /></div>
        <button type="button" class="coz-btn full" id="coz-enviar"${OCUPADO ? ' disabled' : ''}>Enviar pedido à cozinha</button>
        <div style="text-align:center"><button type="button" class="coz-lnk" id="coz-limpar">Limpar</button></div></div>`;

    // 4 · em curso
    const resumoLinhas = (p) => (p.linhas || []).map((l) => {
      const env = l.qty_enviada != null ? +l.qty_enviada : null;
      return `${fq(env != null ? env : l.qty_pedida)}${un(l)} · ${esc(l.produto)}` + (env != null && env !== +l.qty_pedida ? ` <small>(pedido ${fq(l.qty_pedida)})</small>` : '');
    }).join('<br>');
    const outros = curso.filter((p) => !ABERTO[p.id]);
    document.getElementById('coz-curso').innerHTML = !outros.length ? '' : '<p class="coz-sec">Em curso</p>' + outros.map((p) => `<div class="coz-ped">
        <div class="top"><span class="num">${esc(p.numero)}</span>${p.urgente ? '<span class="coz-chip urg">Urgente</span>' : ''}
          <span class="coz-chip ${esc(p.estado)}">${p.estado === 'Pedido' ? 'À espera da cozinha' : p.estado === 'Aceite' ? 'Em preparação' : 'Pronto a entregar'}</span>
          <span>${ha(p.pedido_em)} · ${esc(p.pedido_por || '')}</span></div>
        <div class="its">${resumoLinhas(p)}</div>${p.nota ? `<div class="nota">«${esc(p.nota)}»</div>` : ''}
        <div class="acs"><button type="button" class="coz-lnk" data-abrir="${p.id}">Já recebi</button>
          ${p.estado === 'Pedido' ? `<button type="button" class="coz-lnk red" data-cancelar="${p.id}">Cancelar pedido</button>` : ''}</div></div>`).join('');

    // 5 · hoje
    document.getElementById('coz-hoje').innerHTML = !hoje.length ? '' : '<p class="coz-sec">Hoje</p>' + hoje.slice().reverse().map((p) => `<div class="coz-ped">
        <div class="top"><span class="num">${esc(p.numero)}</span><span class="coz-chip ${esc(p.estado)}">${esc(p.estado)}</span>
          <span>${p.estado === 'Recebido' ? 'recebido às ' + hm(p.recebido_em) + ' por ' + esc(p.recebido_por || '—') : esc(p.motivo_cancel || 'cancelado')}</span></div>
        <div class="its">${(p.linhas || []).map((l) => `${fq(p.estado === 'Recebido' ? l.qty_recebida : l.qty_pedida)}${un(l)} · ${esc(l.produto)}`).join('<br>')}</div></div>`).join('');
  }

  // ── ações ──
  function tocar(id, sinal) {
    const p = (E.produtos || []).find((x) => String(x.id) === String(id));
    if (!p || (p.indisp && sinal > 0)) return;
    const emb = +p.emb || 1;
    const q = Math.max(0, (CART[id] || 0) + sinal * emb);
    if (q) CART[id] = q; else delete CART[id];
    desenhar();
  }

  async function enviar() {
    const q = quem(); if (!q) return;
    const linhas = Object.keys(CART).filter((k) => CART[k] > 0).map((k) => ({ produto_id: +k, qty: CART[k] }));
    if (!linhas.length || OCUPADO) return;
    OCUPADO = true; desenhar();
    const nota = (document.getElementById('coz-nota') || {}).value || '';
    const { data, error } = await supabaseClient.rpc('cozinha_pedir', { p_linhas: linhas, p_urgente: URG, p_nota: nota, p_quem: q });
    OCUPADO = false;
    if (error) { aviso('Não foi possível enviar', erroTxt(error), { aviso: true }); await carregar(); return; }
    CART = {}; URG = false; const n = document.getElementById('coz-nota'); if (n) n.value = '';
    aviso('Pedido enviado', 'A cozinha já recebeu o pedido ' + ((data && data.numero) || '') + '.');
    await carregar();
  }

  async function confirmar(id) {
    const q = quem(); if (!q || OCUPADO) return;
    const p = (E.pedidos || []).find((x) => String(x.id) === String(id)); if (!p) return;
    const linhas = (p.linhas || []).map((l) => {
      const inp = sec.querySelector(`[data-recin="${p.id}:${l.id}"]`);
      const v = inp && inp.value !== '' ? +inp.value : (REC[p.id] || {})[l.id];
      return { id: l.id, qty: v };
    });
    if (linhas.some((l) => l.qty == null || isNaN(l.qty) || l.qty < 0)) { aviso('Quantidade em falta', 'Indica a quantidade recebida de cada produto (0 se não veio).', { aviso: true }); return; }
    OCUPADO = true;
    const { error } = await supabaseClient.rpc('cozinha_receber', { p_id: +id, p_linhas: linhas, p_quem: q });
    OCUPADO = false;
    if (error) { aviso('Não foi possível confirmar', erroTxt(error), { aviso: true }); await carregar(); return; }
    delete REC[id]; delete ABERTO[id];
    const f = document.activeElement; if (f && f.blur) f.blur();
    aviso('Receção confirmada', 'O pedido ' + p.numero + ' ficou registado.');
    await carregar();
  }

  async function cancelar(id) {
    const p = (E.pedidos || []).find((x) => String(x.id) === String(id)); if (!p) return;
    if (!confirm('Cancelar o pedido ' + p.numero + '?')) return;
    const { error } = await supabaseClient.rpc('cozinha_cancelar', { p_id: +id, p_motivo: 'Cancelado pelo PSE' });
    if (error) aviso('Não foi possível cancelar', erroTxt(error), { aviso: true });
    await carregar();
  }

  sec.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-rem],[data-add],[data-rec],[data-confirmar],[data-abrir],[data-cancelar],#coz-urg,#coz-enviar,#coz-limpar');
    if (!t || !E) return;
    if (t.dataset.rem) { ev.stopPropagation(); tocar(t.dataset.rem, -1); }
    else if (t.dataset.add) tocar(t.dataset.add, 1);
    else if (t.dataset.rec) {
      const [pid, lid, s] = t.dataset.rec.split(':');
      const inp = sec.querySelector(`[data-recin="${pid}:${lid}"]`);
      const v = Math.max(0, (+inp.value || 0) + +s);
      inp.value = v; (REC[pid] = REC[pid] || {})[lid] = v;
    }
    else if (t.dataset.confirmar) confirmar(t.dataset.confirmar);
    else if (t.dataset.abrir) { ABERTO[t.dataset.abrir] = true; desenhar(); document.getElementById('coz-receber').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else if (t.dataset.cancelar) cancelar(t.dataset.cancelar);
    else if (t.id === 'coz-urg') { URG = !URG; desenhar(); }
    else if (t.id === 'coz-enviar') enviar();
    else if (t.id === 'coz-limpar') { CART = {}; URG = false; desenhar(); }
  });
  sec.addEventListener('keydown', (ev) => {
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.dataset && ev.target.dataset.add) { ev.preventDefault(); tocar(ev.target.dataset.add, 1); }
  });
  sec.addEventListener('input', (ev) => {
    const k = ev.target.dataset && ev.target.dataset.recin; if (!k) return;
    const [pid, lid] = k.split(':'); (REC[pid] = REC[pid] || {})[lid] = ev.target.value === '' ? null : +ev.target.value;
  });
  sec.addEventListener('focusout', (ev) => { if (ev.target.dataset && ev.target.dataset.recin) setTimeout(desenhar, 150); });

  // ── atualização: 10 s com o separador aberto, 45 s em segundo plano (para o aviso no separador) ──
  let ultimo = 0;
  async function ciclo() {
    if (document.hidden) return;
    const ativo = sec.classList.contains('active');
    if (Date.now() - ultimo < (ativo ? 10000 : 45000) - 500) return;
    ultimo = Date.now();
    try { await carregar(); } catch (e) {}
  }
  setInterval(ciclo, 5000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { ultimo = 0; ciclo(); } });
  btn.addEventListener('click', () => { ultimo = 0; ciclo(); });
  ajustarColunas();
  (async function arrancar() {
    try { const { data } = await supabaseClient.auth.getSession(); if (data && data.session) { ultimo = Date.now(); await carregar(); } } catch (e) {}
  })();
  window.CozinhaPedir = { recarregar: carregar };
})();
