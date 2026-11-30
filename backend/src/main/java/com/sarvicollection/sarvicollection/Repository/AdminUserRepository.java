package com.sarvicollection.sarvicollection.Repository;

import com.sarvicollection.sarvicollection.Models.AdminUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AdminUserRepository extends JpaRepository<AdminUser, Long> {
    Optional<AdminUser> findByUsername(String username);
}

