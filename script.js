/* D&N Labs — page behaviour. No dependencies. */
(function () {
  "use strict";

  /* ---------------- snowfall (holiday) ---------------- */
  var snowCanvas = document.getElementById("snow");
  var reduceMotion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  if (snowCanvas && snowCanvas.getContext && !reduceMotion.matches) {
    var snowCtx = snowCanvas.getContext("2d");
    var snowFlakes = [];
    var snowWidth = 0;
    var snowHeight = 0;
    var snowLast = 0;
    var snowFrame = 0;
    var snowTints = ["255,255,255", "255,246,224", "236,244,255"];
    var crystalPath = null;

    if (typeof Path2D !== "undefined") {
      crystalPath = new Path2D();
      for (var arm = 0; arm < 6; arm += 1) {
        var angle = (Math.PI / 3) * arm;
        var ux = Math.cos(angle);
        var uy = Math.sin(angle);
        crystalPath.moveTo(0, 0);
        crystalPath.lineTo(ux, uy);
        crystalPath.moveTo(ux * 0.58, uy * 0.58);
        crystalPath.lineTo(ux * 0.58 + Math.cos(angle + Math.PI / 3) * 0.34, uy * 0.58 + Math.sin(angle + Math.PI / 3) * 0.34);
        crystalPath.moveTo(ux * 0.58, uy * 0.58);
        crystalPath.lineTo(ux * 0.58 + Math.cos(angle - Math.PI / 3) * 0.34, uy * 0.58 + Math.sin(angle - Math.PI / 3) * 0.34);
      }
    }

    var makeFlake = function (anywhere) {
      var crystal = crystalPath && Math.random() < 0.16;
      var r = crystal ? 1.5 + Math.random() * 1.1 : 0.9 + Math.random() * 2.1;
      var depth = (r - 0.9) / 2.2;
      return {
        x: Math.random() * snowWidth,
        y: anywhere ? Math.random() * snowHeight : -r * 3 - Math.random() * 40,
        r: r,
        speed: 18 + depth * 44 + Math.random() * 14,
        drift: 8 + Math.random() * 20,
        driftSpeed: 0.4 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.38 + depth * 0.42 + Math.random() * 0.14,
        crystal: crystal,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 1.2,
        tint: snowTints[(Math.random() * snowTints.length) | 0]
      };
    };

    var sizeSnow = function () {
      snowWidth = window.innerWidth;
      snowHeight = window.innerHeight;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      snowCanvas.width = Math.round(snowWidth * dpr);
      snowCanvas.height = Math.round(snowHeight * dpr);
      snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var target = Math.max(44, Math.min(150, Math.round((snowWidth * snowHeight) / 13000)));
      while (snowFlakes.length < target) snowFlakes.push(makeFlake(true));
      if (snowFlakes.length > target) snowFlakes.length = target;
    };

    var drawSnow = function (time) {
      var dt = snowLast ? Math.min((time - snowLast) / 1000, 0.05) : 0.016;
      snowLast = time;
      snowCtx.clearRect(0, 0, snowWidth, snowHeight);

      var wind = Math.sin(time * 0.00013) * 14;

      for (var i = 0; i < snowFlakes.length; i += 1) {
        var f = snowFlakes[i];
        f.y += f.speed * dt;
        f.x += (Math.sin(time * 0.001 * f.driftSpeed + f.phase) * f.drift + wind * (0.4 + f.r / 4)) * dt;
        f.rot += f.spin * dt;

        if (f.y > snowHeight + f.r * 3) {
          f.y = -f.r * 3 - Math.random() * 30;
          f.x = Math.random() * snowWidth;
        }
        if (f.x < -f.r * 4) f.x = snowWidth + f.r * 3;
        else if (f.x > snowWidth + f.r * 4) f.x = -f.r * 3;

        snowCtx.globalAlpha = f.alpha;

        if (f.crystal) {
          snowCtx.save();
          snowCtx.translate(f.x, f.y);
          snowCtx.rotate(f.rot);
          snowCtx.scale(f.r * 1.9, f.r * 1.9);
          snowCtx.strokeStyle = "rgb(" + f.tint + ")";
          snowCtx.lineWidth = 0.085;
          snowCtx.lineCap = "round";
          snowCtx.stroke(crystalPath);
          snowCtx.restore();
        } else {
          snowCtx.beginPath();
          snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          snowCtx.fillStyle = "rgb(" + f.tint + ")";
          snowCtx.fill();
        }
      }

      snowCtx.globalAlpha = 1;
      snowFrame = window.requestAnimationFrame(drawSnow);
    };

    sizeSnow();
    snowFrame = window.requestAnimationFrame(drawSnow);

    var snowResizeQueued = false;
    window.addEventListener("resize", function () {
      if (snowResizeQueued) return;
      snowResizeQueued = true;
      window.requestAnimationFrame(function () {
        snowResizeQueued = false;
        sizeSnow();
      });
    });

    if (reduceMotion.addEventListener) {
      reduceMotion.addEventListener("change", function (event) {
        if (event.matches) {
          if (snowFrame) window.cancelAnimationFrame(snowFrame);
          snowFrame = 0;
          snowCtx.clearRect(0, 0, snowWidth, snowHeight);
        } else if (!snowFrame) {
          sizeSnow();
          snowLast = 0;
          snowFrame = window.requestAnimationFrame(drawSnow);
        }
      });
    }
  }

  /* ---------------- preloader ---------------- */
  var preloader = document.getElementById("preloader");
  if (preloader) {
    var hidePreloader = function () {
      preloader.classList.add("is-done");
      setTimeout(function () {
        preloader.remove();
      }, 600);
    };
    if (document.readyState === "complete") {
      setTimeout(hidePreloader, 600);
    } else {
      window.addEventListener("load", function () {
        setTimeout(hidePreloader, 600);
      });
    }
  }

  /* -------- header tone: the inverse of the section below -------- */
  var header = document.getElementById("header");
  var toneSections = Array.prototype.slice.call(document.querySelectorAll("[data-tone]"));

  if (header && toneSections.length) {
    var toneQueued = false;

    var syncTone = function () {
      toneQueued = false;

      var probe = document.elementFromPoint(1, header.offsetHeight + 1);
      var section = probe && probe.closest ? probe.closest("[data-tone]") : null;

      if (!section) return;
      header.classList.toggle("is-dark", section.getAttribute("data-tone") === "dark");
    };

    var queueTone = function () {
      if (toneQueued) return;
      toneQueued = true;
      window.requestAnimationFrame(syncTone);
    };

    window.addEventListener("scroll", queueTone, { passive: true });
    window.addEventListener("resize", queueTone);
    window.addEventListener("load", queueTone);
    syncTone();
  }

  /* ---------------- mobile menu ---------------- */
  var nav = document.getElementById("nav");
  var burger = document.getElementById("burger");

  if (nav && burger) {
    var lastFocus = null;

    var setOpen = function (open) {
      nav.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      document.body.style.overflow = open ? "hidden" : "";

      if (open) {
        lastFocus = document.activeElement;
        var first = nav.querySelector("a");
        if (first) first.focus();
      } else if (lastFocus) {
        lastFocus.focus();
        lastFocus = null;
      }
    };

    burger.addEventListener("click", function () {
      setOpen(burger.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && burger.getAttribute("aria-expanded") === "true") {
        setOpen(false);
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900 && burger.getAttribute("aria-expanded") === "true") {
        setOpen(false);
      }
    });
  }

  /* ---------------- scroll reveals ---------------- */
  var reveals = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && reveals.length) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.15 }
    );

    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------------- landing structure builder ---------------- */
  var SECTORS = {
    gastro: {
      note: "El orden que usamos para un local gastronómico:",
      items: [
        ["Propuesta y plato principal", "Qué cocinás y una foto que dé hambre. Es lo primero que se mira y lo que decide si sigue leyendo."],
        ["Menú con precios", "Sin PDF que hay que descargar. Se lee en el celular, con una mano y con luz baja."],
        ["Reserva directa", "WhatsApp o formulario de dos campos: día y hora. Cada campo extra cuesta reservas."],
        ["Horarios y cómo llegar", "Mapa, estacionamiento y si aceptan tarjeta. Las dudas chicas son las que hacen que alguien no vaya."],
        ["Reseñas de Google", "La prueba la ponen tus clientes, no un adjetivo nuestro. Se embeben solas y se actualizan solas."]
      ]
    },
    salud: {
      note: "El orden que usamos para un consultorio:",
      items: [
        ["Especialidad y profesional", "Quién te atiende, matrícula y formación. La confianza empieza antes del turno."],
        ["Pedir turno", "El botón principal, siempre a la vista. Con o sin orden médica, según el caso."],
        ["Obras sociales", "La lista concreta. \"Consultar\" es una respuesta que nadie quiere leer."],
        ["Sedes y horarios", "Cuál queda más cerca, a qué hora abre y dónde se estaciona."],
        ["Qué esperar en la primera consulta", "Cuánto dura, qué llevar y cómo sigue. Baja el miedo antes de que aparezca."]
      ]
    },
    servicio: {
      note: "El orden que usamos para un servicio técnico:",
      items: [
        ["Servicio y zona", "Qué arreglás y hasta dónde llegás. Acá se decide por cercanía, no por diseño."],
        ["Pedir presupuesto", "Un formulario de tres campos o un WhatsApp directo. Sin \"consulte por privado\"."],
        ["Garantía por escrito", "Qué cubre y por cuánto tiempo. Es el argumento que cierra la mayoría de las consultas."],
        ["Trabajos hechos", "Tres fotos de antes y después valen más que un párrafo sobre la experiencia."],
        ["Turnos y horarios", "Cuándo podés dejar el auto o el equipo, y cuándo lo retirás."]
      ]
    },
    profesional: {
      note: "El orden que usamos para un estudio profesional:",
      items: [
        ["Qué resolvés", "El problema del cliente en su idioma, no el nombre técnico de tu servicio."],
        ["Cómo trabajás", "Tres pasos concretos. A un estudio se lo elige por método, no por foto de oficina."],
        ["Un caso con números", "Un caso bien contado es más creíble que diez adjetivos sobre la trayectoria."],
        ["Honorarios", "Un rango o un \"desde\". Filtrar antes de la primera llamada te ahorra reuniones."],
        ["Contacto directo", "Email y agenda visibles. Sin formulario de nueve campos que nunca termina de enviarse."]
      ]
    }
  };

  var tabs = Array.prototype.slice.call(document.querySelectorAll(".builder-tabs [role='tab']"));
  var list = document.getElementById("builderList");
  var note = document.getElementById("builderNote");
  var panel = document.getElementById("panel-estructura");

  function paint(sectorKey, activeTab) {
    var sector = SECTORS[sectorKey];
    if (!sector || !list) return;

    note.textContent = sector.note;
    list.textContent = "";

    sector.items.forEach(function (item, index) {
      var li = document.createElement("li");
      li.style.setProperty("--i", String(index));

      var title = document.createElement("b");
      title.textContent = item[0];

      var desc = document.createElement("span");
      desc.textContent = item[1];

      li.appendChild(title);
      li.appendChild(desc);
      list.appendChild(li);
    });

    tabs.forEach(function (tab) {
      var isActive = tab === activeTab;
      tab.setAttribute("aria-selected", String(isActive));
      tab.tabIndex = isActive ? 0 : -1;
    });

    if (activeTab) panel.setAttribute("aria-labelledby", activeTab.id);
  }

  if (tabs.length && list && note) {
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () { paint(tab.dataset.sector, tab); });

      tab.addEventListener("keydown", function (event) {
        var index = tabs.indexOf(tab);
        var next = null;

        if (event.key === "ArrowRight" || event.key === "ArrowDown") {
          next = tabs[(index + 1) % tabs.length];
        } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
          next = tabs[(index - 1 + tabs.length) % tabs.length];
        } else if (event.key === "Home") {
          next = tabs[0];
        } else if (event.key === "End") {
          next = tabs[tabs.length - 1];
        }

        if (next) {
          event.preventDefault();
          next.focus();
          paint(next.dataset.sector, next);
        }
      });
    });

    paint("gastro", tabs[0]);
  }

  /* ---------------- contact form -> mailto ---------------- */
  var form = document.getElementById("contactForm");
  var formNote = document.getElementById("formNote");

  if (form && formNote) {
    var defaultNote = formNote.textContent;

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var nombre = form.nombre.value.trim();
      var negocio = form.negocio.value.trim();
      var mensaje = form.mensaje.value.trim();

      if (!nombre || !negocio || !mensaje) {
        formNote.textContent = "Completá los tres campos y volvé a intentar.";
        formNote.classList.add("is-error");
        var empty = [form.nombre, form.negocio, form.mensaje].filter(function (f) { return !f.value.trim(); })[0];
        if (empty) empty.focus();
        return;
      }

      formNote.textContent = defaultNote;
      formNote.classList.remove("is-error");

      var subject = "Proyecto — " + negocio;
      var body = [
        "Nombre: " + nombre,
        "Negocio: " + negocio,
        "",
        "Qué necesita:",
        mensaje,
        "",
        "— Enviado desde la web de D&N Labs"
      ].join("\n");

      window.location.href =
        "mailto:equipo.dnlabs@gmail.com?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(body);
    });
  }
})();
