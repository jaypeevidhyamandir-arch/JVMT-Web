<?php
/* Server side of the admin panel: login, saving and uploads.
   Everything is kept in files on this hosting, no database needed:
     data/content.json          what the website shows
     uploads/                   photos and PDFs added in the admin panel
     admin/private/             login details and older versions (never public) */

const GUARD = "<?php http_response_code(404); exit; ?>\n";   // first line of private files, so they never open in a browser
define('ROOT', dirname(__DIR__));
define('PRIV', __DIR__ . '/private');
define('CONTENT', ROOT . '/data/content.json');
const KEEP_VERSIONS = 60;
const MAX_TRIES = 6;                 // wrong passwords allowed per address…
const TRY_WINDOW = 900;              // …in 15 minutes
const STAY = 2592000;                // "stay signed in" lasts 30 days

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function out($data, $code = 200) { http_response_code($code); echo json_encode($data); exit; }
function fail($code, $error) { out(['error' => $error], $code); }
function private_read($name) {
    $f = PRIV . "/$name.php";
    return is_file($f) ? substr(file_get_contents($f), strlen(GUARD)) : null;
}
function put($file, $text) {
    $dir = dirname($file);
    if (!is_dir($dir) && !@mkdir($dir, 0755, true)) fail(500, 'The hosting did not allow a folder to be created.');
    $tmp = $file . '.' . bin2hex(random_bytes(4)) . '.tmp';
    if (@file_put_contents($tmp, $text) !== strlen($text) || !@rename($tmp, $file)) { @unlink($tmp); fail(500, 'The hosting could not save the file. The disk may be full.'); }
}
function private_write($name, $text) { put(PRIV . "/$name.php", GUARD . $text); }
function body() { $b = json_decode(file_get_contents('php://input'), true); return is_array($b) ? $b : []; }
function text($b, $k) { return isset($b[$k]) && is_string($b[$k]) ? $b[$k] : ''; }
function account() { $a = json_decode((string) private_read('account'), true); return is_array($a) ? $a : null; }

/* One request at a time for anything that reads and then writes. */
function lock() { $h = fopen(PRIV . '/lock.php', 'c'); if ($h) flock($h, LOCK_EX); return $h; }

/* ---------- Wrong password limit, per address ---------- */
function tries($add = false, $clear = false) {
    $all = json_decode((string) private_read('attempts'), true); if (!is_array($all)) $all = [];
    $now = time(); $me = hash('sha256', isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '');
    foreach ($all as $k => $times) {
        $all[$k] = array_values(array_filter($times, function ($t) use ($now) { return $t > $now - TRY_WINDOW; }));
        if (!$all[$k]) unset($all[$k]);
    }
    if ($add) $all[$me][] = $now;
    if ($clear) unset($all[$me]);
    if ($add || $clear) private_write('attempts', json_encode($all));
    return isset($all[$me]) ? count($all[$me]) : 0;
}

/* ---------- Session ---------- */
$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https');
$sessions = PRIV . '/sessions';
if (!is_dir($sessions)) @mkdir($sessions, 0700, true);
if (is_writable($sessions)) session_save_path($sessions);
ini_set('session.gc_maxlifetime', (string) STAY);
ini_set('session.use_strict_mode', '1');
ini_set('session.use_only_cookies', '1');
session_name('jvm_admin');
function cookie_rules($life) {
    global $https;
    return ['path' => rtrim(dirname($_SERVER['SCRIPT_NAME']), '/') . '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Strict'] + $life;
}
session_set_cookie_params(cookie_rules(['lifetime' => 0]));
session_start();

function sign_in($acc, $stay) {
    session_regenerate_id(true);
    $_SESSION = ['user' => $acc['user'], 'stamp' => $acc['stamp'], 'until' => time() + ($stay ? STAY : 43200)];
    if ($stay) setcookie(session_name(), session_id(), cookie_rules(['expires' => time() + STAY]));
}
function signed_in() {
    $a = account();       // the stamp changes with the password, which signs every other device out
    return $a && isset($_SESSION['stamp']) && hash_equals($a['stamp'], $_SESSION['stamp']) && $_SESSION['until'] > time();
}
function make_account($user, $pass) {
    if (!preg_match('/^[a-z0-9._@-]{3,40}$/', $user)) fail(422, 'Username: 3 to 40 characters, only letters, numbers and . _ - @');
    if (strlen($pass) < 8) fail(422, 'The password must have at least 8 characters.');
    if (strlen($pass) > 72) fail(422, 'The password is too long.');
    $acc = ['user' => $user, 'hash' => password_hash($pass, PASSWORD_DEFAULT), 'stamp' => bin2hex(random_bytes(16))];
    private_write('account', json_encode($acc));
    return $acc;
}

/* ---------- Requests ---------- */
$do = isset($_GET['do']) ? $_GET['do'] : '';
if ($do === 'status') out(['account' => (bool) account(), 'signedIn' => signed_in()]);
// Other websites cannot send this header, so they cannot act for a signed-in user.
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !isset($_SERVER['HTTP_X_ADMIN'])) fail(400, 'Bad request.');

if ($do === 'setup' || $do === 'login') {
    $b = body(); $hold = lock();
    if (tries() >= MAX_TRIES) fail(429, 'Too many wrong attempts. Please wait 15 minutes and try again.');
    $user = strtolower(trim(text($b, 'user'))); $pass = text($b, 'password');
    if ($do === 'setup') {
        if (account()) fail(409, 'The login already exists. Please sign in.');
        $code = trim((string) private_read('setup-code'));
        if ($code === '' || !hash_equals($code, strtoupper(trim(text($b, 'code'))))) { tries(true); fail(403, 'The setup code is wrong.'); }
        $acc = make_account($user, $pass);
    } else {
        $acc = account();
        if (!$acc) fail(409, 'No login has been created yet.');
        $right = password_verify($pass, $acc['hash']);
        if (!$right || !hash_equals($acc['user'], $user)) { tries(true); fail(401, 'The username or password is wrong.'); }
    }
    tries(false, true);
    sign_in($acc, !empty($b['stay']));
    out(['ok' => true]);
}
if ($do === 'logout') {
    $_SESSION = []; session_destroy();
    setcookie(session_name(), '', cookie_rules(['expires' => 1]));
    out(['ok' => true]);
}
if (!signed_in()) fail(401, 'Please sign in again.');
$stay = $_SESSION['until'] - time() > 43200;
session_write_close();

function content() { $c = is_file(CONTENT) ? json_decode(file_get_contents(CONTENT)) : null; return $c && isset($c->data) ? $c : null; }
function files_in($value) {           // every uploads/… path used anywhere in the content
    $found = [];
    array_walk_recursive($value, function ($v) use (&$found) { if (is_string($v) && strpos($v, 'uploads/') === 0) $found[$v] = true; });
    return $found;
}
const FILE_NAME = '~^uploads/(gallery|teachers|hero|principal|docs)/[a-z0-9-]{1,80}\.(jpg|pdf)$~';

if ($do === 'load') { $c = content(); out(['version' => $c ? $c->version : 0, 'data' => $c ? $c->data : null]); }

if ($do === 'save') {
    $b = body(); $json = text($b, 'data');
    $new = json_decode($json, true);
    if (strlen($json) > 2000000 || !is_array($new) || empty($new['name']) || !isset($new['notices'], $new['gallery'], $new['teachers'])) fail(422, 'The content was not complete, so nothing was changed.');
    $hold = lock(); $old = content(); $version = $old ? $old->version : 0;
    if (!isset($b['version']) || $b['version'] !== $version) fail(409, 'changed');
    if ($old) {
        private_write('history/' . sprintf('%06d', $version), json_encode($old, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
        $list = glob(PRIV . '/history/*.php'); sort($list);
        foreach (array_slice($list, 0, max(0, count($list) - KEEP_VERSIONS)) as $f) @unlink($f);
    }
    put(CONTENT, '{"version":' . ($version + 1) . ',"data":' . $json . '}');
    // Files taken off the website are deleted.
    if ($old) foreach (array_diff_key(files_in(json_decode(json_encode($old->data), true)), files_in($new)) as $path => $x)
        if (preg_match(FILE_NAME, $path)) @unlink(ROOT . '/' . $path);
    out(['version' => $version + 1]);
}

if ($do === 'upload') {
    $f = isset($_FILES['file']) ? $_FILES['file'] : null; $path = text($_POST, 'path');
    if (!$f || $f['error'] === UPLOAD_ERR_INI_SIZE || $f['error'] === UPLOAD_ERR_FORM_SIZE) fail(413, 'This file is too large for the hosting (limit ' . ini_get('upload_max_filesize') . ').');
    if ($f['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name'])) fail(500, 'The file did not arrive. Please try again.');
    if (!preg_match(FILE_NAME, $path, $m)) fail(422, 'This file name is not allowed.');
    $info = $m[2] === 'jpg' ? @getimagesize($f['tmp_name']) : null;
    $good = $m[2] === 'jpg' ? ($info && $info[2] === IMAGETYPE_JPEG) : file_get_contents($f['tmp_name'], false, null, 0, 5) === '%PDF-';
    if (!$good) fail(422, 'Only JPG photos and PDF files can be uploaded.');
    $to = ROOT . '/' . $path;
    if (!is_dir(dirname($to)) && !@mkdir(dirname($to), 0755, true)) fail(500, 'The hosting did not allow a folder to be created.');
    if (is_file($to)) fail(409, 'A file with this name already exists.');
    if (!move_uploaded_file($f['tmp_name'], $to)) fail(500, 'The hosting could not save the file. The disk may be full.');
    @chmod($to, 0644);
    out(['ok' => true]);
}

if ($do === 'password') {
    $b = body(); $hold = lock(); $acc = account();
    if (tries() >= MAX_TRIES) fail(429, 'Too many wrong attempts. Please wait 15 minutes and try again.');
    if (!password_verify(text($b, 'old'), $acc['hash'])) { tries(true); fail(403, 'The current password is wrong.'); }
    $acc = make_account($acc['user'], text($b, 'password'));
    session_start(); sign_in($acc, $stay);
    out(['ok' => true]);
}
fail(400, 'Bad request.');
