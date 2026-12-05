document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const temIO = "IntersectionObserver" in window;

  /* ====== CABEÇALHO E BOTÃO FLUTUANTE DO WHATSAPP ======
     O botão aparece depois do topo e some quando o contato está na tela
     (lá já tem o botão grande do WhatsApp). */
  const header = document.getElementById("header");
  const waFloat = document.getElementById("waFloat");
  const contato = document.getElementById("contato");
  let contatoNaTela = false;

  const onScroll = () => {
    header.classList.toggle("scrolled", window.scrollY > 8);
    if (waFloat) {
      const passouDoTopo = window.scrollY > window.innerHeight * 0.7;
      waFloat.classList.toggle("is-visible", passouDoTopo && !contatoNaTela);
    }
  };

  if (contato && temIO) {
    new IntersectionObserver(([entrada]) => {
      contatoNaTela = entrada.isIntersecting;
      onScroll();
    }).observe(contato);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ====== MENU NO CELULAR ====== */
  const nav = document.getElementById("nav");
  const navToggle = document.getElementById("navToggle");

  if (navToggle && nav) {
    const fecharMenu = () => {
      nav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Abrir menu");
    };

    navToggle.addEventListener("click", () => {
      const aberto = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(aberto));
      navToggle.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", fecharMenu));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        fecharMenu();
        navToggle.focus();
      }
    });
  }

  /* ====== ANIMAÇÃO DE ENTRADA AO ROLAR ====== */
  const revealEls = document.querySelectorAll(".reveal");
  if (!reduceMotion && temIO) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(el => observer.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add("is-visible"));
  }

  /* ====== CHECK-IN: ÁREAS DE ATENDIMENTO ====== */
  const chips = document.querySelectorAll(".chip");
  chips.forEach(chip => {
    chip.addEventListener("click", () => {
      chips.forEach(outro => {
        const ativo = outro === chip;
        outro.setAttribute("aria-pressed", String(ativo));
        const painel = document.getElementById(outro.getAttribute("aria-controls"));
        if (painel) painel.classList.toggle("is-active", ativo);
      });
    });
  });

  /* ====== RESPIRAÇÃO GUIADA ======
     Roda só enquanto a seção está na tela. Quem pede menos movimento no
     sistema começa com ela parada, mas pode ligar pelo botão. */
  const circle = document.getElementById("breathCircle");
  const label = document.getElementById("breathLabel");
  const breathToggle = document.getElementById("breathToggle");

  if (circle && label && breathToggle) {
    const fases = [
      { texto: "Inspire", duracao: 4000, escala: 1.25 },
      { texto: "Segure",  duracao: 1500, escala: 1.25 },
      { texto: "Expire",  duracao: 4500, escala: 0.8 },
      { texto: "Pausa",   duracao: 1000, escala: 0.8 }
    ];
    let ligada = !reduceMotion;   // o que a pessoa escolheu
    let naTela = !temIO;          // sem IntersectionObserver, considera visível
    let rodando = false;
    let indice = -1;
    let timer = null;

    const passo = () => {
      indice = (indice + 1) % fases.length;
      const fase = fases[indice];
      label.textContent = fase.texto;
      circle.style.transition = `transform ${fase.duracao}ms ease-in-out`;
      circle.style.transform = `scale(${fase.escala})`;
      timer = setTimeout(passo, fase.duracao);
    };

    const parar = () => {
      clearTimeout(timer);
      rodando = false;
      indice = -1;
      circle.style.transition = "transform .6s ease";
      circle.style.transform = "scale(1)";
      label.textContent = "Respire no seu tempo";
    };

    const sincronizar = () => {
      const deveRodar = ligada && naTela;
      if (deveRodar && !rodando) { rodando = true; passo(); }
      else if (!deveRodar && rodando) parar();
      breathToggle.textContent = ligada ? "Pausar animação" : "Iniciar respiração guiada";
    };

    breathToggle.addEventListener("click", () => {
      ligada = !ligada;
      sincronizar();
    });

    if (temIO) {
      new IntersectionObserver(([entrada]) => {
        naTela = entrada.isIntersecting;
        sincronizar();
      }, { threshold: 0.25 }).observe(circle);
    }
    sincronizar();
  }

  /* ====== DÚVIDAS ======
     Os <details name="faq"> já deixam só um aberto por vez nos navegadores
     atuais; isto garante o mesmo comportamento nos mais antigos. */
  const faqs = document.querySelectorAll(".faq-list details");
  faqs.forEach(item => {
    item.addEventListener("toggle", () => {
      if (item.open) faqs.forEach(outro => { if (outro !== item) outro.open = false; });
    });
  });

  /* ====== FORMULÁRIO DE CONTATO ======
     Ainda não há back-end: o formulário valida os campos e abre o e-mail da
     pessoa com a mensagem pronta para a Sylvana. Quando houver um serviço de
     envio (Formspree, EmailJS ou back-end próprio), troque o bloco do mailto. */
  const form = document.getElementById("contactForm");
  const formNote = document.getElementById("formNote");
  const EMAIL_DESTINO = "sylvanabm@hotmail.com";

  if (form && formNote) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const campos = {
        nome: form.nome.value.trim(),
        email: form.email.value.trim(),
        telefone: form.telefone.value.trim(),
        assunto: form.assunto.value,
        mensagem: form.mensagem.value.trim()
      };
      const invalidos = [];
      if (!campos.nome) invalidos.push(form.nome);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campos.email)) invalidos.push(form.email);
      if (!campos.mensagem) invalidos.push(form.mensagem);

      [form.nome, form.email, form.mensagem].forEach(campo => {
        campo.setAttribute("aria-invalid", String(invalidos.includes(campo)));
      });

      if (invalidos.length) {
        formNote.classList.add("is-error");
        formNote.textContent = "Confira se nome, e-mail e mensagem foram preenchidos corretamente.";
        invalidos[0].focus();
        return;
      }

      const corpo = [
        campos.mensagem,
        "",
        "—",
        `Nome: ${campos.nome}`,
        `E-mail: ${campos.email}`,
        campos.telefone ? `Telefone: ${campos.telefone}` : null
      ].filter(linha => linha !== null).join("\n");

      const assunto = `${campos.assunto} — ${campos.nome}`;
      window.location.href = `mailto:${EMAIL_DESTINO}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;

      formNote.classList.remove("is-error");
      formNote.textContent = `Pronto, ${campos.nome}! Abrimos o seu e-mail com a mensagem escrita — é só enviar. Se nada abriu, escreva para ${EMAIL_DESTINO} ou chame no WhatsApp.`;
    });
  }

  /* ====== ANO NO RODAPÉ ====== */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
