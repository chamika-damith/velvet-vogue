<?php
require_once "db.php";

$in = json_input();
$cartId = intval($in["cartId"] ?? 0);
if ($cartId<=0) fail("Missing cartId");

$stmt = $conn->prepare("DELETE FROM cart WHERE cartId=?");
$stmt->bind_param("i",$cartId);
$stmt->execute();

ok(["ok"=>true]);
