<?php
function base64url_encode($data){
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}
function base64url_decode($data){
    $remainder = strlen($data) % 4;
    if ($remainder) $data .= str_repeat('=', 4 - $remainder);
    return base64_decode(strtr($data, '-_', '+/'));
}

function jwt_encode(array $payload, string $key, int $exp = 3600): string {
    $header = ['typ' => 'JWT', 'alg' => 'HS256'];
    $payload['iat'] = time();
    $payload['exp'] = time() + $exp;
    $segments = [];
    $segments[] = base64url_encode(json_encode($header));
    $segments[] = base64url_encode(json_encode($payload));
    $signing_input = implode('.', $segments);
    $sig = hash_hmac('sha256', $signing_input, $key, true);
    $segments[] = base64url_encode($sig);
    return implode('.', $segments);
}

function jwt_decode(string $jwt, string $key): ?array {
    $parts = explode('.', $jwt);
    if (count($parts) !== 3) return null;
    [$headb64, $bodyb64, $sigb64] = $parts;
    $signing_input = $headb64 . '.' . $bodyb64;
    $sig = base64url_decode($sigb64);
    $expected = hash_hmac('sha256', $signing_input, $key, true);
    if (!hash_equals($expected, $sig)) return null;
    $payload = json_decode(base64url_decode($bodyb64), true);
    if (!is_array($payload)) return null;
    if (isset($payload['exp']) && time() > $payload['exp']) return null;
    return $payload;
}
