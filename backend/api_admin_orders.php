<?php
require_once "db.php";

$stmt = $conn->prepare("SELECT orderId,userId,fullName,phone,address,paymentMethod,total,status,createdAt FROM orders ORDER BY orderId DESC");
$stmt->execute();
$orders = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

ok(["orders"=>$orders]);
