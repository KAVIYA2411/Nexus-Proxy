package com.nexus.proxyapi.controllers;

import com.nexus.proxyapi.models.PacketLog;
import com.nexus.proxyapi.models.User;
import com.nexus.proxyapi.repositories.PacketLogRepository;
import com.nexus.proxyapi.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/logs")
public class PacketLogController {

    @Autowired
    private PacketLogRepository packetLogRepository;

    @Autowired
    private UserRepository userRepository;

    private User getCurrentUser() {
        UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userRepository.findByUsername(userDetails.getUsername()).orElseThrow();
    }

    @GetMapping("/history")
    public ResponseEntity<?> getProxyHistory() {
        User user = getCurrentUser();
        List<PacketLog> logs = packetLogRepository.findByUserIdOrderByTimestampDesc(user.getId());
        return ResponseEntity.ok(logs);
    }

    @PostMapping("/save")
    public ResponseEntity<?> saveRequestLog(@RequestBody Map<String, Object> payload) {
        User user = getCurrentUser();
        String nodeReqId = String.valueOf(payload.get("id"));

        PacketLog log = new PacketLog();
        log.setUser(user);
        log.setNodeReqId(nodeReqId);
        log.setMethod((String) payload.get("method"));
        log.setUrl((String) payload.get("url"));
        log.setRequestHeaders(String.valueOf(payload.get("headers")));
        log.setRequestBody((String) payload.get("body"));

        packetLogRepository.save(log);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/save-response")
    public ResponseEntity<?> updateResponseLog(@RequestBody Map<String, Object> payload) {
        User user = getCurrentUser();
        String nodeReqId = String.valueOf(payload.get("id"));

        Optional<PacketLog> optionalLog = packetLogRepository.findByNodeReqIdAndUserId(nodeReqId, user.getId());
        if (optionalLog.isPresent()) {
            PacketLog log = optionalLog.get();
            log.setResponseStatusCode((Integer) payload.get("statusCode"));
            log.setResponseHeaders(String.valueOf(payload.get("headers")));
            log.setResponseBody((String) payload.get("body"));
            packetLogRepository.save(log);
        }
        return ResponseEntity.ok().build();
    }
}
