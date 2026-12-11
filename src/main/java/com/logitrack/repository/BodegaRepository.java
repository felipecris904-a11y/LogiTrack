package com.logitrack.repository;

import com.logitrack.model.Bodega;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface BodegaRepository extends JpaRepository<Bodega, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Bodega b WHERE b.id = :id")
    Optional<Bodega> findByIdForUpdate(@Param("id") Long id);
}