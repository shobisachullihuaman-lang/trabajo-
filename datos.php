<?php
require_once "conexion.php";

$action = $_GET['action'] ?? '';

if ($action === 'get_all') {
    $teams   = $conn->query("SELECT * FROM teams")->fetch_all(MYSQLI_ASSOC);
    $players = $conn->query("SELECT * FROM players")->fetch_all(MYSQLI_ASSOC);
    $matches = $conn->query("SELECT * FROM matches")->fetch_all(MYSQLI_ASSOC);

    echo json_encode([
        "teams"   => $teams,
        "players" => $players,
        "matches" => $matches
    ]);
    exit;
}

echo json_encode(["status" => "API de COURT ZONE activa"]);
?>