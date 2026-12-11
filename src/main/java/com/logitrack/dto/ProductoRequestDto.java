package com.logitrack.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record ProductoRequestDto(

        @NotBlank
        @Size(max = 100)
        String nombre,

        @NotBlank
        @Size(max = 255)
        String categoria,

        @NotNull
        @DecimalMin("0.0")
        @Digits(integer = 10, fraction = 2)
        BigDecimal precio

) {
}