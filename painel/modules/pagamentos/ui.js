// modules/pagamentos/ui.js — monta a tela (sem chamar a API)
import { h, icone, mensagem, dataHora } from '../../ui-geral.js';
import { MAX_PARCELAS, paraCampo } from './actions.js';

const FORMAS = [
  { id: 'pix', nome: 'Pix', icone: 'qr-code', ajuda: 'O código copia e cola vai direto na conversa.' },
  { id: 'credito', nome: 'Cartão de crédito', icone: 'credit-card', ajuda: 'O cliente paga por um link do Asaas.' },
  { id: 'boleto', nome: 'Boleto', icone: 'barcode', ajuda: 'Link do boleto, com vencimento em 3 dias.' },
];

// → { raiz, valores(), avisar(texto, tom), ocupado(sim) }
export function formulario({ config, ambiente, chaveConfigurada }, aoSalvar) {
  const chaves = {};
  const linha = f => {
    chaves[f.id] = h('input', { type: 'checkbox', checked: config[f.id] });
    return h('li', { class: 'pg-forma' }, icone(f.icone),
      h('div', {}, h('strong', { text: f.nome }), h('p', { class: 'ajuda', text: f.ajuda })),
      h('label', { class: 'chave' }, chaves[f.id], h('span'), h('b', { class: 'sr', text: `Oferecer ${f.nome}` })));
  };

  const parcelas = h('select', { class: 'campo', id: 'pg-parcelas' },
    Array.from({ length: MAX_PARCELAS }, (_, i) =>
      h('option', { value: i + 1, text: i ? `Até ${i + 1}x` : 'Só à vista' })));
  parcelas.value = String(config.parcelasMax);
  const minima = h('input', { class: 'campo num', id: 'pg-minima', inputmode: 'decimal', maxlength: 9, value: paraCampo(config.parcelaMinima) });

  const credito = h('section', { class: 'cartao' },
    h('h2', { class: 'pg-tit', text: 'Parcelamento no crédito' }),
    h('div', { class: 'duas-colunas' },
      h('div', { class: 'grupo' }, h('label', { class: 'rotulo', for: 'pg-parcelas', text: 'Máximo de parcelas' }), parcelas),
      h('div', { class: 'grupo' }, h('label', { class: 'rotulo', for: 'pg-minima', text: 'Parcela mínima (R$)' }), minima)),
    h('p', { class: 'ajuda', text: 'Sem juros para o cliente: a taxa do Asaas sai do valor que você recebe. Pedidos baixos recebem menos parcelas para respeitar o mínimo.' }));
  const mostrarCredito = () => { credito.hidden = !chaves.credito.checked; };

  const botao = h('button', { type: 'submit', class: 'btn btn-prim' }, 'Salvar');
  const retorno = h('div', { class: 'pg-retorno', 'aria-live': 'polite' });
  const raiz = h('form', { class: 'pg', novalidate: true, onsubmit: e => { e.preventDefault(); aoSalvar(); } },
    !chaveConfigurada && mensagem('A chave do Asaas ainda não foi gravada no cofre de segredos: nenhuma cobrança será gerada.', 'neg'),
    ambiente !== 'producao' && mensagem('Ambiente de testes (sandbox): as cobranças não movimentam dinheiro.', 'aviso'),
    h('section', { class: 'cartao' },
      h('h2', { class: 'pg-tit', text: 'Formas oferecidas no WhatsApp' }),
      h('ul', { class: 'pg-formas' }, FORMAS.map(linha))),
    credito,
    h('div', { class: 'pg-pe' }, retorno,
      h('span', { class: 'ajuda', text: config.atualizadoEm ? `Alterado em ${dataHora(config.atualizadoEm)}` : '' }), botao));
  chaves.credito.onchange = mostrarCredito;
  mostrarCredito();

  return {
    raiz,
    valores: () => ({
      pix: chaves.pix.checked, credito: chaves.credito.checked, boleto: chaves.boleto.checked,
      parcelasMax: parcelas.value, parcelaMinima: minima.value,
    }),
    avisar: (texto, tom) => retorno.replaceChildren(mensagem(texto, tom)),
    ocupado: sim => { botao.disabled = sim; botao.textContent = sim ? 'Salvando…' : 'Salvar'; },
  };
}
