<?php
/**
 * Procesa el formulario de contacto de depsademoliciones.cl
 * Envía el correo con mail() nativo de PHP: el dominio ya tiene SPF y DKIM
 * configurados en cPanel para este servidor, por lo que no requiere SMTP
 * autenticado contra Google Workspace.
 *
 * Config opcional en config.php (ver config.sample.php) para:
 *  - Cambiar destinatario / remitente.
 *  - Activar reCAPTCHA v3 (anti-spam, invisible).
 */

// ---- Configuración (con valores por defecto si no existe config.php) ----
$cfgPath = __DIR__ . '/config.php';
$CFG = file_exists($cfgPath) ? require $cfgPath : [];
$CFG += [
  'from_email' => 'contacto@depsademoliciones.cl',
  'from_name'  => 'DEPSA Web',
  'to_email'   => 'depsa@depsademoliciones.cl',
  'subject'    => 'Nueva cotización desde depsademoliciones.cl',
  'recaptcha_secret' => '',
  'recaptcha_min_score' => 0.5,
];

// ---- ¿AJAX o POST normal? ----
$esAjax = (
  (isset($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) === 'xmlhttprequest')
  || (isset($_SERVER['HTTP_ACCEPT']) && strpos($_SERVER['HTTP_ACCEPT'], 'application/json') !== false)
);

// Construye manualmente un JSON {"ok":bool,"mensaje":"..."} sin depender de la extensión json
// (deshabilitada en este hosting).
function jsonSimple($ok, $mensaje) {
  $escapado = str_replace(['\\', '"', "\n", "\r", "\t"], ['\\\\', '\\"', '\\n', '\\r', '\\t'], $mensaje);
  return '{"ok":' . ($ok ? 'true' : 'false') . ',"mensaje":"' . $escapado . '"}';
}

function responder($ok, $mensaje, $esAjax) {
  if ($esAjax) {
    header('Content-Type: application/json; charset=utf-8');
    echo jsonSimple($ok, $mensaje);
  } else {
    header('Location: index.html?' . ($ok ? 'enviado=1' : 'error=1') . '#contacto');
  }
  exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  responder(false, 'Método no permitido.', $esAjax);
}

// ---- Anti-spam: honeypot ----
if (!empty($_POST['website'])) {
  responder(true, 'Gracias, tu mensaje fue enviado.', $esAjax); // fingir éxito
}

// ---- Anti-spam: Google reCAPTCHA v3 (invisible, basado en score) ----
if (!empty($CFG['recaptcha_secret'])) {
  $token = $_POST['g-recaptcha-response'] ?? '';
  if ($token === '' || !verificar_recaptcha($CFG['recaptcha_secret'], $token, (float)$CFG['recaptcha_min_score'])) {
    responder(false, 'No pudimos verificar tu solicitud. Intenta de nuevo o escríbenos por WhatsApp.', $esAjax);
  }
}

// ---- Datos ----
$nombre   = trim($_POST['nombre']   ?? '');
$telefono = trim($_POST['telefono'] ?? '');
$email    = trim($_POST['email']    ?? '');
$mensaje  = trim($_POST['mensaje']  ?? '');

$errores = [];
if ($nombre === '')                                              $errores[] = 'nombre';
if ($telefono === '')                                            $errores[] = 'teléfono';
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) $errores[] = 'email';
if ($mensaje === '')                                             $errores[] = 'mensaje';
if ($errores) {
  responder(false, 'Revisa los campos: ' . implode(', ', $errores) . '.', $esAjax);
}
if (preg_match('/[\r\n]/', $email . $nombre)) {
  responder(false, 'Datos inválidos.', $esAjax);
}

// ---- Cuerpo del correo ----
$cuerpo  = "Nueva solicitud de cotización\r\n";
$cuerpo .= "--------------------------------\r\n";
$cuerpo .= "Nombre:   $nombre\r\n";
$cuerpo .= "Teléfono: $telefono\r\n";
$cuerpo .= "Email:    $email\r\n";
$cuerpo .= "--------------------------------\r\n";
$cuerpo .= "Proyecto:\r\n$mensaje\r\n";

// ---- Cabeceras (From válido del propio dominio + Reply-To del visitante) ----
$asunto       = '=?UTF-8?B?' . base64_encode($CFG['subject']) . '?=';
$deNombre     = '=?UTF-8?B?' . base64_encode($CFG['from_name']) . '?=';
$nombreSeguro = preg_replace('/[<>\r\n]/', '', $nombre);

$headers  = "From: $deNombre <" . $CFG['from_email'] . ">\r\n";
$headers .= "Reply-To: $nombreSeguro <$email>\r\n";
$headers .= "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";

$ok = @mail($CFG['to_email'], $asunto, $cuerpo, $headers, '-f' . $CFG['from_email']);

if ($ok) {
  responder(true, 'Gracias, recibimos tu solicitud. Te contactaremos a la brevedad.', $esAjax);
} else {
  error_log('contacto.php: mail() devolvió false al enviar a ' . $CFG['to_email']);
  responder(false, 'No pudimos enviar el correo. Intenta por WhatsApp o llámanos.', $esAjax);
}

/**
 * Verifica el token de reCAPTCHA v3 contra la API de Google.
 * v3 no bloquea por "humano/bot" binario: devuelve un score 0.0–1.0.
 */
function verificar_recaptcha($secret, $token, $minScore) {
  $ctx = stream_context_create([
    'http' => [
      'method'  => 'POST',
      'header'  => "Content-Type: application/x-www-form-urlencoded\r\n",
      'content' => http_build_query([
        'secret'   => $secret,
        'response' => $token,
        'remoteip' => $_SERVER['REMOTE_ADDR'] ?? '',
      ]),
      'timeout' => 10,
    ],
  ]);
  $respuesta = @file_get_contents('https://www.google.com/recaptcha/api/siteverify', false, $ctx);
  if ($respuesta === false) return false;

  // Parseo manual (sin json_decode, deshabilitado en este hosting): la respuesta de
  // Google siempre es un objeto JSON plano con estas claves.
  if (!preg_match('/"success"\s*:\s*(true|false)/', $respuesta, $m) || $m[1] !== 'true') {
    return false;
  }
  $score = 0.0;
  if (preg_match('/"score"\s*:\s*([0-9.]+)/', $respuesta, $m2)) {
    $score = (float)$m2[1];
  }
  return $score >= $minScore;
}
