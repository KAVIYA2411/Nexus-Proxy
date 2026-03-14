package com.nexus.proxyapi.controllers;

import com.nexus.proxyapi.models.User;
import com.nexus.proxyapi.repositories.UserRepository;
import com.nexus.proxyapi.security.JwtUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    UserRepository userRepository;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    JwtUtils jwtUtils;

    public record LoginRequest(String username, String password) {
    }

    public record SignupRequest(String username, String password) {
    }

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.username(), loginRequest.password()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(loginRequest.username());

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("token", jwt);

        Map<String, String> userMap = new HashMap<>();
        userMap.put("username", loginRequest.username());
        response.put("user", userMap);

        return ResponseEntity.ok(response);
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody SignupRequest signUpRequest) {
        if (userRepository.existsByUsername(signUpRequest.username())) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Error: Username is already taken!");
            return ResponseEntity.badRequest().body(error);
        }

        // Create new user's account
        User user = new User(signUpRequest.username(), encoder.encode(signUpRequest.password()));
        userRepository.save(user);

        // Auto login after register
        String jwt = jwtUtils.generateJwtToken(signUpRequest.username());

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("token", jwt);

        Map<String, String> userMap = new HashMap<>();
        userMap.put("username", signUpRequest.username());
        response.put("user", userMap);

        return ResponseEntity.ok(response);
    }

    public record UpdatePasswordRequest(String newPassword) {
    }

    @PutMapping("/update-password")
    public ResponseEntity<?> updatePassword(@RequestBody UpdatePasswordRequest request, Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Unauthorized");
            return ResponseEntity.status(401).body(error);
        }

        String username = authentication.getName();

        java.util.Optional<User> userOptional = userRepository.findByUsername(username);
        if (userOptional.isEmpty()) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "User not found");
            return ResponseEntity.badRequest().body(error);
        }

        User user = userOptional.get();
        user.setPassword(encoder.encode(request.newPassword()));
        userRepository.save(user);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Password updated successfully");
        return ResponseEntity.ok(response);
    }
}
