<?php
require_once __DIR__ . "/db.php";

$userId = isset($_GET["userId"]) ? intval($_GET["userId"]) : 0;
if ($userId <= 0) json_out(["orders"=>[]]);

$sql = "SELECT orderId, total, paymentMethod, status, createdAt
        FROM orders
        WHERE userId = ?
        ORDER BY orderId DESC";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $userId);
$stmt->execute();
$orders = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

json_out(["orders"=>$orders]);
