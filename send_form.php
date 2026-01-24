<?php
require 'vendor/autoload.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;
use PHPMailer\PHPMailer\Exception;

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid JSON']);
    exit;
}

if (!isset($input['contact']) || !isset($input['method'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Contact and method are required']);
    exit;
}

function sendEmail($data) {
    $mail = new PHPMailer(true);

    try {
        $mail->isSMTP();
        $mail->Host = 'smtp.mail.ru';
        $mail->SMTPAuth = true;
        $mail->Username = 'prorollkz@mail.ru';
        $mail->Password = 'ICLLw76Q6rGCj7dftBGy';
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port = 587;
        $mail->CharSet = 'UTF-8';

        $mail->setFrom('prorollkz@mail.ru', 'Identra.kz');
        $mail->addAddress('prorollkz@mail.ru', 'Identra Manager');

        $mail->Subject = 'Новая заявка на консультацию с сайта Identra.kz';
        $mail->isHTML(true);
        $mail->Body = generateEmailBody($data);

        $mail->send();
        return ['success' => true, 'message' => 'Email sent successfully'];
        
    } catch (Exception $e) {
        return ['success' => false, 'message' => 'Email sending failed: ' . $mail->ErrorInfo];
    }
}

function generateEmailBody($data) {
    $timestamp = date('d.m.Y H:i:s');
    $contactMethod = ucfirst($data['method']);
    $contactInfo = $data['contact'];
    
    if ($data['method'] === 'telegram' && !str_starts_with($contactInfo, '@')) {
        $contactInfo = '@' . $contactInfo;
    }

    $userAgent = $_SERVER['HTTP_USER_AGENT'] ?? 'Неизвестно';
    $remoteAddr = $_SERVER['REMOTE_ADDR'] ?? 'Неизвестно';

    return "
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset='UTF-8'>
        <title>Новая заявка с сайта Identra.kz</title>
    </head>
    <body style='font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;'>
        <h2 style='color: #00d4ff; margin-bottom: 20px;'>Новая заявка на консультацию</h2>
        
        <div style='background: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 20px;'>
            <h3 style='color: #00d4ff; margin-bottom: 15px;'>Контактная информация</h3>
            <p><strong>Способ связи:</strong> $contactMethod</p>
            <p><strong>Контакт:</strong> $contactInfo</p>
            <p><strong>Время подачи заявки:</strong> $timestamp</p>
        </div>
        
        <div style='background: #fff; padding: 20px; border-radius: 8px; border-left: 4px solid #00d4ff; margin-bottom: 20px;'>
            <h3 style='color: #00d4ff; margin-bottom: 15px;'>Тип заявки</h3>
            <p><strong>Услуга:</strong> Консультация по системам контроля доступа</p>
            <p><em>Клиент интересуется шлагбаумами, турникетами, металлодетекторами или биометрией</em></p>
        </div>
        
        <div style='margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;'>
            <p style='color: #666; font-size: 14px;'>
                <strong>Источник:</strong> Identra.kz<br>
                <strong>IP адрес:</strong> $remoteAddr<br>
                <strong>User Agent:</strong> $userAgent
            </p>
        </div>
    </body>
    </html>";
}

$result = sendEmail($input);

if ($result['success']) {
    echo json_encode(['success' => true, 'message' => 'Your request has been successfully submitted!']);
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $result['message']]);
}
?>