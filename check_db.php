<?php

require 'vendor/autoload.php';

$pdo = new PDO('sqlite:database/database.sqlite');

echo "Users table structure:\n";
$result = $pdo->query('PRAGMA table_info(users)');
foreach ($result as $row) {
    echo $row['name'].' - '.$row['type'].' - '.($row['notnull'] ? 'NOT NULL' : 'NULL')."\n";
}

echo "\nRoles table structure:\n";
$result = $pdo->query('PRAGMA table_info(roles)');
foreach ($result as $row) {
    echo $row['name'].' - '.$row['type'].' - '.($row['notnull'] ? 'NOT NULL' : 'NULL')."\n";
}

echo "\nForeign keys for employees table:\n";
$result = $pdo->query('PRAGMA foreign_key_list(employees)');
foreach ($result as $row) {
    echo "Table: {$row['table']}, From: {$row['from']}, To: {$row['to']}, Referenced Table: {$row['table']}\n";
}

echo "\nData counts:\n";
$result = $pdo->query('SELECT COUNT(*) as count FROM roles');
$row = $result->fetch();
echo "Roles: {$row['count']}\n";

$result = $pdo->query('SELECT COUNT(*) as count FROM departments');
$row = $result->fetch();
echo "Departments: {$row['count']}\n";

$result = $pdo->query('SELECT COUNT(*) as count FROM users');
$row = $result->fetch();
echo "Users: {$row['count']}\n";

$result = $pdo->query('SELECT COUNT(*) as count FROM employees');
$row = $result->fetch();
echo "Employees: {$row['count']}\n";

$result = $pdo->query('SELECT COUNT(*) as count FROM requests');
$row = $result->fetch();
echo "Requests: {$row['count']}\n";

echo "\nChecking for invalid position_id in employees:\n";
$result = $pdo->query("SELECT COUNT(*) as count FROM employees e LEFT JOIN positions p ON e.position_id = p.position_id WHERE p.position_id IS NULL AND e.position_id IS NOT NULL");
$row = $result->fetch();
echo "Employees with invalid position_id: {$row['count']}\n";

echo "\nChecking for invalid employee_id in requests:\n";
$result = $pdo->query("SELECT COUNT(*) as count FROM requests r LEFT JOIN employees e ON r.employee_id = e.employee_id WHERE e.employee_id IS NULL");
$row = $result->fetch();
echo "Requests with invalid employee_id: {$row['count']}\n";

echo "\nChecking for invalid request_type_id in requests:\n";
$result = $pdo->query("SELECT COUNT(*) as count FROM requests r LEFT JOIN request_types rt ON r.request_type_id = rt.request_type_id WHERE rt.request_type_id IS NULL");
$row = $result->fetch();
echo "Requests with invalid request_type_id: {$row['count']}\n";

echo "\nChecking for invalid department_id in employees:\n";
$result = $pdo->query("SELECT COUNT(*) as count FROM employees e LEFT JOIN departments d ON e.department_id = d.department_id WHERE d.department_id IS NULL");
$row = $result->fetch();
echo "Employees with invalid department_id: {$row['count']}\n";

echo "\nChecking user role for annielyn.junio.hr@ess.test:\n";
$result = $pdo->query("SELECT u.email, r.role_name FROM users u JOIN roles r ON u.role_id = r.role_id WHERE u.email = 'annielyn.junio.hr@ess.test'");
$row = $result->fetch();
if ($row) {
    echo "Email: {$row['email']}, Role: {$row['role_name']}\n";
} else {
    echo "User not found\n";
}

echo "\nUser 14 details:\n";
$result = $pdo->query('SELECT u.id, u.email, r.role_name FROM users u LEFT JOIN roles r ON u.role_id = r.role_id WHERE u.id = 14');
$row = $result->fetch();
if ($row) {
    echo "ID: {$row['id']}, Email: {$row['email']}, Role: {$row['role_name']}\n";
} else {
    echo "User not found\n";
}

echo "\nChecking if audit_log table exists:\n";
$result = $pdo->query('SELECT name FROM sqlite_master WHERE type="table" AND name="audit_log"');
$row = $result->fetch();
echo 'Audit log table exists: ' . ($row ? 'Yes' : 'No') . PHP_EOL;
