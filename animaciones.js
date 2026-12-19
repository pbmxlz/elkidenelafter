/* ==================================================
   ANIMACIONES - ELKIDENELAFTER
   Solo agrega clases; no toca contenido, rutas ni
   la función cambiarSlide().
================================================== */
(function () {
    "use strict";

    var doc = document;
    var root = doc.documentElement;
    var header = doc.querySelector("header");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- NAV: sección actual ---------- */

    var navLinks = Array.prototype.slice.call(doc.querySelectorAll('nav a[href^="#"]'));
    var secciones = [];

    navLinks.forEach(function (link) {
        var destino = doc.querySelector(link.getAttribute("href"));
        if (destino) secciones.push({ link: link, el: destino });
    });

    function marcar(link) {
        navLinks.forEach(function (l) {
            var on = l === link;
            l.classList.toggle("is-active", on);
            if (on) l.setAttribute("aria-current", "location");
            else l.removeAttribute("aria-current");
        });
    }

    if ("IntersectionObserver" in window && secciones.length) {
        var navObs = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                secciones.forEach(function (s) {
                    if (s.el === entry.target) marcar(s.link);
                });
            });
        }, { rootMargin: "-40% 0px -55% 0px" });

        secciones.forEach(function (s) { navObs.observe(s.el); });
    }

    /* ---------- Scroll: header + progreso + sección final ---------- */

    var ticking = false;

    function alScroll() {
        if (ticking) return;
        ticking = true;

        requestAnimationFrame(function () {
            var y = window.pageYOffset || root.scrollTop;
            var max = root.scrollHeight - window.innerHeight;

            if (header) {
                header.classList.toggle("scrolled", y > 20);
                header.style.setProperty("--p", max > 0 ? Math.min(y / max, 1) : 0);
            }

            if (secciones.length) {
                if (y < 80) {
                    marcar(null);
                } else if (max > 0 && y >= max - 4) {
                    marcar(secciones[secciones.length - 1].link);
                }
            }

            ticking = false;
        });
    }

    window.addEventListener("scroll", alScroll, { passive: true });
    window.addEventListener("resize", alScroll);
    alScroll();

    /* ---------- Aparición al entrar en pantalla (una sola vez) ---------- */

    if (reduce || !("IntersectionObserver" in window)) return;

    root.classList.add("js-anim");

    var objetivos = doc.querySelectorAll(
        "section h2, .videos-subtitulo, .categoria-video, .item, .ver-mas, .footer-col"
    );

    var obs = new IntersectionObserver(function (entries) {
        var n = 0;

        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;

            var el = entry.target;
            el.style.setProperty("--d", Math.min(n, 6) * 80 + "ms"); /* escalonado */
            el.classList.add("in");
            obs.unobserve(el);
            n++;
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    Array.prototype.forEach.call(objetivos, function (el) {
        el.classList.add("rv");
        obs.observe(el);
    });
})();


/* ==================================================
   INTRO (solo en la página con #hero, una vez por sesión)
   Usa el logo y el título que ya están en la página.
   Para verla de nuevo: index.html?intro
================================================== */
(function () {
    "use strict";

    var doc = document;
    var root = doc.documentElement;
    var hero = doc.querySelector("#hero");

    if (!hero) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var forzar = /[?&]intro\b/.test(window.location.search);

    try {
        if (!forzar && sessionStorage.getItem("intro-visto")) return;
        sessionStorage.setItem("intro-visto", "1");
    } catch (e) { /* sin storage: se muestra igual */ }

    var logoOriginal = doc.querySelector(".logo img");
    var h1 = hero.querySelector("h1");
    var nombre = h1 ? h1.textContent.trim() : "";

    var intro = doc.createElement("div");
    intro.className = "intro";
    intro.setAttribute("aria-hidden", "true");

    var arriba = doc.createElement("div");
    arriba.className = "intro-panel intro-top";
    var abajo = doc.createElement("div");
    abajo.className = "intro-panel intro-bottom";
    var centro = doc.createElement("div");
    centro.className = "intro-center";

    if (logoOriginal) {
        var logo = doc.createElement("img");
        logo.className = "intro-logo";
        logo.src = logoOriginal.getAttribute("src");
        logo.alt = "";
        logo.onerror = function () { logo.style.display = "none"; };
        centro.appendChild(logo);
    }

    var texto = doc.createElement("div");
    texto.className = "intro-name";
    nombre.split("").forEach(function (c, i) {
        var s = doc.createElement("span");
        s.textContent = c === " " ? "\u00a0" : c;
        s.style.setProperty("--i", i);
        texto.appendChild(s);
    });
    centro.appendChild(texto);

    var linea = doc.createElement("div");
    linea.className = "intro-line";
    linea.appendChild(doc.createElement("i"));
    centro.appendChild(linea);

    intro.appendChild(arriba);
    intro.appendChild(abajo);
    intro.appendChild(centro);

    root.classList.add("intro-on");
    doc.body.appendChild(intro);
    window.scrollTo(0, 0);

    var cerrada = false;
    var timer;

    function salir() {
        if (cerrada) return;
        cerrada = true;
        clearTimeout(timer);
        intro.classList.add("out");
        setTimeout(function () { root.classList.remove("intro-on"); }, 650);
        setTimeout(function () { intro.remove(); }, 1500);
    }

    timer = setTimeout(salir, 2600);
    intro.addEventListener("click", salir);
    doc.addEventListener("keydown", salir, { once: true });
})();
