<?php
require_once "db.php";
$d = json_input();
$userId = (int)($d["userId"] ?? 0);
$orderId = (int)($d["orderId"] ?? 0);
if ($userId<=0) fail("Login required", 401);
if ($orderId<=0) fail("orderId required");

$chk = $conn->prepare("SELECT orderId FROM orders WHERE orderId=? AND userId=?");
$chk->bind_param("ii",$orderId,$userId);
$chk->execute();
if(!$chk->get_result()->fetch_assoc()) fail("Not allowed", 403);

$stmt = $conn->prepare("SELECT name, color, size, image, qty, unitPrice FROM order_items WHERE orderId=?");
$stmt->bind_param("i",$orderId);
$stmt->execute();
$res = $stmt->get_result();

$items=[];
while($row=$res->fetch_assoc()){
  $row["qty"]=(int)$row["qty"];
  $row["unitPrice"]=(float)$row["unitPrice"];
  $items[]=$row;
}
ok(["items"=>$items]);
