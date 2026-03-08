const API_BASE = `${window.location.origin}/api`;
const token = localStorage.getItem("cree_token");
const user = JSON.parse(localStorage.getItem("cree_user") || "{}");

if (!token || user.role !== "admin") {
  window.location.href = "/blog-cree/login.html";
}

const headers = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`
};

const state = {
  posts: [],
  events: [],
  categories: [],
  users: [],
  sections: [],
  postMetrics: {},
  eventMetrics: {},
  teachers: []
};

function isAdminRole(userItem) {
  return String(userItem?.role || "usuario").trim().toLowerCase() === "admin";
}

function setStatus(message, type = "info") {
  const el = document.querySelector("#adminStatus");
  if (!el) return;
  el.textContent = message;
  el.className = `admin-status ${type}`;
}

function addActivity(message) {
  const list = document.querySelector("#activityLog");
  if (!list) return;
  const item = document.createElement("li");
  item.textContent = `${new Date().toLocaleTimeString("es-PY")}: ${message}`;
  list.prepend(item);
  const nodes = list.querySelectorAll("li");
  if (nodes.length > 12) nodes[nodes.length - 1].remove();
}

async function api(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: options.headers || headers
  });

  const raw = await response.text();
  let data = {};
  try {
    data = raw ? JSON.parse(raw) : {};
  } catch (_error) {
    data = { message: raw || "Respuesta invalida del servidor" };
  }

  if (!response.ok) {
    const detail = data?.errors?.[0]?.msg || data?.message || `HTTP ${response.status}`;
    throw new Error(detail);
  }
  return data;
}

function formToJson(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("cree_theme", theme);
  const btn = document.querySelector("#themeToggleAdmin");
  if (btn) btn.textContent = theme === "dark" ? "Modo claro" : "Modo oscuro";
}

function initThemeToggle() {
  const current = localStorage.getItem("cree_theme") || "light";
  applyTheme(current);
  document.querySelector("#themeToggleAdmin")?.addEventListener("click", () => {
    const next = (localStorage.getItem("cree_theme") || "light") === "light" ? "dark" : "light";
    applyTheme(next);
  });
}

function buildItem(item, type) {
  const label = item.titulo || item.nombre || item.username;
  const metrics =
    type === "posts"
      ? (() => {
          const m = state.postMetrics[item.id] || { likes: 0, comments: 0 };
          return `<small class="post-metrics">Likes: ${m.likes} | Comentarios: ${m.comments}</small>`;
        })()
      : type === "events"
      ? (() => {
          const m = state.eventMetrics[item.id] || { likes: 0, comments: 0 };
          return `<small class="post-metrics">Likes: ${m.likes} | Comentarios: ${m.comments}</small>`;
        })()
      : "";
  const extra =
    type === "sections"
      ? `<button class="mini-btn" data-action="toggle-publish">${Number(item.publicado) === 1 ? "Ocultar" : "Publicar"}</button>`
      : "";
  return `<li data-type="${type}" data-id="${item.id}">
    <span>${label}${metrics}</span>
    <div>
      ${extra}
      <button class="mini-btn" data-action="edit">Editar</button>
      <button class="mini-btn danger" data-action="delete">Eliminar</button>
    </div>
  </li>`;
}

function drawList(id, data, type) {
  const el = document.querySelector(id);
  if (!el) return;
  if (!data.length) {
    if (type === "sections") {
      el.innerHTML = "<li class=\"empty-item\">No hay secciones admin todavia. Crea una en el formulario \"Seccion publicada por admin\".</li>";
      return;
    }
    el.innerHTML = "<li class=\"empty-item\">Sin registros por ahora.</li>";
    return;
  }
  el.innerHTML = data.slice(0, 25).map((item) => buildItem(item, type)).join("");
}

function filterData(term) {
  const q = term.toLowerCase().trim();
  if (!q) {
    drawList("#listPosts", state.posts, "posts");
    drawList("#listEvents", state.events, "events");
    drawList("#listCategories", state.categories, "categories");
    drawList("#listSections", state.sections, "sections");
    drawList("#listTeachers", state.teachers, "teachers");
    drawList("#listAdmins", state.users.filter((x) => isAdminRole(x)), "users");
    drawList("#listUsers", state.users.filter((x) => !isAdminRole(x)), "users");
    return;
  }

  drawList("#listPosts", state.posts.filter((x) => (x.titulo || "").toLowerCase().includes(q)), "posts");
  drawList("#listEvents", state.events.filter((x) => (x.titulo || "").toLowerCase().includes(q)), "events");
  drawList("#listCategories", state.categories.filter((x) => (x.nombre || "").toLowerCase().includes(q)), "categories");
  drawList("#listSections", state.sections.filter((x) => (x.titulo || "").toLowerCase().includes(q)), "sections");
  drawList("#listTeachers", state.teachers.filter((x) => (x.nombre || "").toLowerCase().includes(q)), "teachers");
  drawList(
    "#listAdmins",
    state.users.filter((x) => isAdminRole(x) && (x.username || "").toLowerCase().includes(q)),
    "users"
  );
  drawList(
    "#listUsers",
    state.users.filter((x) => !isAdminRole(x) && (x.username || "").toLowerCase().includes(q)),
    "users"
  );
}

function renderCategoryOptions() {
  const select = document.querySelector("#postCategorySelect");
  if (!select) return;
  const current = select.value;
  select.innerHTML = "<option value=\"\">Seleccionar categoria</option>";
  state.categories.forEach((cat) => {
    select.innerHTML += `<option value="${cat.id}">${cat.nombre}</option>`;
  });
  if (current) select.value = current;
}

async function refresh() {
  const [posts, events, categories, users, sections, teachers] = await Promise.all([
    api("/posts"),
    api("/events"),
    api("/categories"),
    api("/users"),
    api("/sections"),
    api("/teachers")
  ]);

  state.posts = posts;
  state.events = events;
  state.categories = categories;
  state.users = users;
  state.sections = sections;
  state.teachers = teachers;

  await Promise.all(
    state.posts.map(async (p) => {
      try {
        const [likes, comments] = await Promise.all([
          api(`/posts/${p.id}/likes`),
          api(`/posts/${p.id}/comments`)
        ]);
        state.postMetrics[p.id] = {
          likes: Number(likes.count || 0),
          comments: Array.isArray(comments) ? comments.length : 0
        };
      } catch (_error) {
        state.postMetrics[p.id] = { likes: 0, comments: 0 };
      }
    })
  );

  await Promise.all(
    state.events.map(async (ev) => {
      try {
        const [likes, comments] = await Promise.all([
          api(`/events/${ev.id}/likes`),
          api(`/events/${ev.id}/comments`)
        ]);
        state.eventMetrics[ev.id] = {
          likes: Number(likes.count || 0),
          comments: Array.isArray(comments) ? comments.length : 0
        };
      } catch (_error) {
        state.eventMetrics[ev.id] = { likes: 0, comments: 0 };
      }
    })
  );

  document.querySelector("#statPosts").textContent = posts.length;
  document.querySelector("#statEvents").textContent = events.length;
  document.querySelector("#statCategories").textContent = categories.length;
  document.querySelector("#statUsers").textContent = users.length;
  document.querySelector("#statAdmins").textContent = users.filter((u) => isAdminRole(u)).length;

  renderCategoryOptions();
  filterData(document.querySelector("#searchAdmin")?.value || "");
  setStatus("Datos actualizados correctamente.", "ok");
}

async function submitHandler(formId, path, label) {
  document.querySelector(formId)?.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await api(path, { method: "POST", body: JSON.stringify(formToJson(e.target)) });
      e.target.reset();
      await refresh();
      addActivity(`${label} creado`);
    } catch (error) {
      setStatus(error.message, "error");
      addActivity(`Error en ${label.toLowerCase()}: ${error.message}`);
    }
  });
}

function endpointFor(type) {
  if (type === "posts") return "/posts/";
  if (type === "events") return "/events/";
  if (type === "categories") return "/categories/";
  if (type === "users") return "/users/";
  if (type === "sections") return "/sections/";
  if (type === "teachers") return "/teachers/";
  return "";
}

function sourceFor(type) {
  if (type === "posts") return state.posts;
  if (type === "events") return state.events;
  if (type === "categories") return state.categories;
  if (type === "users") return state.users;
  if (type === "sections") return state.sections;
  if (type === "teachers") return state.teachers;
  return [];
}

async function editItem(type, id) {
  const item = sourceFor(type).find((x) => String(x.id) === String(id));
  if (!item) return;

  const endpoint = endpointFor(type);
  if (!endpoint) return;

  let payload = {};
  if (type === "posts") {
    payload = {
      titulo: prompt("Titulo", item.titulo) || item.titulo,
      contenido: prompt("Contenido", item.contenido || "") || item.contenido || "",
      resumen: prompt("Resumen", item.resumen || "") || item.resumen || "",
      imagen_url: prompt("Imagen URL", item.imagen_url || "") || item.imagen_url || "",
      categoria_id: Number(prompt("Categoria ID", item.categoria_id || 1) || item.categoria_id || 1)
    };
  }
  if (type === "events") {
    payload = {
      titulo: prompt("Titulo", item.titulo) || item.titulo,
      descripcion: prompt("Descripcion", item.descripcion || "") || item.descripcion || "",
      fecha_evento: prompt("Fecha (YYYY-MM-DD)", (item.fecha_evento || "").slice(0, 10)) || (item.fecha_evento || "").slice(0, 10),
      lugar: prompt("Lugar", item.lugar || "") || item.lugar || "",
      imagen_url: item.imagen_url || ""
    };
  }
  if (type === "categories") {
    payload = {
      nombre: prompt("Nombre", item.nombre) || item.nombre,
      descripcion: prompt("Descripcion", item.descripcion || "") || item.descripcion || ""
    };
  }
  if (type === "users") {
    payload = {
      username: prompt("Usuario", item.username) || item.username,
      email: prompt("Email", item.email || "") || item.email || "",
      role: prompt("Rol (admin/usuario)", item.role || "usuario") || item.role || "usuario"
    };
  }
  if (type === "sections") {
    payload = {
      titulo: prompt("Titulo", item.titulo) || item.titulo,
      categoria: prompt("Categoria", item.categoria || "General") || item.categoria || "General",
      contenido: prompt("Contenido", item.contenido || "") || item.contenido || "",
      publicado: Number(item.publicado) === 1 ? 1 : 0
    };
  }
  if (type === "teachers") {
    payload = {
      nombre: prompt("Nombre", item.nombre) || item.nombre,
      materia: prompt("Materia", item.materia || "") || item.materia || "",
      especialidad: prompt("Especialidad", item.especialidad || "") || item.especialidad || "",
      imagen_url: prompt("Imagen URL", item.imagen_url || "") || item.imagen_url || "",
      biografia: prompt("Biografia", item.biografia || "") || item.biografia || ""
    };
  }

  try {
    await api(endpoint + id, { method: "PUT", body: JSON.stringify(payload) });
    await refresh();
    addActivity(`Registro ${type} #${id} actualizado`);
  } catch (error) {
    setStatus(error.message, "error");
  }
}

document.addEventListener("click", async (e) => {
  const action = e.target?.dataset?.action;
  if (!action) return;

  const li = e.target.closest("li[data-type][data-id]");
  if (!li) return;

  const type = li.dataset.type;
  const id = li.dataset.id;
  const endpoint = endpointFor(type);

  if (action === "delete") {
    if (!confirm("Eliminar registro?")) return;
    try {
      await api(endpoint + id, { method: "DELETE" });
      await refresh();
      addActivity(`Registro ${type} #${id} eliminado`);
    } catch (error) {
      setStatus(error.message, "error");
    }
    return;
  }

  if (action === "toggle-publish") {
    const item = sourceFor(type).find((x) => String(x.id) === String(id));
    if (!item || type !== "sections") return;
    try {
      await api(endpoint + id, {
        method: "PUT",
        body: JSON.stringify({
          titulo: item.titulo,
          categoria: item.categoria || "General",
          contenido: item.contenido,
          publicado: Number(item.publicado) === 1 ? 0 : 1
        })
      });
      await refresh();
      addActivity(`Seccion #${id} ${Number(item.publicado) === 1 ? "ocultada" : "publicada"}`);
    } catch (error) {
      setStatus(error.message, "error");
    }
    return;
  }

  if (action === "edit") {
    await editItem(type, id);
  }
});

document.querySelector("#searchAdmin")?.addEventListener("input", (e) => {
  filterData(e.target.value);
});

document.querySelector("#refreshBtn")?.addEventListener("click", () => refresh().catch((err) => setStatus(err.message, "error")));

document.querySelector("#logoutBtn")?.addEventListener("click", () => {
  localStorage.removeItem("cree_token");
  localStorage.removeItem("cree_user");
  window.location.href = "/blog-cree/login.html";
});

submitHandler("#postForm", "/posts", "Noticia");
submitHandler("#eventForm", "/events", "Evento");
submitHandler("#categoryForm", "/categories", "Categoria");
submitHandler("#userForm", "/users", "Usuario");
submitHandler("#sectionForm", "/sections", "Seccion");
submitHandler("#teacherForm", "/teachers", "Profesor");

document.querySelector("#quickAddCategoryBtn")?.addEventListener("click", async () => {
  const nombre = (document.querySelector("#quickCategoryName")?.value || "").trim();
  const descripcion = (document.querySelector("#quickCategoryDesc")?.value || "").trim();
  if (!nombre) {
    setStatus("Ingrese nombre de categoria.", "error");
    return;
  }
  try {
    const created = await api("/categories", {
      method: "POST",
      body: JSON.stringify({ nombre, descripcion })
    });
    await refresh();
    const select = document.querySelector("#postCategorySelect");
    if (select) select.value = String(created.id);
    document.querySelector("#quickCategoryName").value = "";
    document.querySelector("#quickCategoryDesc").value = "";
    addActivity(`Categoria creada: ${created.nombre}`);
  } catch (error) {
    setStatus(error.message, "error");
  }
});

initThemeToggle();
refresh().catch((err) => setStatus(err.message, "error"));

