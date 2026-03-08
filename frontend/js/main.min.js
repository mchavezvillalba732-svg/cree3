const API_BASE = `${window.location.origin}/api`;
const FALLBACK_POSTS = [
  {
    titulo: "Nueva biblioteca inaugurada",
    resumen: "Nuevos espacios de lectura y recursos para toda la comunidad educativa.",
    contenido: "Nuevos espacios de lectura y recursos para toda la comunidad educativa.",
    imagen_url: "/blog-cree/assets/images/noticia1.jpg",
    category_name: "Institucional",
    created_at: new Date().toISOString()
  },
  {
    titulo: "Ganadores de olimpiadas regionales",
    resumen: "Estudiantes del CREE obtuvieron destacada participacion en ciencias.",
    contenido: "Estudiantes del CREE obtuvieron destacada participacion en ciencias.",
    imagen_url: "/blog-cree/assets/images/noticia2.jpg",
    category_name: "Academico",
    created_at: new Date().toISOString()
  }
];
const FALLBACK_EVENTS = [
  {
    titulo: "Feria de Ciencias Anual",
    descripcion: "Presentacion de proyectos interdisciplinarios.",
    fecha_evento: "2026-10-25",
    lugar: "Gimnasio principal"
  },
  {
    titulo: "Reunion de Padres y Maestros",
    descripcion: "Espacio de seguimiento academico y convivencia.",
    fecha_evento: "2026-11-12",
    lugar: "Salon de actos"
  }
];
const FALLBACK_CATEGORIES = [
  { id: 1, nombre: "Institucional" },
  { id: 2, nombre: "Academico" },
  { id: 3, nombre: "Cultural" }
];
const FALLBACK_ADMIN_SECTIONS = [
  {
    id: 1,
    titulo: "Comunicado de Direccion",
    categoria: "Institucional",
    contenido: "Esta seccion fue publicada por el equipo administrativo del portal.",
    publicado: 1
  }
];
const FALLBACK_TEACHERS = [
  { id: 1, nombre: "Prof. Alejandro Garcia", materia: "Matematicas", biografia: "Licenciado en Ciencias Exactas. 12 anios de experiencia en estrategias de aprendizaje logico y resolucion de problemas.", especialidad: "Algebra y Geometria", imagen_url: "/blog-cree/assets/images/galeria1.jpg" },
  { id: 2, nombre: "Prof. Elena Martinez", materia: "Literatura", biografia: "Docente de Lengua y Literatura. Dirige talleres de escritura creativa y lectura critica para secundaria.", especialidad: "Comprension lectora y redaccion academica", imagen_url: "/blog-cree/assets/images/galeria2.jpg" },
  { id: 3, nombre: "Prof. Ricardo Rios", materia: "Ciencias Naturales", biografia: "Promotor de laboratorios practicos y proyectos de ciencia aplicada con tecnologia educativa.", especialidad: "Biologia y metodologia cientifica", imagen_url: "/blog-cree/assets/images/noticia2.jpg" }
];
let categoriesCache = [];
let adminSectionsCache = [];

async function loadComponent(selector, path) {
  const el = document.querySelector(selector);
  if (!el) return;
  const html = await fetch(path).then((r) => r.text());
  el.innerHTML = html;
  initNavMenu();
  initThemeToggle();
}

function initNavMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const links = document.querySelector(".nav-links");
  if (!toggle || !links) return;
  toggle.addEventListener("click", () => links.classList.toggle("open"));
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("cree_theme", theme);
  const btn = document.querySelector("#themeToggle");
  if (btn) btn.textContent = theme === "dark" ? "Modo claro" : "Modo oscuro";
}

function initThemeToggle() {
  const current = localStorage.getItem("cree_theme") || "light";
  applyTheme(current);
  const btn = document.querySelector("#themeToggle");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const next = (localStorage.getItem("cree_theme") || "light") === "light" ? "dark" : "light";
    applyTheme(next);
  });
}

function toData(value) {
  return encodeURIComponent(String(value || ""));
}

function createFloatingItem({ id, type, title, category, content, meta }) {
  return `<button type="button" class="floating-item open-floating" data-id="${id || ""}" data-type="${type || ""}" data-title="${toData(title)}" data-category="${toData(category)}" data-content="${toData(content)}" data-meta="${toData(meta)}">${title}</button>`;
}

function createPostCard(post) {
  return createFloatingItem({
    id: post.id,
    type: "post",
    title: post.titulo,
    category: post.category_name || "Institucional",
    content: post.contenido || post.resumen || "",
    meta: new Date(post.created_at).toLocaleDateString("es-PY")
  });
}

function createEventCard(event) {
  return createFloatingItem({
    id: event.id || "",
    type: "event",
    title: event.titulo,
    category: "Evento",
    content: event.descripcion || "",
    meta: `${new Date(event.fecha_evento).toLocaleDateString("es-PY")} - ${event.lugar || "CREE"}`
  });
}

function createEventRow(event) {
  return createEventCard(event);
}

async function fetchData(endpoint) {
  const response = await fetch(`${API_BASE}${endpoint}`);
  if (!response.ok) throw new Error("Error consultando API");
  return response.json();
}

function showSkeleton(container, count = 3) {
  container.innerHTML = "";
  for (let i = 0; i < count; i += 1) {
    container.innerHTML += "<div class=\"skeleton\"></div>";
  }
}

async function loadPosts(selector, limit = null) {
  const container = document.querySelector(selector);
  if (!container) return;
  showSkeleton(container, 2);
  try {
    const posts = await fetchData("/posts");
    const data = limit ? posts.slice(0, limit) : posts;
    container.innerHTML = data.map(createPostCard).join("");
  } catch (_err) {
    const data = limit ? FALLBACK_POSTS.slice(0, limit) : FALLBACK_POSTS;
    container.innerHTML = data.map(createPostCard).join("");
  }
}

async function loadEvents(selector, limit = null) {
  const container = document.querySelector(selector);
  if (!container) return;
  showSkeleton(container, 2);
  try {
    const events = await fetchData("/events");
    const data = limit ? events.slice(0, limit) : events;
    if (selector === "#eventsHome") {
      container.innerHTML = data.map(createEventRow).join("");
      return;
    }
    container.innerHTML = data.map(createEventCard).join("");
  } catch (_err) {
    const data = limit ? FALLBACK_EVENTS.slice(0, limit) : FALLBACK_EVENTS;
    if (selector === "#eventsHome") {
      container.innerHTML = data.map(createEventRow).join("");
      return;
    }
    container.innerHTML = data.map(createEventCard).join("");
  }
}

async function loadCategories(selector) {
  const container = document.querySelector(selector);
  if (!container) return;
  const categories = categoriesCache.length ? categoriesCache : FALLBACK_CATEGORIES;
  container.innerHTML = categories
    .map((c) => `<button type="button" class="category-pill category-btn" data-category="${c.nombre}">${c.nombre}</button>`)
    .join("");
}

function attachCategoryFilterEvents() {
  const buttons = document.querySelectorAll(".category-btn");
  if (!buttons.length) return;
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = btn.dataset.category || "";
      document.querySelectorAll(".category-btn").forEach((b) => b.classList.toggle("active", b.dataset.category === category));
      renderAdminSectionsByCategory(category);
      const target = document.querySelector("#adminSectionsHome");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function renderAdminSectionsByCategory(category) {
  const container = document.querySelector("#adminSectionsHome");
  const sectionWrap = document.querySelector("#adminSectionsSection");
  if (!container) return;
  const label = document.querySelector("#sectionFilterLabel");
  const selected = (category || "").trim().toLowerCase();
  const rows = selected
    ? adminSectionsCache.filter((s) => String(s.categoria || "General").trim().toLowerCase() === selected)
    : adminSectionsCache;

  if (sectionWrap) sectionWrap.style.display = rows.length ? "" : "none";
  if (label) label.textContent = `Mostrando: ${selected ? category : "Todas las categorias"}`;

  if (!rows.length) {
    container.innerHTML = "";
    return;
  }

  container.innerHTML = rows
    .map((s) =>
      createFloatingItem({
        id: s.id || "",
        type: "section",
        title: s.titulo,
        category: s.categoria || "General",
        content: s.contenido,
        meta: "Publicado por Administracion"
      })
    )
    .join("");
}

async function loadCategoriesFromApi() {
  try {
    categoriesCache = await fetchData("/categories");
  } catch (_err) {
    categoriesCache = FALLBACK_CATEGORIES;
  }
}

async function loadAdminSections() {
  try {
    adminSectionsCache = await fetchData("/sections/public");
  } catch (_err) {
    adminSectionsCache = FALLBACK_ADMIN_SECTIONS;
  }
  const sectionWrap = document.querySelector("#adminSectionsSection");
  if (sectionWrap) sectionWrap.style.display = adminSectionsCache.length ? "" : "none";
  renderAdminSectionsByCategory("");
}

function renderTeacherCard(t, open = false) {
  return `<details class="profile-tile" ${open ? "open" : ""}>
    <summary>
      <img src="${t.imagen_url || "/blog-cree/assets/images/galeria1.jpg"}" alt="${t.nombre}" loading="lazy" />
      <h3>${t.nombre}</h3>
      <small>${t.materia || ""}</small>
    </summary>
    <div class="profile-body">
      <p>${t.biografia || ""}</p>
      <p><strong>Especialidad:</strong> ${t.especialidad || "General"}.</p>
    </div>
  </details>`;
}

async function loadTeachers(selector) {
  const container = document.querySelector(selector);
  if (!container) return;
  try {
    const rows = await fetchData("/teachers");
    container.innerHTML = rows.map((t, i) => renderTeacherCard(t, i === 0)).join("");
  } catch (_error) {
    container.innerHTML = FALLBACK_TEACHERS.map((t, i) => renderTeacherCard(t, i === 0)).join("");
  }
}

function setupParallax() {
  const hero = document.querySelector(".hero-banner");
  if (!hero) return;
  window.addEventListener("scroll", () => {
    const y = window.scrollY * 0.12;
    hero.style.setProperty("--parallax", `${y}px`);
  });
}

function setupLogin() {
  const form = document.querySelector("#loginForm");
  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = document.querySelector("#username").value.trim();
    const password = document.querySelector("#password").value;
    const msg = document.querySelector("#loginMsg");

    try {
      const response = await fetch(`${API_BASE}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Error de login");

      localStorage.setItem("cree_token", data.token);
      localStorage.setItem("cree_user", JSON.stringify(data.user));
      msg.textContent = "Acceso concedido. Redirigiendo...";
      setTimeout(() => {
        window.location.href = data.user.role === "admin" ? "/blog-cree/admin/dashboard.html" : "/blog-cree/index.html";
      }, 700);
    } catch (error) {
      msg.textContent = error.message;
    }
  });
}

function setupFloatingModal() {
  if (document.querySelector("#floatingModal")) return;

  const modal = document.createElement("div");
  modal.id = "floatingModal";
  modal.className = "floating-modal";
  modal.innerHTML = `
    <div class="floating-modal-backdrop" data-close-modal="1"></div>
    <div class="floating-modal-window" role="dialog" aria-modal="true" aria-label="Detalle">
      <button type="button" class="floating-modal-close" data-close-modal="1" aria-label="Cerrar">×</button>
      <small id="floatingModalCategory" class="chip"></small>
      <h3 id="floatingModalTitle"></h3>
      <p id="floatingModalContent"></p>
      <small id="floatingModalMeta"></small>
      <div id="floatingModalInteractions" class="modal-interactions" style="display:none;">
        <div class="modal-like-row">
          <button type="button" id="modalLikeBtn" class="admin-btn">Like</button>
          <span id="modalLikeCount">0 likes</span>
        </div>
        <div id="modalCommentsList" class="modal-comments"></div>
        <form id="modalCommentForm" class="modal-comment-form">
          <textarea id="modalCommentInput" placeholder="Escribe un comentario..." maxlength="500"></textarea>
          <button type="submit" class="admin-btn">Comentar</button>
        </form>
        <p id="modalCommentHint" class="filter-label" style="display:none;">Inicia sesion para comentar y dar like.</p>
      </div>
    </div>`;
  document.body.appendChild(modal);

  async function renderInteractions(type, entityId) {
    const basePath = type === "event" ? "events" : "posts";
    const interactions = document.querySelector("#floatingModalInteractions");
    const list = document.querySelector("#modalCommentsList");
    const likeCount = document.querySelector("#modalLikeCount");
    const likeBtn = document.querySelector("#modalLikeBtn");
    const commentForm = document.querySelector("#modalCommentForm");
    const hint = document.querySelector("#modalCommentHint");
    const token = localStorage.getItem("cree_token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    interactions.style.display = "";
    list.innerHTML = "Cargando comentarios...";

    try {
      const likesRes = await fetch(`${API_BASE}/${basePath}/${entityId}/likes`, { headers });
      const likes = await likesRes.json();
      likeCount.textContent = `${likes.count || 0} likes`;
      likeBtn.textContent = likes.liked ? "Quitar like" : "Like";
    } catch (_error) {
      likeCount.textContent = "0 likes";
      likeBtn.textContent = "Like";
    }

    try {
      const commentsRes = await fetch(`${API_BASE}/${basePath}/${entityId}/comments`);
      const comments = await commentsRes.json();
      if (!comments.length) {
        list.innerHTML = "<p>Sin comentarios todavia.</p>";
      } else {
        list.innerHTML = comments
          .slice(0, 20)
          .map((c) => `<div class=\"modal-comment-item\"><strong>${c.username || "Usuario"}</strong><p>${c.contenido}</p></div>`)
          .join("");
      }
    } catch (_error) {
      list.innerHTML = "<p>No se pudieron cargar comentarios.</p>";
    }

    if (!token) {
      commentForm.style.display = "none";
      likeBtn.disabled = true;
      hint.style.display = "";
      return;
    }

    commentForm.style.display = "";
    likeBtn.disabled = false;
    hint.style.display = "none";

    likeBtn.onclick = async () => {
      const req = await fetch(`${API_BASE}/${basePath}/${entityId}/likes/toggle`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!req.ok) return;
      const data = await req.json();
      likeCount.textContent = `${data.count || 0} likes`;
      likeBtn.textContent = data.liked ? "Quitar like" : "Like";
    };

    commentForm.onsubmit = async (e) => {
      e.preventDefault();
      const input = document.querySelector("#modalCommentInput");
      const contenido = input.value.trim();
      if (!contenido) return;
      const req = await fetch(`${API_BASE}/${basePath}/${entityId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ contenido })
      });
      if (!req.ok) return;
      input.value = "";
      await renderInteractions(type, entityId);
    };
  }

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest(".open-floating");
    if (trigger) {
      const type = trigger.dataset.type || "";
      const id = trigger.dataset.id || "";
      const title = decodeURIComponent(trigger.dataset.title || "");
      const category = decodeURIComponent(trigger.dataset.category || "");
      const content = decodeURIComponent(trigger.dataset.content || "");
      const meta = decodeURIComponent(trigger.dataset.meta || "");

      document.querySelector("#floatingModalTitle").textContent = title;
      document.querySelector("#floatingModalCategory").textContent = category;
      document.querySelector("#floatingModalContent").textContent = content;
      document.querySelector("#floatingModalMeta").textContent = meta;
      document.querySelector("#floatingModalInteractions").style.display = "none";

      modal.classList.add("open");
      if ((type === "post" || type === "event") && id) {
        renderInteractions(type, id);
      }
      return;
    }

    if (e.target.closest("[data-close-modal='1']")) {
      modal.classList.remove("open");
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") modal.classList.remove("open");
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  setupFloatingModal();
  await loadComponent("#navbar-placeholder", "/blog-cree/components/Navbar.html");
  setupParallax();
  setupLogin();
  await loadPosts("#postsHome", 2);
  await loadPosts("#postsPage");
  await loadEvents("#eventsHome", 2);
  await loadEvents("#eventsPage");
  await loadCategoriesFromApi();
  await loadCategories("#categoriesTop");
  attachCategoryFilterEvents();
  await loadAdminSections();
  await loadTeachers("#teachersGrid");
});
