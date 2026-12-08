// painel/ui-geral.js — peças e formatos comuns aos módulos do admin (classes de ../padrao/)

// Monta elementos sem innerHTML: texto de fora entra só por textContent
export const h = (tag, props = {}, ...filhos) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on') || ['value', 'checked', 'disabled', 'hidden'].includes(k)) e[k] = v;
    else if (v !== false) e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...filhos.flat().filter(f => f != null && f !== false));
  return e;
};

export const icone = nome => h('i', { class: `ph ph-${nome}`, 'aria-hidden': 'true' });
export const trocar = (alvo, ...filhos) => alvo.replaceChildren(...filhos.flat().filter(f => f != null && f !== false));

export const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
export const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// tom: '' | 'ok' | 'aviso' | 'neg' | 'info'
export const selo = (texto, tom = '') => h('span', { class: `selo ${tom}`.trim(), text: texto });
export const mensagem = (texto, tom = '') =>
  h('p', { class: `mensagem ${tom}`.trim(), role: tom === 'neg' ? 'alert' : 'status', text: texto });

// Os três estados de uma lista: carregando, vazio e erro
const estado = (ic, texto, extra, role) =>
  h('div', { class: 'estado-vazio', role }, icone(ic), h('p', { text: texto }), extra);
export const carregando = (texto = 'Carregando…') => estado('circle-notch', texto, null, 'status');
export const vazio = (texto, acao) => estado('tray', texto, acao);
export const erroCarga = (texto, aoTentar) => estado('warning-circle', texto,
  h('button', { type: 'button', class: 'btn btn-borda', text: 'Tentar novamente', onclick: aoTentar }), 'alert');

// Formatos pt-BR (valor ausente ou inválido vira '')
export const dinheiro = reais => (Number(reais) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const data = iso => { const d = new Date(iso ?? NaN); return Number.isNaN(d.getTime()) ? null : d; };
export const dia = iso => data(iso)?.toLocaleDateString('pt-BR') ?? '';
export const dataHora = iso => data(iso)?.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) ?? '';

// (11) 91234-5678; aceita com ou sem o 55 na frente; fora do padrão volta como veio
export const telefone = valor => {
  const n = String(valor ?? '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
  const p = n.match(/^(\d{2})(\d{4,5})(\d{4})$/);
  return p ? `(${p[1]}) ${p[2]}-${p[3]}` : String(valor ?? '');
};
