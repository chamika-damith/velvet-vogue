<?php
require_once "db.php";
$d = json_input();
$productId = (int)($d["productId"] ?? 0);
if($productId<=0) fail("productId required");

$p = $conn->prepare("SELECT productId,name,category,price,description,defaultImage FROM products WHERE productId=?");
$p->bind_param("i",$productId);
$p->execute();
$product = $p->get_result()->fetch_assoc();
if(!$product) fail("Product not found", 404);

$v = $conn->prepare("SELECT variantId,color,image FROM product_variants WHERE productId=? ORDER BY variantId ASC");
$v->bind_param("i",$productId);
$v->execute();
$res=$v->get_result();

$variants=[];
while($row=$res->fetch_assoc()){
  $row["variantId"]=(int)$row["variantId"];
  $variants[]=$row;
}

ok(["product"=>$product, "variants"=>$variants]);
