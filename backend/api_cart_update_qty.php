<?php
require_once __DIR__ . "/db.php";

$body = json_decode(file_get_contents("php://input"), true);

$userId = intval($body["userId"] ?? 0);
$cartItemId = intval($body["cartItemId"] ?? 0);
$qty = intval($body["qty"] ?? 1);

if ($userId <= 0 || $cartItemId <= 0 || $qty <= 0) {
  http_response_code(400);
  json_out(["error" => "Missing/invalid userId/cartItemId/qty"]);
  exit;
}

$stmt = $conn->prepare("UPDATE cart_items SET qty=? WHERE cartItemId=? AND userId=?");
$stmt->bind_param("iii", $qty, $cartItemId, $userId);
$stmt->execute();

json_out(["ok" => true]);
