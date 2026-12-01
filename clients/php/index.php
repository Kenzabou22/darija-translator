<?php
// PHP client — run with:  php -S localhost:8000  (requires the curl extension)
const API_URL  = 'http://localhost:8080/api/translate';
const API_USER = 'admin';
const API_PASS = 'changeme';

function translate(string $text, string $source, string $script): array {
    $ch = curl_init(API_URL);
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 60,
        CURLOPT_HTTPAUTH       => CURLAUTH_BASIC,
        CURLOPT_USERPWD        => API_USER . ':' . API_PASS,
        CURLOPT_HTTPHEADER     => ['Content-Type: application/json'],
        CURLOPT_POSTFIELDS     => json_encode(['text' => $text, 'source' => $source, 'script' => $script]),
    ]);
    $body   = curl_exec($ch);
    $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $err    = curl_error($ch);
    if ($body === false) return ['error' => $err];
    $data = json_decode($body, true) ?? [];
    if ($status !== 200) return ['error' => $data['error'] ?? "HTTP $status"];
    return $data;
}

$text = trim($_POST['text'] ?? '');
$source = $_POST['source'] ?? 'auto';
$script = $_POST['script'] ?? 'arabic';
$result = $text !== '' ? translate($text, $source, $script) : null;
?>
<!DOCTYPE html>
<html lang="fr"><head><meta charset="UTF-8"><title>Darija Translator (PHP)</title>
<style>
  body{font-family:system-ui,sans-serif;max-width:640px;margin:2rem auto;padding:0 1rem}
  textarea{width:100%;min-height:100px;font-size:1rem}
  .out{direction:rtl;text-align:right;font-size:1.4rem;background:#f4f6f8;padding:1rem;border-radius:8px;margin-top:1rem}
  .err{color:#b00020;margin-top:1rem}
</style></head>
<body>
<h2>🇲🇦 Traducteur Darija (client PHP)</h2>
<form method="post">
  <textarea name="text" placeholder="Texte à traduire…"><?= htmlspecialchars($text) ?></textarea>
  <p>
    Source :
    <select name="source">
      <?php foreach (['auto' => 'Auto', 'en' => 'English', 'fr' => 'Français'] as $k => $v): ?>
        <option value="<?= $k ?>" <?= $source === $k ? 'selected' : '' ?>><?= $v ?></option>
      <?php endforeach; ?>
    </select>
    <select name="script">
      <option value="arabic" <?= $script === 'arabic' ? 'selected' : '' ?>>Arabe</option>
      <option value="latin"  <?= $script === 'latin'  ? 'selected' : '' ?>>Latin</option>
    </select>
    <button type="submit">Traduire</button>
  </p>
</form>
<?php if ($result): ?>
  <?php if (isset($result['error'])): ?>
    <div class="err"><?= htmlspecialchars($result['error']) ?></div>
  <?php else: ?>
    <div class="out"><?= nl2br(htmlspecialchars($result['translation'])) ?></div>
  <?php endif; ?>
<?php endif; ?>
</body></html>
