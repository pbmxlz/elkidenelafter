import { createClient } from "https://esm.sh/@supabase/supabase-js@2.121.0";

/*
  ELKIDENELAFTER - Likes públicos del portfolio
  La clave publishable es apta para el navegador.
  Nunca colocar una service_role/secret key en GitHub Pages.
*/

const SUPABASE_URL = "https://gxduuqiurpipebbmthvf.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_S1Ih6H9AMpKvNtQTBNEQtA_4rBrVFT-";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const STORAGE_KEY = "elkidenelafter_visitor_id";

function createVisitorId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }

  // Fallback UUID v4 para navegadores que no implementen crypto.randomUUID.
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const random = Math.random() * 16 | 0;
    const value = char === "x" ? random : (random & 0x3 | 0x8);
    return value.toString(16);
  });
}

function getVisitorId() {
  let visitorId = localStorage.getItem(STORAGE_KEY);

  if (!visitorId) {
    visitorId = createVisitorId();
    localStorage.setItem(STORAGE_KEY, visitorId);
  }

  return visitorId;
}

const visitorId = getVisitorId();
const cards = [...document.querySelectorAll("[data-like-id]")];

function setCardState(card, liked, count) {
  const button = card.querySelector(".like-button");
  const countElement = card.querySelector(".like-count");

  if (!button || !countElement) return;

  button.setAttribute("aria-pressed", String(liked));
  button.setAttribute("aria-label", liked ? "Quitar me gusta" : "Me gusta");
  countElement.textContent = String(count);
}

async function loadCardState(card) {
  const workId = card.dataset.likeId;
  const button = card.querySelector(".like-button");

  if (!workId || !button) return;

  button.disabled = true;

  try {
    // La consulta HEAD obtiene el total sin descargar la lista de visitantes.
    const [{ count, error: countError }, { data: ownLike, error: ownError }] = await Promise.all([
      supabase
        .from("portfolio_likes")
        .select("work_id", { count: "exact", head: true })
        .eq("work_id", workId),

      supabase
        .from("portfolio_likes")
        .select("work_id")
        .eq("work_id", workId)
        .eq("visitor_id", visitorId)
        .maybeSingle()
    ]);

    if (countError) throw countError;
    if (ownError) throw ownError;

    setCardState(card, Boolean(ownLike), count ?? 0);
    button.disabled = false;
  } catch (error) {
    console.error(`No se pudieron cargar los likes de ${workId}:`, error);
    button.disabled = false;
    button.title = "No se pudieron cargar los likes. Revisá la conexión.";
  }
}

async function toggleLike(card) {
  const workId = card.dataset.likeId;
  const button = card.querySelector(".like-button");
  const countElement = card.querySelector(".like-count");

  if (!workId || !button || button.disabled) return;

  const wasLiked = button.getAttribute("aria-pressed") === "true";
  const oldCount = Number(countElement.textContent) || 0;

  button.disabled = true;

  try {
    if (wasLiked) {
      const { error } = await supabase
        .from("portfolio_likes")
        .delete()
        .eq("work_id", workId)
        .eq("visitor_id", visitorId);

      if (error) throw error;

      setCardState(card, false, Math.max(0, oldCount - 1));
    } else {
      const { error } = await supabase
        .from("portfolio_likes")
        .insert({
          work_id: workId,
          visitor_id: visitorId
        });

      // Si el mismo visitante ya había enviado el like, la clave primaria
      // compuesta evita duplicados.
      if (error && error.code !== "23505") throw error;

      setCardState(card, true, error?.code === "23505" ? oldCount : oldCount + 1);
    }
  } catch (error) {
    console.error(`No se pudo actualizar el like de ${workId}:`, error);
    button.title = "No se pudo guardar el like. Intentá nuevamente.";
  } finally {
    button.disabled = false;
  }
}

cards.forEach((card) => {
  const button = card.querySelector(".like-button");
  if (!button) return;

  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    toggleLike(card);
  });

  loadCardState(card);
});
