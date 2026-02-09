<?php
require_once "db.php";

$in = json_input();
$name = trim($in["name"] ?? "");
$email = trim($in["email"] ?? "");
$subject = trim($in["subject"] ?? "");
$message = trim($in["message"] ?? "");

if ($name==="" || $email==="" || $subject==="" || $message==="") fail("All fields are required");
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail("Invalid email");

$stmt = $conn->prepare("INSERT INTO support_messages(name,email,subject,message) VALUES (?,?,?,?)");
$stmt->bind_param("ssss", $name,$email,$subject,$message);

if(!$stmt->execute()) fail("Failed to send message");
ok(["ok"=>true]);
