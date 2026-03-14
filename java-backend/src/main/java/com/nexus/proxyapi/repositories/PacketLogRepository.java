package com.nexus.proxyapi.repositories;

import com.nexus.proxyapi.models.PacketLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PacketLogRepository extends JpaRepository<PacketLog, Long> {
    List<PacketLog> findByUserIdOrderByTimestampDesc(Long userId);

    Optional<PacketLog> findByNodeReqIdAndUserId(String nodeReqId, Long userId);
}
