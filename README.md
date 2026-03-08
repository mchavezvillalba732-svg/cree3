# Portal Institucional CREE (Encarnacion, Paraguay)

Proyecto full-stack listo para localhost con frontend moderno (Glassmorphism), backend Node.js + Express, MySQL/MariaDB y panel administrativo.

## Estructura
- `frontend/`: Portal publico (Inicio, Noticias, Eventos, Galeria, Sobre, Contacto, Login).
- `backend/`: API REST MVC, seguridad JWT/roles, validaciones y subida de imagenes.
- `admin/`: Dashboard administrativo con estadisticas y CRUD.
- `database/cree_db.sql`: Esquema SQL + datos iniciales.
- `setup.bat`: Instalacion automatica y arranque del servidor.

## Requisitos
- Node.js 18+
- MySQL/MariaDB 10+

## Instalacion rapida
1. Ejecute `setup.bat` desde la carpeta `blog-cree`.
2. Importe la base SQL:
   - `blog-cree/database/cree_db.sql`
3. Ajuste `backend/.env` si su credencial de DB es distinta.

## Accesos
- Portal: `http://localhost:3000/blog-cree`
- Admin: `http://localhost:3000/blog-cree/admin/dashboard.html`
- API: `http://localhost:3000/api`

## Usuario inicial
- `admin / admin123`

Nota de seguridad:
- El primer login del usuario `admin` migra automaticamente su password a hash bcrypt.
- Los nuevos usuarios siempre se guardan con hash bcrypt.

## Endpoints API
- `GET|POST|PUT|DELETE /api/posts`
- `GET|POST|PUT|DELETE /api/events`
- `GET|POST|PUT|DELETE /api/users`
- `GET|POST|PUT|DELETE /api/categories`
- `GET|POST|DELETE /api/images`

## Caracteristicas UX/UI
- Estilo Liquid Glass (glassmorphism, blur, sombras suaves, gradientes)
- Responsive mobile-first
- Animaciones fade-in/parallax/hover
- Skeleton loading en noticias y eventos
- Lazy loading de imagenes
