<?php
declare(strict_types=1);
require_once dirname(__DIR__).'/app/bootstrap.php';
require_auth();
?>
<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#152737">
<title>WIPAHS Property Management</title>
<meta name="csrf-token" content="<?= htmlspecialchars($_SESSION['csrf'], ENT_QUOTES, 'UTF-8') ?>">
<link rel="stylesheet" href="assets/css/app.css?v=2.3">
</head>
<body>
<div class="layout">
<aside class="sidebar">
 <div class="brand"><span class="logo" id="logo"></span><span><b>WIPAHS Property</b><small>Property management</small></span></div>
 <nav id="nav" class="nav" aria-label="Main navigation"></nav>
 <div class="aside-bottom"><button class="workspace" data-go="settings" aria-label="Workspace settings" title="Workspace settings"></button></div>
</aside>
<main>
 <header class="topbar"><div class="context">Property management <span id="breadcrumb"></span></div><div class="top-right"><span id="mode-badge"></span><a href="logout.php" class="btn small">Sign out</a><span class="avatar" aria-label="WIPAHS">WP</span></div></header>
 <div id="view" class="content"></div>
</main>
</div>
<dialog id="editor" aria-labelledby="dialog-title"></dialog>
<div id="toast" class="toast" role="status" hidden></div>
<input type="file" accept=".json,application/json" id="restore" class="screen-reader" tabindex="-1" aria-label="Restore backup file">
<script>window.APP_ROLE = <?= json_encode($_SESSION['role']) ?>;</script>
<script src="assets/js/app.js?v=2.3" defer></script>
</body>
</html>
