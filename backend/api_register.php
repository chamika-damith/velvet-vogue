<?php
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

function ok($data = []) { http_response_code(200); echo json_encode($data); exit; }
function fail($msg="Error", $code=400) { http_response_code($code); echo json_encode(["error"=>$msg]); exit; }

$DB_HOST="127.0.0.1";
$DB_USER="vvuser";
$DB_PASS="vvpass123";
$DB_NAME="velvet_vogue";

$conn = new mysqli($DB_HOST,$DB_USER,$DB_PASS,$DB_NAME);
if ($conn->connect_error) fail("DB connect failed: ".$conn->connect_error, 500);
$conn->set_charset("utf8mb4");

$raw = file_get_contents("php://input");
$body = json_decode($raw, true);

$fullName = trim($body["fullName"] ?? "");
$email = trim($body["email"] ?? "");
$password = $body["password"] ?? "";

if ($fullName === "" || $email === "" || $password === "") fail("All fields required");
if (strlen($password) < 6) fail("Password must be at least 6 characters");

// check email exists
$stmt = $conn->prepare("SELECT userId FROM users WHERE email=? LIMIT 1");
$stmt->bind_param("s",$email);
$stmt->execute();
if ($stmt->get_result()->fetch_assoc()) fail("Email already registered");

// insert
$hash = password_hash($password, PASSWORD_DEFAULT);
$role = "customer";

$stmt2 = $conn->prepare("INSERT INTO users(fullName,email,passwordHash,role) VALUES (?,?,?,?)");
if (!$stmt2) fail("Prepare failed: ".$conn->error, 500);
$stmt2->bind_param("ssss",$fullName,$email,$hash,$role);
$stmt2->execute();

$userId = $conn->insert_id;

ok(["user" => [
  "userId" => intval($userId),
  "fullName" => $fullName,
  "email" => $email,
  "role" => $role
]]);