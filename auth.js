/*
 * Central de Painéis — Rango do Chef / Delivery Alliance
 * Controle de acesso simples por senha (filtro de visualização, não é
 * segurança de verdade: o mapeamento abaixo fica visível a quem abrir
 * este arquivo ou o código-fonte de qualquer página). Pensado só para
 * evitar que alguém sem a senha certa veja painéis que não são dele.
 *
 * Pra trocar uma senha ou os painéis de um tipo de usuário, edite o
 * objeto USERS abaixo e suba este arquivo de novo pro GitHub — não
 * precisa mexer em mais nada.
 */
(function () {
  "use strict";

  var USERS = {
    "159159": { label: "Dono",         pages: ["tempo-entrega", "tempo-preparo", "avaliacoes-ifood", "avaliacoes-google", "usuarios"] },
    "987654": { label: "Gerente",      pages: ["tempo-entrega", "tempo-preparo", "avaliacoes-ifood", "avaliacoes-google"] },
    "456456": { label: "RH",           pages: ["avaliacoes-ifood", "avaliacoes-google"] },
    "369369": { label: "Entregadores", pages: ["tempo-entrega"] }
  };

  var pageId = window.CENTRAL_PAGE_ID || "";

  function userFor(pwd) {
    var u = USERS[pwd];
    if (!u) return null;
    if (pageId && u.pages.indexOf(pageId) === -1) return null;
    return u;
  }

  function removeGate() {
    var gate = document.getElementById("cpAuthGate");
    if (gate && gate.parentNode) gate.parentNode.removeChild(gate);
    document.documentElement.style.overflow = "";
  }

  function buildGate() {
    var wrap = document.createElement("div");
    wrap.id = "cpAuthGate";
    wrap.innerHTML =
      '<style>' +
      '#cpAuthGate{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;' +
      'background:#0f1214;font-family:"Work Sans",ui-sans-serif,system-ui,sans-serif;padding:20px;}' +
      '#cpAuthGate .cp-box{width:100%;max-width:360px;background:#171b1e;border:1px solid #2a3033;border-radius:10px;' +
      'padding:28px 26px;box-shadow:0 10px 28px -14px rgba(0,0,0,.6);}' +
      '#cpAuthGate h1{font-family:"Big Shoulders Display",ui-sans-serif,sans-serif;font-weight:700;font-size:1.5rem;' +
      'color:#eef1f0;margin:0 0 6px;text-transform:uppercase;letter-spacing:.01em;}' +
      '#cpAuthGate p{color:#93a0a3;font-size:.85rem;line-height:1.5;margin:0 0 18px;}' +
      '#cpAuthGate input{width:100%;background:#1e2327;border:1px solid #2a3033;border-radius:7px;' +
      'padding:11px 13px;font-size:1rem;color:#eef1f0;font-family:inherit;letter-spacing:.06em;}' +
      '#cpAuthGate input:focus{outline:2px solid #ff8a3d;outline-offset:1px;}' +
      '#cpAuthGate button{width:100%;margin-top:12px;background:#ff8a3d;color:#1a1000;border:none;' +
      'border-radius:7px;padding:11px 13px;font-size:.95rem;font-weight:600;cursor:pointer;font-family:inherit;}' +
      '#cpAuthGate button:hover{filter:brightness(1.05);}' +
      '#cpAuthGate .cp-err{color:#ff8a3d;font-size:.82rem;margin-top:10px;min-height:1.2em;}' +
      '#cpAuthGate .cp-brand{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.68rem;' +
      'letter-spacing:.11em;text-transform:uppercase;color:#5b6469;margin:0 0 14px;}' +
      '</style>' +
      '<div class="cp-box">' +
      '<p class="cp-brand">Delivery Alliance &middot; central de pain&eacute;is</p>' +
      '<h1>Acesso restrito</h1>' +
      '<p>Digite a senha para abrir este painel.</p>' +
      '<form id="cpAuthForm" autocomplete="off">' +
      '<input id="cpAuthInput" type="password" inputmode="numeric" placeholder="senha" autofocus>' +
      '<button type="submit">Entrar</button>' +
      '<div class="cp-err" id="cpAuthErr"></div>' +
      '</form>' +
      '</div>';

    document.body.appendChild(wrap);
    document.documentElement.style.overflow = "hidden";

    var form = wrap.querySelector("#cpAuthForm");
    var input = wrap.querySelector("#cpAuthInput");
    var err = wrap.querySelector("#cpAuthErr");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var pwd = input.value.trim();
      var u = userFor(pwd);
      if (u) {
        removeGate();
      } else {
        err.textContent = "Senha incorreta ou sem acesso a este painel.";
        input.value = "";
        input.focus();
      }
    });
  }

  // Executa imediatamente (o script fica logo no início do <body>, antes
  // do resto do conteúdo ser desenhado) — sem esperar DOMContentLoaded,
  // pra cobrir a tela antes de qualquer coisa aparecer. Pede a senha
  // sempre, em toda visita — não guarda nada entre uma abertura e outra.
  buildGate();
})();
