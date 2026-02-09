<?php
require_once "db.php";

$in = json_input();
$orderId = intval($in["orderId"] ?? 0);
if($orderId<=0) fail("Missing orderId");

$o = $conn->prepare("SELECT orderId,userId,fullName,phone,address,paymentMethod,total,status,createdAt FROM orders WHERE orderId=?");
$o->bind_param("i",$orderId);
$o->execute();
$order = $o->get_result()->fetch_assoc();
if(!$order) fail("Order not found",404);

$sql = "
SELECT oi.qty,oi.size,oi.price,
       p.name,
       pv.color,pv.image
FROM order_items oi
JOIN products p ON p.productId=oi.productId
JOIN product_variants pv ON pv.variantId=oi.variantId
WHERE oi.orderId=?
ORDER BY oi.orderItemId ASC
";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i",$orderId);
$stmt->execute();
$items = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

ok(["order"=>$order, "items"=>$items]);
