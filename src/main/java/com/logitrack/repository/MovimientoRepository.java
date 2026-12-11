package com.logitrack.repository;

import com.logitrack.model.Movimiento;
import com.logitrack.enums.TipoMovimiento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface MovimientoRepository extends JpaRepository<Movimiento, Long> {

    List<Movimiento> findByFechaBetween(
            LocalDateTime inicio, LocalDateTime fin);

    List<Movimiento> findByTipo(TipoMovimiento tipo);

    List<Movimiento> findByUsuarioId(Long usuarioId);
}