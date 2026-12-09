// modules/pagamentos/module.js — formas de pagamento e parcelas que o cliente pode escolher
import * as data from './data.js';
import { trocar, carregando, erroCarga } from '../../ui-geral.js';
import { formulario } from './ui.js';
import { gravar } from './actions.js';

let vivo = false;

export default {
  estilo: 'modules/pagamentos/style.css',
  desmontar() { vivo = false; },

  async montar({ conteudo, Auth }) {
    vivo = true; data.iniciar(Auth);

    function desenhar(dados) {
      const tela = formulario(dados, async () => {
        tela.ocupado(true);
        try {
          const novo = await gravar(tela.valores());
          if (vivo) desenhar(novo).avisar('Formas de pagamento salvas.', 'ok');
        } catch (e) {
          console.error(e.message);
          tela.ocupado(false);
          tela.avisar(e.servidor ? e.message : 'Não foi possível salvar. Tente novamente.', 'neg');
        }
      });
      trocar(conteudo, tela.raiz);
      return tela;
    }

    async function abrir() {
      trocar(conteudo, carregando());
      try {
        const dados = await data.carregar();
        if (vivo) desenhar(dados);
      } catch (e) {
        console.error(e.message);
        if (vivo) trocar(conteudo, erroCarga('Não foi possível carregar.', abrir));
      }
    }
    await abrir();
  },
};
