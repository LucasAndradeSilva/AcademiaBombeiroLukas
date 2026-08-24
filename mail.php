<?php
    ini_set( 'display_errors', 1 );
    error_reporting( E_ALL );    

    $from = "academiabombeirocivi@academiabombeirocivillukas.com.br";
    $to = "contato@academiabombeirocivillukas.com.br";
    $subject = "Contato via Site de " . $_GET['name'];
    $message = "Email de Contato: ".  $_GET['email'] . "\n\n".  $_GET['message'];
    $headers = "From:" . $from;

    echo (mail($to, $subject, $message, $headers));

    return "Email Enviado com Sucesso!";
?>