# 🌵 Raízes do Nordeste: Canal Unificado e Omnichannel

Este é um protótipo de interface Front-End (*Single Page Application*) desenvolvido como requisito para a disciplina de **Projeto Multidisciplinar** do curso de Análise e Desenvolvimento de Sistemas (ADS).

O projeto soluciona o desafio de unificar a jornada do cliente para uma rede de franquias de culinária nordestina, lidando com estoques regionalizados, programa de fidelidade e proteção de dados.

## 🚀 Funcionalidades (Features)
- **Design Mobile-first:** Interface projetada prioritariamente para dispositivos móveis e tótens de autoatendimento.
- **Conformidade com a LGPD:** Gestão de consentimento no login e opção irreversível para expurgo de dados locais.
- **Roteamento de Cardápio:** Os produtos e preços mudam dinamicamente conforme a loja escolhida pelo usuário.
- **Carrinho e Fidelidade:** Cálculo de subtotal em tempo real e resgate de cupons de desconto por pontuação.
- **Checkout Desacoplado:** Simulação assíncrona de aprovação/recusa de pagamentos via Pix e Cartão, com tolerância a falhas.
- **Persistência Local:** Sessão, carrinho e histórico de pedidos salvos utilizando a `Web Storage API` (sem necessidade de banco de dados externo).

## 🛠️ Tecnologias Utilizadas
- **HTML5:** Estrutura semântica das páginas.
- **CSS3:** Estilização responsiva nativa (Grid/Flexbox).
- **JavaScript (Vanilla):** Lógica de negócios, manipulação do DOM e simulação assíncrona (*Client-side*).

## 🌐 Como Acessar
Você pode testar a aplicação rodando diretamente pelo navegador através do link abaixo:
👉 **https://ggvinicius.github.io/projeto-multidisciplinar-raizes-do-nordeste/**

Caso deseje rodar localmente:
1. Faça o clone deste repositório: `git clone https://github.com/ggvinicius/projeto-multidisciplinar-raizes-do-nordeste.git`
2. Abra o arquivo `index.html` em qualquer navegador moderno.

---
*Desenvolvido por Vinícius - Graduação em ADS (2026).*