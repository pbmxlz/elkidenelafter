
/* =========================================================
   ELKIDENELAFTER — ANIMACIONES E INTERACCIONES
   Compatible con index.html y visuales.html
========================================================= */


/* =========================================================
   CONFIGURACIÓN GENERAL
========================================================= */

const indices = {
    editados: 1,
    videolyrics: 0,
    animaciones: 0
};


/* =========================================================
   INICIALIZACIÓN
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    iniciarAnimaciones();
    iniciarNavegacion();
    iniciarMenuMobile();
    iniciarVerMas();
    iniciarSliders();
    iniciarEfectosGaleria();

});


/* =========================================================
   ANIMACIONES DE APARICIÓN
========================================================= */

function iniciarAnimaciones() {

    const elementos = document.querySelectorAll(
        ".reveal, .intro, .item, .portada-disco, .single, .video-item"
    );

    if (!("IntersectionObserver" in window)) {
        elementos.forEach(elemento => {
            elemento.classList.add("visible");
        });
        return;
    }

    const observer = new IntersectionObserver((entradas, observer) => {

        entradas.forEach(entrada => {

            if (entrada.isIntersecting) {

                entrada.target.classList.add("visible");

                observer.unobserve(entrada.target);

            }

        });

    }, {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
    });

    elementos.forEach(elemento => {
        observer.observe(elemento);
    });

}


/* =========================================================
   NAVEGACIÓN SUAVE
========================================================= */

function iniciarNavegacion() {

    const enlaces = document.querySelectorAll('a[href^="#"]');

    enlaces.forEach(enlace => {

        enlace.addEventListener("click", evento => {

            const destino = enlace.getAttribute("href");

            if (!destino || destino === "#") return;

            const seccion = document.querySelector(destino);

            if (!seccion) return;

            evento.preventDefault();

            const header = document.querySelector("header");
            const alturaHeader = header ? header.offsetHeight : 0;

            const posicion =
                seccion.getBoundingClientRect().top +
                window.scrollY -
                alturaHeader;

            window.scrollTo({
                top: posicion,
                behavior: "smooth"
            });

            cerrarMenuMobile();

        });

    });

}


/* =========================================================
   MENÚ MOBILE
========================================================= */

function iniciarMenuMobile() {

    const botones = document.querySelectorAll(
        ".menu-toggle, .hamburguesa, .nav-toggle, .menu-btn, #menu-toggle"
    );

    const navegaciones = document.querySelectorAll(
        "header nav, .nav-links, .menu"
    );

    botones.forEach(boton => {

        boton.setAttribute("aria-label", "Abrir menú");
        boton.setAttribute("aria-expanded", "false");

        boton.addEventListener("click", () => {

            const menuAbierto = boton.classList.toggle("active");

            boton.setAttribute(
                "aria-expanded",
                menuAbierto ? "true" : "false"
            );

            navegaciones.forEach(nav => {
                nav.classList.toggle("active", menuAbierto);
            });

            document.body.classList.toggle("menu-abierto", menuAbierto);

        });

    });

    document.addEventListener("click", evento => {

        const estaEnBoton = evento.target.closest(
            ".menu-toggle, .hamburguesa, .nav-toggle, .menu-btn, #menu-toggle"
        );

        const estaEnMenu = evento.target.closest(
            "header nav, .nav-links, .menu"
        );

        if (!estaEnBoton && !estaEnMenu) {
            cerrarMenuMobile();
        }

    });

    window.addEventListener("resize", () => {

        if (window.innerWidth > 768) {
            cerrarMenuMobile();
        }

    });

}


function cerrarMenuMobile() {

    const botones = document.querySelectorAll(
        ".menu-toggle, .hamburguesa, .nav-toggle, .menu-btn, #menu-toggle"
    );

    const navegaciones = document.querySelectorAll(
        "header nav, .nav-links, .menu"
    );

    botones.forEach(boton => {
        boton.classList.remove("active");
        boton.setAttribute("aria-expanded", "false");
    });

    navegaciones.forEach(nav => {
        nav.classList.remove("active");
    });

    document.body.classList.remove("menu-abierto");

}


/* =========================================================
   BOTÓN VER MÁS — GALERÍA
========================================================= */

function iniciarVerMas() {

    const botones = document.querySelectorAll(
        ".btn-ver-mas, .ver-mas"
    );

    botones.forEach(boton => {

        boton.addEventListener("click", () => {

            const galeria = boton.closest("section")?.querySelector(".galeria")
                || document.querySelector(".galeria");

            if (!galeria) return;

            const elementosOcultos = galeria.querySelectorAll(
                ".item.oculto, .item.hidden, .item[hidden]"
            );

            if (elementosOcultos.length > 0) {

                elementosOcultos.forEach(elemento => {
                    elemento.classList.remove("oculto", "hidden");
                    elemento.removeAttribute("hidden");
                    elemento.classList.add("visible");
                });

                boton.textContent = "Ver menos";

            } else {

                const elementos = Array.from(
                    galeria.querySelectorAll(".item")
                );

                const cantidadInicial = Number(
                    galeria.dataset.visible || 6
                );

                const hayMasElementos = elementos.length > cantidadInicial;

                if (!hayMasElementos) return;

                const mostrandoTodos = elementos.every(
                    elemento => !elemento.classList.contains("oculto")
                    && !elemento.classList.contains("hidden")
                    && !elemento.hasAttribute("hidden")
                );

                if (mostrandoTodos) {

                    elementos.forEach((elemento, indice) => {

                        if (indice >= cantidadInicial) {
                            elemento.classList.add("oculto");
                        }

                    });

                    boton.textContent = "Ver más";

                }

            }

        });

    });

}


/* =========================================================
   SLIDERS DE VIDEOS
========================================================= */

function iniciarSliders() {

    const categorias = [
        "editados",
        "videolyrics",
        "animaciones"
    ];

    categorias.forEach(categoria => {

        actualizarSlide(categoria);

    });

    const botones = document.querySelectorAll(".slider-btn");

    botones.forEach(boton => {

        boton.addEventListener("click", () => {

            const categoria =
                boton.dataset.categoria ||
                boton.dataset.slider;

            const direccion = Number(
                boton.dataset.direccion ||
                boton.dataset.direction ||
                1
            );

            if (categoria && categorias.includes(categoria)) {
                cambiarSlide(categoria, direccion);
            }

        });

    });

}


/* =========================================================
   CAMBIAR SLIDE
========================================================= */

function cambiarSlide(categoria, direccion) {

    const elementos = document.querySelectorAll(
        `.video-item.${categoria}`
    );

    if (!elementos.length) return;

    const cantidad = elementos.length;

    if (indices[categoria] === undefined) {
        indices[categoria] = 0;
    }

    indices[categoria] += direccion;

    if (indices[categoria] >= cantidad) {
        indices[categoria] = 0;
    }

    if (indices[categoria] < 0) {
        indices[categoria] = cantidad - 1;
    }

    elementos.forEach(elemento => {
        detenerVideo(elemento);
    });

    actualizarSlide(categoria);

}


/* =========================================================
   ACTUALIZAR POSICIÓN DEL SLIDER
========================================================= */

function actualizarSlide(categoria) {

    const elementos = Array.from(
        document.querySelectorAll(`.video-item.${categoria}`)
    );

    if (!elementos.length) return;

    const indice = indices[categoria] || 0;

    const actual = elementos[indice];

    if (!actual) return;

    const slider = actual.closest(".videos-slider");

    if (slider) {

        const posicion = actual.offsetLeft;

        slider.style.transform = `translateX(-${posicion}px)`;

    }

    elementos.forEach((elemento, i) => {

        elemento.classList.toggle("active", i === indice);

        elemento.setAttribute(
            "aria-hidden",
            i === indice ? "false" : "true"
        );

    });

}


/* =========================================================
   DETENER VIDEOS
========================================================= */

function detenerVideo(item) {

    if (!item) return;

    const iframes = item.querySelectorAll("iframe");

    iframes.forEach(iframe => {

        const src = iframe.src;

        if (src.includes("youtube.com") || src.includes("youtube-nocookie.com")) {

            iframe.contentWindow?.postMessage(
                JSON.stringify({
                    event: "command",
                    func: "pauseVideo",
                    args: []
                }),
                "*"
            );

        }

        if (src.includes("player.vimeo.com")) {

            iframe.contentWindow?.postMessage(
                JSON.stringify({
                    method: "pause"
                }),
                "*"
            );

        }

    });

    const videos = item.querySelectorAll("video");

    videos.forEach(video => {
        video.pause();
    });

}


/* =========================================================
   EFECTOS DE GALERÍA
========================================================= */

function iniciarEfectosGaleria() {

    const portadas = document.querySelectorAll(".portada-disco");

    portadas.forEach(portada => {

        portada.addEventListener("mouseenter", () => {
            portada.classList.add("hovered");
        });

        portada.addEventListener("mouseleave", () => {
            portada.classList.remove("hovered");
        });

    });

}


/* =========================================================
   ACCESIBILIDAD — TECLADO
========================================================= */

document.addEventListener("keydown", evento => {

    if (evento.key === "Escape") {
        cerrarMenuMobile();
    }

});


/* =========================================================
   FUNCIONES GLOBALES
   Compatibilidad con onclick del HTML
========================================================= */

window.cambiarSlide = cambiarSlide;
window.detenerVideo = detenerVideo;
window.cerrarMenuMobile = cerrarMenuMobile;
