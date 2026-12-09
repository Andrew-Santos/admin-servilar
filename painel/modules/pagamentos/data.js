// modules/pagamentos/data.js — único arquivo que fala com o worker servilar-transacoes
let Auth;
export const iniciar = a => { Auth = a; };

const URL_PAGAMENTOS = window.SERVILAR_ADMIN.pagamentos;

const rota = async ({ metodo = 'GET', corpo } = {}) => {
  const res = await fetch(URL_PAGAMENTOS, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + Auth.token() },
    body: corpo ? JSON.stringify(corpo) : undefined,
    signal: AbortSignal.timeout(20000),
  });
  if (res.status === 401) { Auth.sair('../login.html'); throw new Error('sessão expirada'); }
  const dados = await res.json().catch(() => ({}));
  // `servidor: true` = mensagem escrita pelo nosso worker (segura para mostrar na tela)
  if (!res.ok || dados.ok === false) throw Object.assign(new Error(dados.erro || 'falha'), { servidor: !!dados.erro });
  return dados;
};

// → { ok, config: { pix, credito, boleto, parcelasMax, parcelaMinima, atualizadoEm }, ambiente, chaveConfigurada }
export const carregar = () => rota();
export const salvar = corpo => rota({ metodo: 'PUT', corpo });
