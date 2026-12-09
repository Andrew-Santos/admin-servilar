// modules/pagamentos/actions.js — conferência antes de enviar (o worker confere tudo de novo)
import { salvar } from './data.js';

export const MAX_PARCELAS = 12;

export function gravar({ pix, credito, boleto, parcelasMax, parcelaMinima }) {
  const erro = m => { throw Object.assign(new Error(m), { servidor: true }); };
  if (!pix && !credito && !boleto) erro('Deixe pelo menos uma forma de pagamento ligada.');
  const minima = Number(String(parcelaMinima).trim().replace(/\./g, '').replace(',', '.'));
  if (String(parcelaMinima).trim() === '' || !(minima >= 0 && minima <= 10000)) erro('Informe o valor mínimo da parcela. Ex.: 20,00');
  return salvar({ pix, credito, boleto, parcelasMax: Number(parcelasMax), parcelaMinima: minima });
}

export const paraCampo = valor => (Number(valor) || 0).toFixed(2).replace('.', ',');
