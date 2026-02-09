<?php
require_once __DIR__ . "/db.php";
$data = get_json_body();

$userId = intval($data["userId"] ?? 0);
$cartItemId = intval($data["cartItemId"] ?? 0);

if ($userId<=0 || $cartItemId<=0) json_out(["error"=>"Missing fields"], 400);

$stmt = $conn->prepare("DELETE FROM cart_items WHERE cartItemId=? AND userId=?");
$stmt->bind_param("ii", $cartItemId, $userId);
$stmt->execute();

json_out(["ok"=>true]);
