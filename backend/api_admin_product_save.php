<?php
require_once "db.php";

$in = json_in();
$productId = intval($in["productId"] ?? 0);
$name = trim($in["name"] ?? "");
$category = trim($in["category"] ?? "");
$description = trim($in["description"] ?? "");
$variantsText = (string)($in["variantsText"] ?? "");

if ($name==="" || $category==="") fail("Name and category are required");

$conn->begin_transaction();

try{
  if ($productId > 0){
    $p = $conn->prepare("UPDATE products SET title=?, category=?, description=? WHERE productId=?");
    $p->bind_param("sssi",$name,$category,$description,$productId);
    if(!$p->execute()) throw new Exception("Product update failed");

    $d = $conn->prepare("DELETE FROM product_variants WHERE productId=?");
    $d->bind_param("i",$productId);
    $d->execute();
  } else {
    $p = $conn->prepare("INSERT INTO products(title,category,description) VALUES (?,?,?)");
    $p->bind_param("sss",$name,$category,$description);
    if(!$p->execute()) throw new Exception("Product insert failed");
    $productId = $conn->insert_id;
  }

  // variants parse
  $lines = preg_split("/\r\n|\n|\r/", trim($variantsText));
  $lines = array_filter(array_map("trim",$lines), fn($x)=>$x!=="");

  if (count($lines)===0) throw new Exception("Add at least 1 variant line");

  $ins = $conn->prepare("INSERT INTO product_variants(productId,color,image,price,sizes,stock) VALUES (?,?,?,?,?,?)");

  foreach($lines as $ln){
    $parts = explode("|", $ln);
    if (count($parts) < 5) throw new Exception("Variant format wrong: $ln");

    $color = trim($parts[0]);
    $image = trim($parts[1]);
    $price = floatval(trim($parts[2]));
    $sizes = trim($parts[3]);
    $stock = intval(trim($parts[4]));

    if ($color==="" || $image==="" || $sizes==="") throw new Exception("Variant missing fields: $ln");

    $ins->bind_param("issdsi", $productId,$color,$image,$price,$sizes,$stock);
    if(!$ins->execute()) throw new Exception("Variant insert failed");
  }

  $conn->commit();
  ok(["ok"=>true, "productId"=>$productId]);

}catch(Exception $e){
  $conn->rollback();
  fail($e->getMessage(), 500);
}
