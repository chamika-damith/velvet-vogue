<?php
require_once __DIR__ . "/db.php";

$body = json_in();
$email = trim($body["email"] ?? "");
$password = $body["password"] ?? "";

if ($email === "" || $password === "") fail("Email and password required");

$stmt = $conn->prepare("SELECT userId, fullName, email, passwordHash, role FROM users WHERE email=? LIMIT 1");
if (!$stmt) fail("Prepare failed: ".$conn->error, 500);

$stmt->bind_param("s", $email);
$stmt->execute();
$res = $stmt->get_result();
$u = $res->fetch_assoc();

if (!$u) fail("Invalid email or password", 401);

if (!password_verify($password, $u["passwordHash"])) {
  fail("Invalid email or password", 401);
}

$user = [
  "userId" => intval($u["userId"]),
  "fullName" => $u["fullName"],
  "email" => $u["email"],
  "role" => $u["role"] ?: "customer"
];

ok(["user" => $user]);
