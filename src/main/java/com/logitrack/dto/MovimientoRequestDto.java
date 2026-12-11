package com.logitrack.dto;

import com.logitrack.enums.TipoMovimiento;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public record MovimientoRequestDto(

        @NotNull
        TipoMovimiento tipo,

        @Positive
        Long bodegaOrigenId,

        @Positive
        Long bodegaDestinoId,

        @NotEmpty
        List<@NotNull @Valid DetalleMovimientoRequestDto> detalles

) {
}
