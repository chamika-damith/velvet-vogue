<?php
require_once __DIR__ . "/db.php";

/**
 * Supports BOTH:
 * 1) POST JSON  { "userId": 1 }
 * 2) GET        ?userId=1
 */
$body = json_decode(file_get_contents("php://input"), true);
$userId = 0;

if (is_array($body) && isset($body["userId"])) {
  $userId = intval($body["userId"]);
} elseif (isset($_GET["userId"])) {
  $userId = intval($_GET["userId"]);
}

if ($userId <= 0) {
  json_out(["items" => [], "total" => 0, "count" => 0]);
  exit;
}

$sql = "
SELECT
  c.cartItemId, c.productId, c.variantId, c.size, c.qty,
  p.title,
  v.color, v.image, v.price
FROM cart_items c
JOIN products p ON p.productId = c.productId
JOIN product_variants v ON v.variantId = c.variantId
WHERE c.userId = ?
ORDER BY c.cartItemId DESC
";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $userId);
$stmt->execute();
$items = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

$total = 0;
$count = 0;
foreach ($items as $it) {
  $total += floatval($it["price"]) * intval($it["qty"]);
  $count += intval($it["qty"]);
}

json_out(["items" => $items, "total" => $total, "count" => $count]);
