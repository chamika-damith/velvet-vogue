<?php
// backend/api_products.php

// CORS headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=utf-8");

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(200);
  exit;
}

// ---------------- HELPERS ----------------
function ok($data = []) {
  http_response_code(200);
  echo json_encode($data);
  exit;
}

function fail($msg = "Error", $code = 400) {
  http_response_code($code);
  echo json_encode(["error" => $msg]);
  exit;
}

// ---------------- DB CONNECT ----------------
// ✅ change these if your MySQL user/password different
$DB_HOST = "127.0.0.1";
$DB_USER = "vvuser";
$DB_PASS = "vvpass123";
$DB_NAME = "velvet_vogue";

$conn = new mysqli($DB_HOST, $DB_USER, $DB_PASS, $DB_NAME);
if ($conn->connect_error) {
  fail("DB connect failed: " . $conn->connect_error, 500);
}
$conn->set_charset("utf8mb4");

// ---------------- INPUT ----------------
$id = isset($_GET["id"]) ? intval($_GET["id"]) : 0;

// ---------------- QUERY ----------------
// Tables expected:
// products(productId, title, category, description, ...)
// product_variants(variantId, productId, color, image, price, sizes, stock, ...)

$sqlProducts = "SELECT productId, title, category, description
                FROM products";

if ($id > 0) {
  $sqlProducts .= " WHERE productId = ?";
  $stmtP = $conn->prepare($sqlProducts);
  if (!$stmtP) fail("Prepare failed (products): " . $conn->error, 500);
  $stmtP->bind_param("i", $id);
  $stmtP->execute();
  $resP = $stmtP->get_result();
} else {
  $resP = $conn->query($sqlProducts);
  if (!$resP) fail("Query failed (products): " . $conn->error, 500);
}

$products = [];
while ($row = $resP->fetch_assoc()) {
  $row["productId"] = intval($row["productId"]);
  $row["variants"] = [];
  $products[$row["productId"]] = $row;
}

if ($id > 0 && count($products) === 0) {
  ok(["product" => null]);
}

// ---------------- VARIANTS ----------------
if (count($products) > 0) {
  $ids = array_keys($products);
  $placeholders = implode(",", array_fill(0, count($ids), "?"));
  $types = str_repeat("i", count($ids));

  $sqlV = "SELECT variantId, productId, color, image, price, sizes, stock
           FROM product_variants
           WHERE productId IN ($placeholders)
           ORDER BY variantId ASC";

  $stmtV = $conn->prepare($sqlV);
  if (!$stmtV) fail("Prepare failed (variants): " . $conn->error, 500);

  // dynamic bind_param
  $stmtV->bind_param($types, ...$ids);
  $stmtV->execute();
  $resV = $stmtV->get_result();

  while ($v = $resV->fetch_assoc()) {
    $pid = intval($v["productId"]);
    $v["variantId"] = intval($v["variantId"]);
    $v["productId"] = $pid;
    $v["price"] = floatval($v["price"]);
    $v["stock"] = intval($v["stock"]);

    // normalize slashes so frontend works
    if (!empty($v["image"])) {
      $v["image"] = str_replace("\\", "/", $v["image"]);
    }

    if (isset($products[$pid])) {
      $products[$pid]["variants"][] = $v;
    }
  }
}

// ---------------- OUTPUT ----------------
$list = array_values($products);

if ($id > 0) {
  ok(["product" => $list[0]]);
} else {
  ok(["products" => $list]);
}