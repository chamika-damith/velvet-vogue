<?php
require_once "db.php";

$in = json_input();
$userId = intval($in["userId"] ?? 0);
$fullName = trim($in["fullName"] ?? "");
$phone = trim($in["phone"] ?? "");
$address = trim($in["address"] ?? "");
$paymentMethod = trim($in["paymentMethod"] ?? "COD"); // COD or CARD

if ($userId<=0 || $fullName==="" || $phone==="" || $address==="") fail("All fields are required");
if ($paymentMethod !== "COD" && $paymentMethod !== "CARD") $paymentMethod = "COD";

$sql = "
SELECT c.cartId,c.qty,c.size,
       p.productId,p.name,
       pv.variantId,pv.color,pv.image,pv.price
FROM cart c
JOIN products p ON p.productId=c.productId
JOIN product_variants pv ON pv.variantId=c.variantId
WHERE c.userId=?
";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i",$userId);
$stmt->execute();
$items = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

if (!$items || count($items)===0) fail("Cart is empty");

$total = 0;
foreach($items as $x){
  $total += floatval($x["price"]) * intval($x["qty"]);
}

$conn->begin_transaction();

try {
  $o = $conn->prepare("INSERT INTO orders(userId,fullName,phone,address,paymentMethod,total,status) VALUES (?,?,?,?,?,?,?)");
  $status = ($paymentMethod === "CARD") ? "paid" : "pending";
  $o->bind_param("issssds", $userId,$fullName,$phone,$address,$paymentMethod,$total,$status);
  if(!$o->execute()) throw new Exception("Order create failed");

  $orderId = $conn->insert_id;

  $oi = $conn->prepare("INSERT INTO order_items(orderId,productId,variantId,size,qty,price) VALUES (?,?,?,?,?,?)");
  foreach($items as $x){
    $orderId_i = $orderId;
    $productId = intval($x["productId"]);
    $variantId = intval($x["variantId"]);
    $size = $x["size"];
    $qty = intval($x["qty"]);
    $price = floatval($x["price"]);
    $oi->bind_param("iiisid", $orderId_i,$productId,$variantId,$size,$qty,$price);
    if(!$oi->execute()) throw new Exception("Order item failed");
  }

  $c = $conn->prepare("DELETE FROM cart WHERE userId=?");
  $c->bind_param("i",$userId);
  $c->execute();

  $conn->commit();
  ok(["orderId"=>$orderId]);

} catch(Exception $e){
  $conn->rollback();
  fail($e->getMessage(), 500);
}
