CREATE DATABASE IF NOT EXISTS cree_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cree_db;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(60) UNIQUE NOT NULL,
  email VARCHAR(120) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin','usuario') DEFAULT 'usuario',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categorias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) UNIQUE NOT NULL,
  descripcion VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(180) NOT NULL,
  contenido TEXT NOT NULL,
  resumen VARCHAR(400),
  imagen_url VARCHAR(255),
  autor_id INT NOT NULL,
  categoria_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_posts_autor FOREIGN KEY (autor_id) REFERENCES usuarios(id) ON DELETE RESTRICT,
  CONSTRAINT fk_posts_categoria FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS comentarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  contenido TEXT NOT NULL,
  usuario_id INT NOT NULL,
  post_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_comentario_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  CONSTRAINT fk_comentario_post FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS post_likes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  post_id INT NOT NULL,
  usuario_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_post_user (post_id, usuario_id),
  CONSTRAINT fk_like_post FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  CONSTRAINT fk_like_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS eventos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(180) NOT NULL,
  descripcion TEXT NOT NULL,
  fecha_evento DATE NOT NULL,
  lugar VARCHAR(180),
  imagen_url VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS comentarios_evento (
  id INT AUTO_INCREMENT PRIMARY KEY,
  contenido TEXT NOT NULL,
  usuario_id INT NOT NULL,
  evento_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_comentario_evento_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  CONSTRAINT fk_comentario_evento FOREIGN KEY (evento_id) REFERENCES eventos(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS event_likes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  evento_id INT NOT NULL,
  usuario_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_event_user (evento_id, usuario_id),
  CONSTRAINT fk_event_like_evento FOREIGN KEY (evento_id) REFERENCES eventos(id) ON DELETE CASCADE,
  CONSTRAINT fk_event_like_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS imagenes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(150),
  url VARCHAR(255) NOT NULL,
  uploaded_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_imagen_usuario FOREIGN KEY (uploaded_by) REFERENCES usuarios(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS secciones_admin (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(160) NOT NULL,
  categoria VARCHAR(120),
  contenido TEXT NOT NULL,
  publicado TINYINT(1) DEFAULT 1,
  created_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_seccion_usuario FOREIGN KEY (created_by) REFERENCES usuarios(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS profesores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(140) NOT NULL,
  materia VARCHAR(120) NOT NULL,
  biografia TEXT NOT NULL,
  especialidad VARCHAR(255),
  imagen_url VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO usuarios (username, email, password, role)
SELECT 'admin', 'admin@cree.edu.py', 'admin123', 'admin'
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE username = 'admin');

INSERT INTO usuarios (username, email, password, role)
SELECT '1', '1@cree.edu.py', 'hola', 'usuario'
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE username = '1');
INSERT INTO usuarios (username, email, password, role)
SELECT '2', '2@cree.edu.py', 'hola', 'usuario'
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE username = '2');
INSERT INTO usuarios (username, email, password, role)
SELECT '3', '3@cree.edu.py', 'hola', 'usuario'
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE username = '3');
INSERT INTO usuarios (username, email, password, role)
SELECT '4', '4@cree.edu.py', 'hola', 'usuario'
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE username = '4');
INSERT INTO usuarios (username, email, password, role)
SELECT '5', '5@cree.edu.py', 'hola', 'usuario'
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE username = '5');
INSERT INTO usuarios (username, email, password, role)
SELECT '6', '6@cree.edu.py', 'hola', 'usuario'
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE username = '6');
INSERT INTO usuarios (username, email, password, role)
SELECT '7', '7@cree.edu.py', 'hola', 'usuario'
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE username = '7');
INSERT INTO usuarios (username, email, password, role)
SELECT '8', '8@cree.edu.py', 'hola', 'usuario'
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE username = '8');
INSERT INTO usuarios (username, email, password, role)
SELECT '9', '9@cree.edu.py', 'hola', 'usuario'
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE username = '9');
INSERT INTO usuarios (username, email, password, role)
SELECT '10', '10@cree.edu.py', 'hola', 'usuario'
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE username = '10');

INSERT INTO categorias (nombre, descripcion) VALUES
('Institucional', 'Comunicados y novedades institucionales'),
('Academico', 'Noticias academicas y pedagogicas'),
('Cultural', 'Actividades artisticas y culturales')
ON DUPLICATE KEY UPDATE descripcion = VALUES(descripcion);

INSERT INTO posts (titulo, contenido, resumen, imagen_url, autor_id, categoria_id)
SELECT 'Inicio de actividades academicas 2026',
'El CREE dio apertura oficial al ciclo lectivo 2026 con jornada de integracion estudiantil y orientacion institucional.',
'Inicio oficial del ciclo lectivo 2026.',
'/assets/images/noticia1.jpg',
(SELECT id FROM usuarios WHERE username = 'admin' LIMIT 1),
(SELECT id FROM categorias WHERE nombre = 'Academico' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM posts WHERE titulo = 'Inicio de actividades academicas 2026');

INSERT INTO posts (titulo, contenido, resumen, imagen_url, autor_id, categoria_id)
SELECT 'Feria pedagogica regional',
'Estudiantes y docentes participaron en la feria pedagogica regional presentando proyectos de innovacion educativa.',
'Participacion destacada en feria pedagogica.',
'/assets/images/noticia2.jpg',
(SELECT id FROM usuarios WHERE username = 'admin' LIMIT 1),
(SELECT id FROM categorias WHERE nombre = 'Institucional' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM posts WHERE titulo = 'Feria pedagogica regional');

INSERT INTO posts (titulo, contenido, resumen, imagen_url, autor_id, categoria_id)
SELECT 'Semana cultural del CREE',
'La comunidad educativa celebra la semana cultural con exposiciones, musica y actividades de integracion comunitaria.',
'Semana cultural con actividades abiertas.',
'/assets/images/noticia1.jpg',
(SELECT id FROM usuarios WHERE username = 'admin' LIMIT 1),
(SELECT id FROM categorias WHERE nombre = 'Cultural' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM posts WHERE titulo = 'Semana cultural del CREE');

INSERT INTO eventos (titulo, descripcion, fecha_evento, lugar, imagen_url)
SELECT 'Acto civico institucional',
'Encuentro formativo con participacion de estudiantes, docentes y familias.',
'2026-04-15',
'Patio central CREE',
'/assets/images/galeria1.jpg'
WHERE NOT EXISTS (SELECT 1 FROM eventos WHERE titulo = 'Acto civico institucional');

INSERT INTO eventos (titulo, descripcion, fecha_evento, lugar, imagen_url)
SELECT 'Expo Ciencia y Tecnologia',
'Presentacion de proyectos interdisciplinarios desarrollados por estudiantes del centro.',
'2026-05-20',
'Salon auditorio CREE',
'/assets/images/galeria2.jpg'
WHERE NOT EXISTS (SELECT 1 FROM eventos WHERE titulo = 'Expo Ciencia y Tecnologia');

INSERT INTO secciones_admin (titulo, categoria, contenido, publicado, created_by)
SELECT 'Comunicado de Direccion',
'Institucional',
'Esta seccion fue publicada por el equipo administrativo del portal.',
1,
(SELECT id FROM usuarios WHERE username = 'admin' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM secciones_admin WHERE titulo = 'Comunicado de Direccion');

INSERT INTO profesores (nombre, materia, biografia, especialidad, imagen_url)
SELECT 'Prof. Alejandro Garcia','Matematicas','Licenciado en Ciencias Exactas. 12 anios de experiencia en estrategias de aprendizaje logico y resolucion de problemas.','Algebra y Geometria','/blog-cree/assets/images/galeria1.jpg'
WHERE NOT EXISTS (SELECT 1 FROM profesores WHERE nombre = 'Prof. Alejandro Garcia');

INSERT INTO profesores (nombre, materia, biografia, especialidad, imagen_url)
SELECT 'Prof. Elena Martinez','Literatura','Docente de Lengua y Literatura. Dirige talleres de escritura creativa y lectura critica para secundaria.','Comprension lectora y redaccion academica','/blog-cree/assets/images/galeria2.jpg'
WHERE NOT EXISTS (SELECT 1 FROM profesores WHERE nombre = 'Prof. Elena Martinez');

INSERT INTO profesores (nombre, materia, biografia, especialidad, imagen_url)
SELECT 'Prof. Ricardo Rios','Ciencias Naturales','Promotor de laboratorios practicos y proyectos de ciencia aplicada con tecnologia educativa.','Biologia y metodologia cientifica','/blog-cree/assets/images/noticia2.jpg'
WHERE NOT EXISTS (SELECT 1 FROM profesores WHERE nombre = 'Prof. Ricardo Rios');
