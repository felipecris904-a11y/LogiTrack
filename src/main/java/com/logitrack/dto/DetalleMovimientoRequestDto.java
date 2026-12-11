package com.logitrack.dto;

import jakarta.validation.constraints.*;

public record DetalleMovimientoRequestDto(

        @NotNull
        @Positive
        Long productoId,

        @NotNull
        @Min(1)
        Integer cantidad

) {
}