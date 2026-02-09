<?php
require_once "db.php";

$in = json_input();
$productId = intval($in["productId"] ?? 0);
if($productId<=0) fail("Missing productId");

$stmt = $conn->prepare("DELETE FROM products WHERE productId=?");
$stmt->bind_param("i",$productId);
if(!$stmt->execute()) fail("Delete failed");

ok(["ok"=>true]);
