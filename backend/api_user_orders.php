<?php
require_once "db.php";
$in = json_in();
$userId = intval($in["userId"] ?? 0);
if($userId<=0) fail("Missing userId");

$stmt = $conn->prepare("SELECT orderId,total,status,paymentMethod,createdAt FROM orders WHERE userId=? ORDER BY orderId DESC");
$stmt->bind_param("i",$userId);
$stmt->execute();
$orders = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

ok(["orders"=>$orders]);
