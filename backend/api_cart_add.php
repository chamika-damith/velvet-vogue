<?php
require_once "db.php";
header("Content-Type: application/json; charset=utf-8");

$raw = file_get_contents("php://input");
$data = json_decode($raw, true);

$userId   = intval($data["userId"] ?? 0);
$productId= intval($data["productId"] ?? 0);
$variantId= intval($data["variantId"] ?? 0);
$size     = trim($data["size"] ?? "");
$qty      = intval($data["qty"] ?? 1);
if ($qty < 1) $qty = 1;

if (!$userId || !$productId || !$variantId || $size === "") {
  http_response_code(400);
  echo json_encode(["ok"=>false, "error"=>"Missing fields"]);
  exit;
}

$sql = "
INSERT INTO cart_items (userId, productId, variantId, size, qty)
VALUES (?, ?, ?, ?, ?)
ON DUPLICATE KEY UPDATE qty = qty + VALUES(qty)
";

$stmt = $conn->prepare($sql);
$stmt->bind_param("iiisi", $userId, $productId, $variantId, $size, $qty);

if (!$stmt->execute()) {
  http_response_code(500);
  echo json_encode(["ok"=>false, "error"=>$stmt->error]);
  exit;
}

echo json_encode(["ok"=>true]);

