package com.logitrack.dto;

import com.logitrack.enums.TipoMovimiento;
import java.time.LocalDateTime;
import java.util.List;

public record MovimientoResponseDto(

        Long id,
        LocalDateTime fecha,
        TipoMovimiento tipo,
        String usuario,
        Long bodegaOrigenId,
        Long bodegaDestinoId,
        List<DetalleMovimientoResponseDto> detalles

) {
}
