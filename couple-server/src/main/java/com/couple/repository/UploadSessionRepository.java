package com.couple.repository;

import com.couple.entity.UploadSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface UploadSessionRepository extends JpaRepository<UploadSession, String> {

    Optional<UploadSession> findByIdAndUserId(String id, Long userId);

    Optional<UploadSession> findByUserIdAndMd5AndStatus(Long userId, String md5, String status);

    List<UploadSession> findByStatusAndUpdatedAtBefore(String status, LocalDateTime time);
}
