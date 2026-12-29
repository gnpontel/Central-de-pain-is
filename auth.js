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
 *
 * Em cada painel (tempo-entrega.html, tempo-preparo.html,
 * avaliacoes-ifood.html, avaliacoes-google.html, usuarios.html) este
 * arquivo já pede a senha sozinho, assim que a página declara
 * window.CENTRAL_PAGE_ID. No index.html (a central/menu) ninguém
 * declara CENTRAL_PAGE_ID — em vez disso o próprio index.html chama
 * window.CentralAuth.buildGate(...) com sua própria lógica, pra
 * esconder os cards dos painéis que a senha digitada não libera.
 */
(function () {
  "use strict";

  var USERS = {
    "159159": { label: "Dono",         name: "Gabriel", pages: ["tempo-entrega", "tempo-preparo", "avaliacoes-ifood", "avaliacoes-google", "usuarios"] },
    "987654": { label: "Gerente",      name: "Daniela", pages: ["tempo-entrega", "tempo-preparo", "avaliacoes-ifood", "avaliacoes-google"] },
    "456456": { label: "RH",           name: "Larissa", pages: ["avaliacoes-ifood", "avaliacoes-google"] },
    "369369": { label: "Entregadores", name: "Camilo",  pages: ["tempo-entrega"] }
  };

  function userFor(pwd, pageId) {
    var u = USERS[pwd];
    if (!u) return null;
    if (pageId && u.pages.indexOf(pageId) === -1) return null;
    return u;
  }

  // Monta a tela de senha em tela cheia. `opts.onSubmit(pwd, helpers)` é
  // chamado a cada tentativa; helpers.close() remove a tela (acesso ok),
  // helpers.showError(msg) mostra o erro e limpa o campo.
  function buildGate(opts) {
    opts = opts || {};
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
      '<p>' + (opts.message || "Digite a senha para abrir este painel.") + '</p>' +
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

    function close() {
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      document.documentElement.style.overflow = "";
    }
    function showError(msg) {
      err.textContent = msg || "Senha incorreta.";
      input.value = "";
      input.focus();
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var pwd = input.value.trim();
      if (opts.onSubmit) {
        opts.onSubmit(pwd, { close: close, showError: showError });
      } else {
        close();
      }
    });

    return { close: close, showError: showError };
  }

  window.CentralAuth = {
    USERS: USERS,
    userFor: userFor,
    buildGate: buildGate
  };

  // Comportamento automático: só roda sozinho em páginas que declaram
  // window.CENTRAL_PAGE_ID (os 4 painéis + usuarios.html) — pede a senha
  // sempre, em toda visita, e só libera se a senha abrir ESTA página
  // específica. Não guarda nada entre uma abertura e outra. O index.html
  // não declara CENTRAL_PAGE_ID e usa window.CentralAuth.buildGate direto
  // (ver o script no fim do próprio index.html).
  var pageId = window.CENTRAL_PAGE_ID;
  if (pageId) {
    buildGate({
      onSubmit: function (pwd, helpers) {
        var u = userFor(pwd, pageId);
        if (u) {
          helpers.close();
        } else {
          helpers.showError("Senha incorreta ou sem acesso a este painel.");
        }
      }
    });
  }
})();
