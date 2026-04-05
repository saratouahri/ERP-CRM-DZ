package com.dz.erp.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

@Component
@RequiredArgsConstructor
@Slf4j // ← Active les logs Lombok
public class JwtAuthFilter extends OncePerRequestFilter {
    private final JwtUtil jwtUtil;

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {

        String path = req.getRequestURI();
        String method = req.getMethod();

        // Ignore les pré-vols CORS et routes publiques
        if (method.equals("OPTIONS") || path.contains("/auth/") || path.contains("/swagger")) {
            chain.doFilter(req, res);
            return;
        }

        String header = req.getHeader("Authorization");
        log.info("🔍 JWT Filter | {} {} | Header: {}", method, path,
                header != null ? header.substring(0, 20) + "..." : "MISSING");

        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7);
            try {
                String username = jwtUtil.extractUsername(token);
                log.info("🔑 Username extrait: {}", username);

                if (jwtUtil.isValid(token, username)) {
                    var auth = new UsernamePasswordAuthenticationToken(
                            username, null, Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER")));
                    SecurityContextHolder.getContext().setAuthentication(auth);
                    log.info("✅ Authentifié: {}", username);
                } else {
                    log.warn("⚠️ Token invalide ou expiré pour user: {}", username);
                }
            } catch (Exception e) {
                log.error("❌ Erreur parsing JWT: {}", e.getMessage());
            }
        }
        chain.doFilter(req, res);
    }
}