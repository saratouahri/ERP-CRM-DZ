package com.dz.erp.controller;
import com.dz.erp.security.JwtUtil;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {
    private final JwtUtil jwtUtil;
    @PostMapping("/login")
    public ResponseEntity<TokenResponse> login(@RequestBody LoginRequest req) {
        // Démo: accepte n'importe quel username/password, retourne JWT
        String token = jwtUtil.generateToken(req.getUsername());
        return ResponseEntity.ok(new TokenResponse(token));
    }
    @Data public static class LoginRequest { private String username; private String password; }
    @Data public static class TokenResponse { private String token; public TokenResponse(String t) { this.token = t; } }
}
