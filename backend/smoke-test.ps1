$ErrorActionPreference = "Stop"

$base = "http://localhost:3000"
$results = New-Object System.Collections.Generic.List[object]

function Add-Result($name, $ok, $detail) {
  $results.Add([pscustomobject]@{
    test = $name
    ok = $ok
    detail = $detail
  })
}

function Invoke-Api {
  param(
    [string]$Method,
    [string]$Path,
    [object]$Body = $null,
    [string]$Token = "",
    [int[]]$Expected = @(200)
  )
  $headers = @{ "Accept" = "application/json" }
  if ($Token) { $headers["Authorization"] = "Bearer $Token" }
  $uri = "$base$Path"
  try {
    if ($null -ne $Body) {
      $resp = Invoke-WebRequest -Uri $uri -Method $Method -Headers $headers -Body ($Body | ConvertTo-Json -Depth 10) -ContentType "application/json" -UseBasicParsing
    } else {
      $resp = Invoke-WebRequest -Uri $uri -Method $Method -Headers $headers -UseBasicParsing
    }
    $code = [int]$resp.StatusCode
    $json = $null
    try { $json = $resp.Content | ConvertFrom-Json } catch {}
    return [pscustomobject]@{ ok = ($Expected -contains $code); code = $code; json = $json; raw = $resp.Content }
  } catch {
    $r = $_.Exception.Response
    if ($r -ne $null) {
      $code = [int]$r.StatusCode
      $body = ""
      try {
        $sr = New-Object IO.StreamReader($r.GetResponseStream())
        $body = $sr.ReadToEnd()
      } catch {}
      $json = $null
      try { $json = $body | ConvertFrom-Json } catch {}
      return [pscustomobject]@{ ok = ($Expected -contains $code); code = $code; json = $json; raw = $body }
    }
    return [pscustomobject]@{ ok = $false; code = 0; json = $null; raw = $_.Exception.Message }
  }
}

# Salud y vistas
$r = Invoke-Api GET "/api/health" $null "" @(200,503)
Add-Result "health endpoint" $r.ok "status=$($r.code)"

foreach ($page in @("/blog-cree/index.html","/blog-cree/admin/dashboard.html","/blog-cree/profesores.html")) {
  $p = Invoke-Api GET $page $null "" @(200)
  Add-Result "page $page" $p.ok "status=$($p.code)"
}

# Login admin y usuario
$adminLogin = Invoke-Api POST "/api/users/login" @{ username="admin"; password="admin123" } "" @(200)
Add-Result "login admin" ($adminLogin.ok -and $adminLogin.json.token) "status=$($adminLogin.code)"
$adminToken = $adminLogin.json.token

$userLogin = Invoke-Api POST "/api/users/login" @{ username="1"; password="hola" } "" @(200)
Add-Result "login usuario 1" ($userLogin.ok -and $userLogin.json.token) "status=$($userLogin.code)"
$userToken = $userLogin.json.token

# Guardas para limpieza
$created = [ordered]@{
  categoryId = $null
  postId = $null
  eventId = $null
  sectionId = $null
  teacherId = $null
  userId = $null
  imageId = $null
}

# Categorias
$categories = Invoke-Api GET "/api/categories" $null "" @(200)
Add-Result "get categorias" ($categories.ok -and $categories.json.Count -ge 1) "status=$($categories.code)"

$catCreate = Invoke-Api POST "/api/categories" @{ nombre="QA Cat"; descripcion="categoria de prueba" } $adminToken @(201)
Add-Result "crear categoria (admin)" $catCreate.ok "status=$($catCreate.code)"
if ($catCreate.ok) { $created.categoryId = [int]$catCreate.json.id }

$catForbidden = Invoke-Api POST "/api/categories" @{ nombre="Nope Cat"; descripcion="x" } $userToken @(403)
Add-Result "crear categoria con usuario bloqueado" $catForbidden.ok "status=$($catForbidden.code)"

if ($created.categoryId) {
  $catUpdate = Invoke-Api PUT "/api/categories/$($created.categoryId)" @{ nombre="QA Cat Edit"; descripcion="editada" } $adminToken @(200)
  Add-Result "editar categoria" $catUpdate.ok "status=$($catUpdate.code)"
}

# Posts + likes/comentarios
$posts = Invoke-Api GET "/api/posts" $null "" @(200)
Add-Result "get posts" ($posts.ok -and $posts.json.Count -ge 1) "status=$($posts.code)"

$postCreate = Invoke-Api POST "/api/posts" @{
  titulo = "Post QA"
  contenido = "Contenido de prueba QA"
  resumen = "Resumen QA"
  imagen_url = "/blog-cree/assets/images/noticia1.jpg"
  categoria_id = ($(if ($created.categoryId) { $created.categoryId } else { 1 }))
} $adminToken @(201)
Add-Result "crear post (admin)" $postCreate.ok "status=$($postCreate.code)"
if ($postCreate.ok) { $created.postId = [int]$postCreate.json.id }

$postNoAuth = Invoke-Api POST "/api/posts" @{
  titulo = "Post sin auth"; contenido = "xxyyzz"; categoria_id = 1
} "" @(401)
Add-Result "crear post sin auth bloqueado" $postNoAuth.ok "status=$($postNoAuth.code)"

if ($created.postId) {
  $postComment = Invoke-Api POST "/api/posts/$($created.postId)/comments" @{ contenido = "Comentario QA en post" } $userToken @(201)
  Add-Result "comentar post (usuario)" $postComment.ok "status=$($postComment.code)"

  $postLike = Invoke-Api POST "/api/posts/$($created.postId)/likes/toggle" @{} $userToken @(200)
  Add-Result "like post (usuario)" $postLike.ok "status=$($postLike.code)"

  $postLikes = Invoke-Api GET "/api/posts/$($created.postId)/likes" $null $userToken @(200)
  $likesOk = $postLikes.ok -and ($null -ne $postLikes.json.count) -and ($null -ne $postLikes.json.liked)
  Add-Result "ver likes post" $likesOk "status=$($postLikes.code)"

  $postUpdate = Invoke-Api PUT "/api/posts/$($created.postId)" @{
    titulo = "Post QA Edit"
    contenido = "Contenido QA actualizado"
    resumen = "Resumen editado"
    imagen_url = "/blog-cree/assets/images/noticia2.jpg"
    categoria_id = ($(if ($created.categoryId) { $created.categoryId } else { 1 }))
  } $adminToken @(200)
  Add-Result "editar post" $postUpdate.ok "status=$($postUpdate.code)"
}

# Eventos + likes/comentarios
$events = Invoke-Api GET "/api/events" $null "" @(200)
Add-Result "get eventos" ($events.ok -and $events.json.Count -ge 1) "status=$($events.code)"

$eventCreate = Invoke-Api POST "/api/events" @{
  titulo = "Evento QA"
  descripcion = "Descripcion de evento QA"
  fecha_evento = "2026-12-10"
  lugar = "Salon QA"
  imagen_url = "/blog-cree/assets/images/galeria1.jpg"
} $adminToken @(201)
Add-Result "crear evento (admin)" $eventCreate.ok "status=$($eventCreate.code)"
if ($eventCreate.ok) { $created.eventId = [int]$eventCreate.json.id }

if ($created.eventId) {
  $eventComment = Invoke-Api POST "/api/events/$($created.eventId)/comments" @{ contenido = "Comentario QA en evento" } $userToken @(201)
  Add-Result "comentar evento (usuario)" $eventComment.ok "status=$($eventComment.code)"

  $eventLike = Invoke-Api POST "/api/events/$($created.eventId)/likes/toggle" @{} $userToken @(200)
  Add-Result "like evento (usuario)" $eventLike.ok "status=$($eventLike.code)"

  $eventLikes = Invoke-Api GET "/api/events/$($created.eventId)/likes" $null $userToken @(200)
  $eventLikeOk = $eventLikes.ok -and ($null -ne $eventLikes.json.count) -and ($null -ne $eventLikes.json.liked)
  Add-Result "ver likes evento" $eventLikeOk "status=$($eventLikes.code)"

  $eventUpdate = Invoke-Api PUT "/api/events/$($created.eventId)" @{
    titulo = "Evento QA Edit"
    descripcion = "Descripcion QA actualizada"
    fecha_evento = "2026-12-15"
    lugar = "Auditorio QA"
    imagen_url = "/blog-cree/assets/images/galeria2.jpg"
  } $adminToken @(200)
  Add-Result "editar evento" $eventUpdate.ok "status=$($eventUpdate.code)"
}

# Usuarios
$users = Invoke-Api GET "/api/users" $null $adminToken @(200)
Add-Result "listar usuarios (admin)" ($users.ok -and $users.json.Count -ge 1) "status=$($users.code)"

$userCreate = Invoke-Api POST "/api/users" @{
  username = "qauser"
  email = "qauser@cree.edu.py"
  password = "hola"
  role = "admin"
} $adminToken @(201)
Add-Result "crear usuario admin" $userCreate.ok "status=$($userCreate.code)"
if ($userCreate.ok) { $created.userId = [int]$userCreate.json.id }

if ($created.userId) {
  $userUpdate = Invoke-Api PUT "/api/users/$($created.userId)" @{
    username = "qauser2"
    email = "qauser2@cree.edu.py"
    role = "usuario"
  } $adminToken @(200)
  Add-Result "editar usuario" $userUpdate.ok "status=$($userUpdate.code)"
}

# Secciones admin/publicas
$sectionsPublic = Invoke-Api GET "/api/sections/public" $null "" @(200)
Add-Result "listar secciones publicas" $sectionsPublic.ok "status=$($sectionsPublic.code)"

$sectionCreate = Invoke-Api POST "/api/sections" @{
  titulo = "Seccion QA"
  categoria = "QA"
  contenido = "Contenido QA para secciones"
  publicado = 0
} $adminToken @(201)
Add-Result "crear seccion admin (oculta)" $sectionCreate.ok "status=$($sectionCreate.code)"
if ($sectionCreate.ok) { $created.sectionId = [int]$sectionCreate.json.id }

if ($created.sectionId) {
  $sectionUpdate = Invoke-Api PUT "/api/sections/$($created.sectionId)" @{
    titulo = "Seccion QA Publicada"
    categoria = "QA"
    contenido = "Contenido QA visible"
    publicado = 1
  } $adminToken @(200)
  Add-Result "publicar seccion admin" $sectionUpdate.ok "status=$($sectionUpdate.code)"
}

# Profesores
$teachers = Invoke-Api GET "/api/teachers" $null "" @(200)
Add-Result "listar profesores" ($teachers.ok -and $teachers.json.Count -ge 1) "status=$($teachers.code)"

$teacherCreate = Invoke-Api POST "/api/teachers" @{
  nombre = "Prof QA"
  materia = "Robotica"
  biografia = "Docente de prueba para validacion automatica"
  especialidad = "STEM"
  imagen_url = "/blog-cree/assets/images/galeria1.jpg"
} $adminToken @(201)
Add-Result "crear profesor (admin)" $teacherCreate.ok "status=$($teacherCreate.code)"
if ($teacherCreate.ok) { $created.teacherId = [int]$teacherCreate.json.id }

if ($created.teacherId) {
  $teacherUpdate = Invoke-Api PUT "/api/teachers/$($created.teacherId)" @{
    nombre = "Prof QA Edit"
    materia = "Robotica Avanzada"
    biografia = "Biografia editada para QA"
    especialidad = "Automatizacion"
    imagen_url = "/blog-cree/assets/images/galeria2.jpg"
  } $adminToken @(200)
  Add-Result "editar profesor" $teacherUpdate.ok "status=$($teacherUpdate.code)"
}

# Imagenes (GET/POST/DELETE)
$images = Invoke-Api GET "/api/images" $null "" @(200)
Add-Result "listar imagenes" $images.ok "status=$($images.code)"

$tmpPng = Join-Path $env:TEMP "qa_smoke_cree.png"
Add-Type -AssemblyName System.Drawing
$bmp = New-Object System.Drawing.Bitmap(2,2)
$bmp.SetPixel(0,0,[System.Drawing.Color]::FromArgb(10,180,120))
$bmp.SetPixel(1,1,[System.Drawing.Color]::FromArgb(50,100,200))
$bmp.Save($tmpPng,[System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()

try {
  $authHeader = "Authorization: Bearer $adminToken"
  $imgRaw = & curl.exe -s -i -X POST -H "$authHeader" -F "image=@$tmpPng;type=image/png" "$base/api/images"
  $lines = $imgRaw -split "`r?`n"
  $statusLine = ($lines | Where-Object { $_ -match "^HTTP/" } | Select-Object -Last 1)
  $imgCode = if ($statusLine -match "HTTP/\S+\s+(\d{3})") { [int]$matches[1] } else { 0 }
  $bodyStart = [Array]::IndexOf($lines, "")
  if ($bodyStart -ge 0) {
    $imgBody = ($lines[($bodyStart + 1)..($lines.Length - 1)] -join "`n")
  } else {
    $imgBody = ""
  }
  $imgJson = $null
  try { $imgJson = $imgBody | ConvertFrom-Json } catch {}
  $imgOk = ($imgCode -eq 201) -and $imgJson.id
  Add-Result "subir imagen (admin)" $imgOk "status=$imgCode"
  if ($imgOk) { $created.imageId = [int]$imgJson.id }
} catch {
  Add-Result "subir imagen (admin)" $false $_.Exception.Message
}

# Limpieza
if ($created.imageId) {
  $imgDelete = Invoke-Api DELETE "/api/images/$($created.imageId)" $null $adminToken @(200)
  Add-Result "eliminar imagen" $imgDelete.ok "status=$($imgDelete.code)"
}
if ($created.teacherId) {
  $teacherDelete = Invoke-Api DELETE "/api/teachers/$($created.teacherId)" $null $adminToken @(200)
  Add-Result "eliminar profesor" $teacherDelete.ok "status=$($teacherDelete.code)"
}
if ($created.sectionId) {
  $sectionDelete = Invoke-Api DELETE "/api/sections/$($created.sectionId)" $null $adminToken @(200)
  Add-Result "eliminar seccion" $sectionDelete.ok "status=$($sectionDelete.code)"
}
if ($created.userId) {
  $userDelete = Invoke-Api DELETE "/api/users/$($created.userId)" $null $adminToken @(200)
  Add-Result "eliminar usuario" $userDelete.ok "status=$($userDelete.code)"
}
if ($created.eventId) {
  $eventDelete = Invoke-Api DELETE "/api/events/$($created.eventId)" $null $adminToken @(200)
  Add-Result "eliminar evento" $eventDelete.ok "status=$($eventDelete.code)"
}
if ($created.postId) {
  $postDelete = Invoke-Api DELETE "/api/posts/$($created.postId)" $null $adminToken @(200)
  Add-Result "eliminar post" $postDelete.ok "status=$($postDelete.code)"
}
if ($created.categoryId) {
  $catDelete = Invoke-Api DELETE "/api/categories/$($created.categoryId)" $null $adminToken @(200)
  Add-Result "eliminar categoria" $catDelete.ok "status=$($catDelete.code)"
}

if (Test-Path $tmpPng) { Remove-Item $tmpPng -Force }

$pass = ($results | Where-Object { $_.ok -eq $true }).Count
$fail = ($results | Where-Object { $_.ok -eq $false }).Count

"=== RESULTADOS SMOKE TEST ==="
$results | ForEach-Object {
  $state = if ($_.ok) { "PASS" } else { "FAIL" }
  "$state`t$($_.test)`t$($_.detail)"
}
"TOTAL PASS=$pass FAIL=$fail"

if ($fail -gt 0) { exit 1 } else { exit 0 }
