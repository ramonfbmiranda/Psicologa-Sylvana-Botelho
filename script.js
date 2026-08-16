document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ====== HEADER: sombra/fundo ao rolar ====== */
  const header = document.getElementById("header");
  const onScroll = () => {
    if (window.scrollY > 8) header.classList.add("scrolled");
    else header.classList.remove("scrolled");
  };
  window.addEventListener("scroll", onScroll);
  onScroll();

  /* ====== MENU MOBILE ====== */
  const nav = document.getElementById("nav");
  const navToggle = document.getElementById("navToggle");

  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ====== ANIMAÇÃO DE ENTRADA AO ROLAR ====== */
  const revealEls = document.querySelectorAll(".reveal");
  if (!reduceMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

    revealEls.forEach(el => observer.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add("is-visible"));
  }

  /* ====== EXERCÍCIO DE RESPIRAÇÃO GUIADA ====== */
  const circle = document.getElementById("breathCircle");
  const label = document.getElementById("breathLabel");

  if (circle && label) {
    if (reduceMotion) {
      circle.style.transform = "scale(1)";
      label.textContent = "Respire no seu tempo";
    } else {
      const phases = [
        { text: "Inspire", duration: 4000, scale: 1.15 },
        { text: "Segure",  duration: 1500, scale: 1.15 },
        { text: "Expire",  duration: 4500, scale: 0.85 },
        { text: "Pausa",   duration: 1000, scale: 0.85 }
      ];
      let index = 0;

      const runPhase = () => {
        const phase = phases[index];
        label.textContent = phase.text;
        circle.style.transition = `transform ${phase.duration}ms ease-in-out`;
        circle.style.transform = `scale(${phase.scale})`;
        index = (index + 1) % phases.length;
        setTimeout(runPhase, phase.duration);
      };
      runPhase();
    }
  }

  /* ====== ACCORDION (DÚVIDAS) ====== */
  const accordionItems = document.querySelectorAll(".accordion-item");
  accordionItems.forEach(item => {
    const trigger = item.querySelector(".accordion-trigger");
    const panel = item.querySelector(".accordion-panel");

    trigger.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open");

      // fecha os outros itens (comportamento "só um aberto por vez")
      accordionItems.forEach(other => {
        other.classList.remove("is-open");
        other.querySelector(".accordion-trigger").setAttribute("aria-expanded", "false");
        other.querySelector(".accordion-panel").style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
        panel.style.maxHeight = panel.scrollHeight + "px";
      }
    });
  });

  /* ====== FORMULÁRIO DE CONTATO ======
     Este formulário é só front-end: ele valida os campos e mostra uma
     mensagem de sucesso, mas NÃO envia e-mail de verdade.
     Para receber as mensagens, conecte a um serviço como Formspree,
     EmailJS, ou um backend próprio, no lugar do bloco abaixo. */
  const form = document.getElementById("contactForm");
  const formNote = document.getElementById("formNote");

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const nome = form.nome.value.trim();
      const email = form.email.value.trim();
      const mensagem = form.mensagem.value.trim();
      const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!nome || !mensagem || !emailValido) {
        formNote.textContent = "Confira se nome, e-mail e mensagem foram preenchidos corretamente.";
        formNote.style.color = "#a5453d";
        return;
      }

      formNote.style.color = "";
      formNote.textContent = `Obrigada, ${nome}! Sua mensagem foi enviada. Deve receber uma resposta em até 1 dia útil.`;
      form.reset();
    });
  }

  /* ====== ANO NO RODAPÉ ====== */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});