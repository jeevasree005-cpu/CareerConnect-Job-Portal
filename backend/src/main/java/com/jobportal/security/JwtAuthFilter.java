package com.jobportal.security;

import com.jobportal.repository.UserRepository;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtService jwt;
    private final UserRepository users;

    public JwtAuthFilter(JwtService jwt, UserRepository users) {
        this.jwt = jwt;
        this.users = users;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest req,
            HttpServletResponse res,
            FilterChain chain)
            throws ServletException, IOException {

        String h = req.getHeader("Authorization");

        if (h != null && h.startsWith("Bearer ")
                && SecurityContextHolder.getContext()
                .getAuthentication() == null) {

            try {
                String email = jwt.extractEmail(h.substring(7));
                var user = users.findByEmail(email).orElse(null);

                if (user != null) {

                    var auth = new UsernamePasswordAuthenticationToken(
                            user,
                            null,
                            List.of(new SimpleGrantedAuthority(
                                    "ROLE_" + user.getRole().name()))
                    );

                    SecurityContextHolder.getContext()
                            .setAuthentication(auth);

                    System.out.println("JWT SUCCESS");
                    System.out.println("ROLE: " + user.getRole());
                    System.out.println("API: " + req.getRequestURI());

                } else {
                    System.out.println("JWT USER NOT FOUND");
                }

            } catch (Exception e) {
                System.out.println("JWT ERROR: "
                        + e.getClass().getSimpleName());
            }

        } else if (h == null) {
            System.out.println("TOKEN MISSING: "
                    + req.getRequestURI());
        }

        chain.doFilter(req, res);
    }
}