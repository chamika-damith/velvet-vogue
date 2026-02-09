<?php
require_once "db.php";

$in = json_input();
$cartId = intval($in["cartId"] ?? 0);
$qty    = intval($in["qty"] ?? 1);
if ($cartId<=0) fail("Missing cartId");
if ($qty<1) $qty = 1;

$stmt = $conn->prepare("UPDATE cart SET qty=? WHERE cartId=?");
$stmt->bind_param("ii",$qty,$cartId);
$stmt->execute();

ok(["ok"=>true]);
