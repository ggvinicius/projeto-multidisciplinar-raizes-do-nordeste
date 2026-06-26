const PRODUTOS_MATRIZ = [
  { id: 101, nome: "Cuscuz Recheado com Carne de Sol", preco: 18.50, sazonal: false, filiais: ["Recife - Boa Viagem", "Caruaru - Centro"] },
  { id: 102, nome: "Tapioca Rendada com Queijo Coalho", preco: 15.00, sazonal: false, filiais: ["Recife - Boa Viagem", "Olinda - Histórico", "Caruaru - Centro"] },
  { id: 103, nome: "Bolo de Macaxeira Tradicional", preco: 11.00, sazonal: false, filiais: ["Recife - Boa Viagem", "Olinda - Histórico"] },
  { id: 104, nome: "Canjica Junina Cremosa", preco: 12.50, sazonal: true, filiais: ["Caruaru - Centro"] },
  { id: 105, nome: "Pamonha de Milho Doce", preco: 10.00, sazonal: true, filiais: ["Recife - Boa Viagem", "Caruaru - Centro"] },
  { id: 106, nome: "Suco Regional de Umbu-Cajá", preco: 9.00, sazonal: false, filiais: ["Recife - Boa Viagem", "Olinda - Histórico", "Caruaru - Centro"] }
];

const STORAGE_KEYS = {
  CLIENTE: 'raizes_cliente',
  SACOLA: 'raizes_sacola',
  FILIAL: 'raizes_filial',
  AUDITORIA: 'raizes_auditoria_pedidos'
};

let usuarioSessao = null;
let franquiaAtual = "";
let carrinhoItens = [];

const formatarValor = (valor) => valor.toFixed(2).replace('.', ',');

window.onload = function () {
  carregarDadosLocais();
};

function carregarDadosLocais() {
  const userStore = localStorage.getItem(STORAGE_KEYS.CLIENTE);

  if (userStore) {
    usuarioSessao = JSON.parse(userStore);
    document.getElementById('tela-auth').classList.add('hidden');
    document.getElementById('tela-home').classList.remove('hidden');

    document.getElementById('perfil-nome').innerText = usuarioSessao.nome;
    document.getElementById('perfil-email').innerText = usuarioSessao.email;
    document.getElementById('perfil-pontos').innerText = usuarioSessao.pontos;
    document.getElementById('saldo-fidelidade-carrinho').innerText = usuarioSessao.pontos;
  } else {
    usuarioSessao = null;
    document.getElementById('tela-auth').classList.remove('hidden');
    document.getElementById('tela-home').classList.add('hidden');
  }

  const cartStore = localStorage.getItem(STORAGE_KEYS.SACOLA);
  const unitStore = localStorage.getItem(STORAGE_KEYS.FILIAL);

  if (cartStore && unitStore && usuarioSessao) {
    carrinhoItens = JSON.parse(cartStore);
    franquiaAtual = unitStore;
    document.getElementById('select-unidade').value = franquiaAtual;
    renderizarVitrine();
    atualizarInterfaceCarrinho();
  }
}

function cadastrarUsuario() {
  const nomeInput = document.getElementById('auth-nome').value.trim();
  const emailInput = document.getElementById('auth-email').value.trim();
  const consentimentoLgpd = document.getElementById('auth-consentimento').checked;

  if (!nomeInput || !emailInput) {
    alert("Atenção: Preencha seu nome e e-mail para identificação nas cozinhas.");
    return;
  }
  if (!consentimentoLgpd) {
    alert("Conformidade Legal: O consentimento de uso dos dados (LGPD) é estritamente obrigatório para prosseguir.");
    return;
  }

  usuarioSessao = {
    nome: nomeInput,
    email: emailInput,
    pontos: 120,
    log_acesso: new Date().toISOString()
  };

  localStorage.setItem(STORAGE_KEYS.CLIENTE, JSON.stringify(usuarioSessao));
  carregarDadosLocais();
}

function alterarUnidade() {
  const selecao = document.getElementById('select-unidade').value;

  if (carrinhoItens.length > 0 && selecao !== franquiaAtual) {
    const alertaTroca = confirm("Aviso Operacional: Alterar a loja de retirada limpará sua sacola atual devido às diferenças de estoque e cardápio entre as unidades. Continuar?");
    if (!alertaTroca) {
      document.getElementById('select-unidade').value = franquiaAtual;
      return;
    }
    carrinhoItens = [];
    localStorage.removeItem(STORAGE_KEYS.SACOLA);
  }

  franquiaAtual = selecao;

  if (franquiaAtual) {
    localStorage.setItem(STORAGE_KEYS.FILIAL, franquiaAtual);
  } else {
    localStorage.removeItem(STORAGE_KEYS.FILIAL);
  }

  renderizarVitrine();
  atualizarInterfaceCarrinho();
}

function renderizarVitrine() {
  const painel = document.getElementById('produtos-container');
  painel.innerHTML = "";

  if (!franquiaAtual) {
    painel.innerHTML = `<p class="msg-vazio">Por favor, informe a unidade desejada acima para carregarmos o cardápio disponível nesta região.</p>`;
    return;
  }

  const catalogoFiltrado = PRODUTOS_MATRIZ.filter(p => p.filiais.includes(franquiaAtual));

  catalogoFiltrado.forEach(item => {
    const div = document.createElement('div');
    div.className = "card-produto";
    div.innerHTML = `
      <div>
          ${item.sazonal ? `<span class="badge-sazonal">Especial Junino</span>` : ''}
          <h4>${item.nome}</h4>
          <p>R$ ${formatarValor(item.preco)}</p>
      </div>
      <button class="btn-add" onclick="inserirProdutoSacola(${item.id})">Adicionar</button>
    `;
    painel.appendChild(div);
  });
}

function inserirProdutoSacola(idProduto) {
  const itemMatriz = PRODUTOS_MATRIZ.find(p => p.id === idProduto);
  const itemSacola = carrinhoItens.find(c => c.id === idProduto);

  if (itemSacola) {
    itemSacola.quantidade++;
  } else {
    carrinhoItens.push({ ...itemMatriz, quantidade: 1 });
  }

  localStorage.setItem(STORAGE_KEYS.SACOLA, JSON.stringify(carrinhoItens));
  atualizarInterfaceCarrinho();

  const btnNav = document.getElementById('nav-carrinho');
  btnNav.style.color = 'var(--primary-dark)';
  setTimeout(() => { btnNav.style.color = ''; }, 300);
}

function alterarQuantidadeProduto(idProduto, modificador) {
  const item = carrinhoItens.find(c => c.id === idProduto);
  if (!item) return;

  item.quantidade += modificador;
  if (item.quantidade <= 0) {
    carrinhoItens = carrinhoItens.filter(i => i.id !== idProduto);
  }

  localStorage.setItem(STORAGE_KEYS.SACOLA, JSON.stringify(carrinhoItens));
  atualizarInterfaceCarrinho();
}

function atualizarInterfaceCarrinho() {
  const painelCarrinho = document.getElementById('itens-carrinho-container');
  const contadorBadge = document.getElementById('badge-contador');
  const avisoLocal = document.getElementById('unidade-atual-carrinho');

  painelCarrinho.innerHTML = "";
  avisoLocal.innerText = franquiaAtual ? `📍 Retirada selecionada: ${franquiaAtual}` : "⚠️ Alerta: Retorne ao Início e selecione uma Loja de Retirada.";

  const somaItens = carrinhoItens.reduce((acc, produto) => acc + produto.quantidade, 0);
  const subtotalCalc = carrinhoItens.reduce((acc, produto) => acc + (produto.preco * produto.quantidade), 0);

  carrinhoItens.forEach(produto => {
    const el = document.createElement('div');
    el.className = "item-carrinho";
    el.innerHTML = `
      <div class="item-info">
          <div class="item-nome">${produto.nome}</div>
          <div class="item-preco">R$ ${formatarValor(produto.preco)} un.</div>
      </div>
      <div class="controles-qtd">
          <button class="btn-qtd" onclick="alterarQuantidadeProduto(${produto.id}, -1)">-</button>
          <span class="item-qtd-txt">${produto.quantidade}</span>
          <button class="btn-qtd" onclick="alterarQuantidadeProduto(${produto.id}, 1)">+</button>
      </div>
    `;
    painelCarrinho.appendChild(el);
  });

  contadorBadge.innerText = somaItens;

  if (carrinhoItens.length === 0) {
    painelCarrinho.innerHTML = `<p class="msg-vazio" style="padding: 30px;">Sua sacola está vazia.</p>`;
    document.getElementById('box-fidelidade').classList.add('hidden');
  } else if (usuarioSessao) {
    document.getElementById('box-fidelidade').classList.remove('hidden');

    if (usuarioSessao.pontos >= 100) {
      document.getElementById('opcao-resgate').classList.remove('hidden');
    } else {
      document.getElementById('opcao-resgate').classList.add('hidden');
      const chk = document.getElementById('chk-usar-desconto');
      if (chk) chk.checked = false;
    }
  }

  let valorPagamentoFinal = subtotalCalc;
  const checkboxDesconto = document.getElementById('chk-usar-desconto');

  if (checkboxDesconto && checkboxDesconto.checked && carrinhoItens.length > 0) {
    valorPagamentoFinal = Math.max(0, subtotalCalc - 10.00);
    document.getElementById('desconto-fidelidade-txt').classList.remove('hidden');
  } else {
    document.getElementById('desconto-fidelidade-txt').classList.add('hidden');
  }

  document.getElementById('carrinho-subtotal').innerText = `R$ ${formatarValor(subtotalCalc)}`;
  document.getElementById('carrinho-total').innerText = `R$ ${formatarValor(valorPagamentoFinal)}`;

  document.getElementById('btn-submit-pedido').disabled = (carrinhoItens.length === 0 || !franquiaAtual);
}

function abrirModalPagamento() {
  document.getElementById('modal-pagamento').classList.remove('hidden');
  document.getElementById('modal-opcoes').classList.remove('hidden');
  document.getElementById('modal-loading').classList.add('hidden');
  document.getElementById('modal-titulo').innerText = "Método de Pagamento";
}

function fecharModalPagamento() {
  document.getElementById('modal-pagamento').classList.add('hidden');
}

function processarSimulacaoGateway(metodoStr) {
  document.getElementById('modal-opcoes').classList.add('hidden');
  document.getElementById('modal-loading').classList.remove('hidden');
  document.getElementById('modal-titulo').innerText = "Autorizando...";

  setTimeout(() => {
    const mockAprovacao = Math.random() <= 0.90;

    if (mockAprovacao) {
      const valorFechado = parseFloat(document.getElementById('carrinho-total').innerText.replace('R$', '').replace('.', '').replace(',', '.'));

      const ganhoPontos = Math.floor(valorFechado * 10);
      const checkboxDesconto = document.getElementById('chk-usar-desconto');

      if (checkboxDesconto && checkboxDesconto.checked) {
        usuarioSessao.pontos -= 100;
      }

      usuarioSessao.pontos += ganhoPontos;
      localStorage.setItem(STORAGE_KEYS.CLIENTE, JSON.stringify(usuarioSessao));

      let registroAuditoria = JSON.parse(localStorage.getItem(STORAGE_KEYS.AUDITORIA)) || [];
      const hashPedido = Math.floor(100000 + Math.random() * 900000);

      const payloadPedido = {
        id_pedido: hashPedido,
        unidade_destino: franquiaAtual,
        itens_detalhe: carrinhoItens.map(i => ({ nome: i.nome, qtd: i.quantidade })),
        valor_pago: valorFechado,
        metodo: metodoStr,
        status_cozinha: "Em Preparo",
        data_registro: new Date().toISOString()
      };

      registroAuditoria.unshift(payloadPedido);
      localStorage.setItem(STORAGE_KEYS.AUDITORIA, JSON.stringify(registroAuditoria));

      carrinhoItens = [];
      localStorage.removeItem(STORAGE_KEYS.SACOLA);
      if (checkboxDesconto) checkboxDesconto.checked = false;

      alert(`Pagamento Confirmado! Seu pedido #${hashPedido} foi enviado para a cozinha de ${franquiaAtual}. Você ganhou +${ganhoPontos} pts.`);
      fecharModalPagamento();
      carregarDadosLocais();
      atualizarInterfaceCarrinho();
      navegarPara('pedidos');

    } else {
      alert("Aviso do Gateway: A operadora externa recusou o pagamento ou houve timeout na rede. Seus itens estão a salvo na sacola. Por favor, tente novamente ou escolha outro método.");
      abrirModalPagamento();
    }
  }, 2000);
}

function renderizarAcompanhamento() {
  const painelStatus = document.getElementById('historico-container');
  const logs = JSON.parse(localStorage.getItem(STORAGE_KEYS.AUDITORIA)) || [];

  if (logs.length === 0) {
    painelStatus.innerHTML = `<p class="msg-vazio" style="padding: 30px;">Você não possui pedidos ativos no momento.</p>`;
    return;
  }

  painelStatus.innerHTML = logs.map(ped => {
    const dataFormatada = new Date(ped.data_registro).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return `
      <div class="pedido-card">
          <div class="pedido-header">
              <strong class="pedido-id">Pedido #${ped.id_pedido}</strong> 
              <span class="pedido-status">● ${ped.status_cozinha}</span>
          </div>
          <div class="pedido-detalhes">📍 ${ped.unidade_destino} <span class="pedido-separador">|</span> ⏰ ${dataFormatada}</div>
          <div class="pedido-total">Total: R$ ${formatarValor(ped.valor_pago)} (${ped.metodo})</div>
      </div>
    `;
  }).join('');
}

function expurgarDadosLGPD() {
  const segurancaDupla = confirm("AÇÃO IRREVERSÍVEL (LGPD): Você tem certeza que deseja revogar o consentimento? Esta ação DELETARÁ o seu cadastro, todo o seu histórico de pedidos e seu saldo de pontos atual. A página será reiniciada.");
  if (!segurancaDupla) return;

  Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));

  usuarioSessao = null;
  carrinhoItens = [];
  franquiaAtual = "";

  document.getElementById('auth-nome').value = "";
  document.getElementById('auth-email').value = "";
  document.getElementById('auth-consentimento').checked = false;

  alert("Sucesso. Todos os seus dados pessoais foram eliminados deste dispositivo.");
  location.reload();
}

function navegarPara(idTelaDestino) {
  if (!usuarioSessao && idTelaDestino !== 'auth') {
    document.getElementById('tela-auth').classList.remove('hidden');
    alert("Identificação de Segurança: Você deve realizar o acesso para visualizar esta área.");
    return;
  }

  document.getElementById('tela-auth').classList.add('hidden');
  document.getElementById('tela-home').classList.add('hidden');
  document.getElementById('tela-carrinho').classList.add('hidden');
  document.getElementById('tela-pedidos').classList.add('hidden');
  document.getElementById('tela-conta').classList.add('hidden');

  document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));

  document.getElementById(`tela-${idTelaDestino}`).classList.remove('hidden');

  const btnNav = document.getElementById(`nav-${idTelaDestino}`);
  if (btnNav) btnNav.classList.add('active');

  if (idTelaDestino === 'pedidos') {
    renderizarAcompanhamento();
  } else if (idTelaDestino === 'carrinho') {
    atualizarInterfaceCarrinho();
  }
}