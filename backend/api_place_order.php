<?php
require_once __DIR__ . "/db.php";

$in = json_in();
$userId = intval($in["userId"] ?? 0);
$fullName = trim($in["fullName"] ?? "");
$phone = trim($in["phone"] ?? "");
$address = trim($in["address"] ?? "");
$paymentMethod = strtoupper(trim($in["paymentMethod"] ?? "COD"));

if ($userId <= 0) fail("Missing userId");
if ($fullName === "" || $phone === "" || $address === "") fail("Missing customer details");
if ($paymentMethod !== "COD" && $paymentMethod !== "CARD") fail("Invalid payment method");

// 1) get cart items
$sql = "SELECT c.cartItemId, c.productId, c.variantId, c.size, c.qty, v.price
        FROM cart_items c
        JOIN product_variants v ON v.variantId = c.variantId
        WHERE c.userId = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $userId);
$stmt->execute();
$items = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

if (!$items || count($items) === 0) fail("Cart is empty");

// 2) calculate total
$total = 0;
foreach ($items as $it) {
  $total += floatval($it["price"]) * intval($it["qty"]);
}

$conn->begin_transaction();

try {
  // 3) create order
  $sql = "INSERT INTO orders (userId, fullName, phone, address, paymentMethod, total, status)
          VALUES (?, ?, ?, ?, ?, ?, 'PLACED')";
  $stmt = $conn->prepare($sql);
  $stmt->bind_param("issssd", $userId, $fullName, $phone, $address, $paymentMethod, $total);
  $stmt->execute();
  $orderId = $conn->insert_id;

  // 4) insert order items
  $sqlItem = "INSERT INTO order_items (orderId, productId, variantId, size, qty, price)
              VALUES (?, ?, ?, ?, ?, ?)";
  $stmtItem = $conn->prepare($sqlItem);

  foreach ($items as $it) {
    $pid = intval($it["productId"]);
    $vid = intval($it["variantId"]);
    $size = $it["size"];
    $qty = intval($it["qty"]);
    $price = floatval($it["price"]);
    $stmtItem->bind_param("iiisid", $orderId, $pid, $vid, $size, $qty, $price);
    $stmtItem->execute();
  }

  // 5) clear cart
  $sql = "DELETE FROM cart_items WHERE userId = ?";
  $stmt = $conn->prepare($sql);
  $stmt->bind_param("i", $userId);
  $stmt->execute();

  $conn->commit();

  json_out(["ok"=>true, "orderId"=>$orderId]);

} catch (Throwable $e) {
  $conn->rollback();
  fail("Order failed: " . $e->getMessage());
}
