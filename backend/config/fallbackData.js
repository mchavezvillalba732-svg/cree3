const fs = require("fs");
const path = require("path");

const storeDir = path.join(__dirname, "..", "data");
const storeFile = path.join(storeDir, "fallback-store.json");

const defaultStore = {
  users: [
    { id: 1, username: "admin", email: "admin@cree.edu.py", password: "admin123", role: "admin" },
    { id: 2, username: "1", email: "1@cree.edu.py", password: "hola", role: "usuario" },
    { id: 3, username: "2", email: "2@cree.edu.py", password: "hola", role: "usuario" },
    { id: 4, username: "3", email: "3@cree.edu.py", password: "hola", role: "usuario" },
    { id: 5, username: "4", email: "4@cree.edu.py", password: "hola", role: "usuario" },
    { id: 6, username: "5", email: "5@cree.edu.py", password: "hola", role: "usuario" },
    { id: 7, username: "6", email: "6@cree.edu.py", password: "hola", role: "usuario" },
    { id: 8, username: "7", email: "7@cree.edu.py", password: "hola", role: "usuario" },
    { id: 9, username: "8", email: "8@cree.edu.py", password: "hola", role: "usuario" },
    { id: 10, username: "9", email: "9@cree.edu.py", password: "hola", role: "usuario" },
    { id: 11, username: "10", email: "10@cree.edu.py", password: "hola", role: "usuario" }
  ],
  posts: [
    { id: 1, titulo: "Nueva biblioteca inaugurada", contenido: "Contenido de ejemplo", resumen: "Nuevos espacios de lectura", imagen_url: "/blog-cree/assets/images/noticia1.jpg", category_name: "Institucional", created_at: new Date().toISOString() },
    { id: 2, titulo: "Ganadores de olimpiadas", contenido: "Contenido de ejemplo", resumen: "Participacion destacada", imagen_url: "/blog-cree/assets/images/noticia2.jpg", category_name: "Academico", created_at: new Date().toISOString() }
  ],
  events: [
    { id: 1, titulo: "Feria de Ciencias", descripcion: "Presentacion de proyectos", fecha_evento: "2026-10-25", lugar: "Gimnasio principal" },
    { id: 2, titulo: "Reunion de Padres", descripcion: "Seguimiento academico", fecha_evento: "2026-11-12", lugar: "Salon de actos" }
  ],
  categories: [
    { id: 1, nombre: "Institucional", descripcion: "Comunicados" },
    { id: 2, nombre: "Academico", descripcion: "Actividades academicas" },
    { id: 3, nombre: "Cultural", descripcion: "Actividades culturales" }
  ],
  sections: [
    {
      id: 1,
      titulo: "Comunicado de Direccion",
      categoria: "Institucional",
      contenido: "Esta seccion fue publicada por el equipo administrativo del portal.",
      publicado: 1,
      created_by: 1,
      created_at: new Date().toISOString()
    }
  ],
  comments: [],
  likes: [],
  event_comments: [],
  event_likes: [],
  images: [],
  teachers: [
    { id: 1, nombre: "Prof. Alejandro Garcia", materia: "Matematicas", biografia: "Licenciado en Ciencias Exactas. 12 anios de experiencia en estrategias de aprendizaje logico y resolucion de problemas.", especialidad: "Algebra y Geometria", imagen_url: "/blog-cree/assets/images/galeria1.jpg" },
    { id: 2, nombre: "Prof. Elena Martinez", materia: "Literatura", biografia: "Docente de Lengua y Literatura. Dirige talleres de escritura creativa y lectura critica para secundaria.", especialidad: "Comprension lectora y redaccion academica", imagen_url: "/blog-cree/assets/images/galeria2.jpg" },
    { id: 3, nombre: "Prof. Ricardo Rios", materia: "Ciencias Naturales", biografia: "Promotor de laboratorios practicos y proyectos de ciencia aplicada con tecnologia educativa.", especialidad: "Biologia y metodologia cientifica", imagen_url: "/blog-cree/assets/images/noticia2.jpg" }
  ]
};

function ensureStore() {
  if (!fs.existsSync(storeDir)) fs.mkdirSync(storeDir, { recursive: true });
  if (!fs.existsSync(storeFile)) {
    fs.writeFileSync(storeFile, JSON.stringify(defaultStore, null, 2), "utf8");
  }
}

function readStore() {
  ensureStore();
  try {
    return JSON.parse(fs.readFileSync(storeFile, "utf8"));
  } catch (_error) {
    return { ...defaultStore };
  }
}

function saveStore(store) {
  ensureStore();
  fs.writeFileSync(storeFile, JSON.stringify(store, null, 2), "utf8");
}

const store = readStore();

if (!Array.isArray(store.comments)) store.comments = [];
if (!Array.isArray(store.likes)) store.likes = [];
if (!Array.isArray(store.event_comments)) store.event_comments = [];
if (!Array.isArray(store.event_likes)) store.event_likes = [];
if (!Array.isArray(store.images)) store.images = [];
if (!Array.isArray(store.teachers) || !store.teachers.length) store.teachers = defaultStore.teachers;

function syncStore() {
  saveStore({
    users: store.users,
    posts: store.posts,
    events: store.events,
    categories: store.categories,
    sections: store.sections,
    comments: store.comments || [],
    likes: store.likes || [],
    event_comments: store.event_comments || [],
    event_likes: store.event_likes || [],
    images: store.images || [],
    teachers: store.teachers || []
  });
}

const fallbackUsers = store.users;
const fallbackPosts = store.posts;
const fallbackEvents = store.events;
const fallbackCategories = store.categories;
const fallbackSections = store.sections || [];
const fallbackComments = store.comments || [];
const fallbackLikes = store.likes || [];
const fallbackEventComments = store.event_comments || [];
const fallbackEventLikes = store.event_likes || [];
const fallbackImages = store.images || [];
const fallbackTeachers = store.teachers || [];

module.exports = {
  fallbackUsers,
  fallbackPosts,
  fallbackEvents,
  fallbackCategories,
  fallbackSections,
  fallbackComments,
  fallbackLikes,
  fallbackEventComments,
  fallbackEventLikes,
  fallbackImages,
  fallbackTeachers,
  syncStore
};
