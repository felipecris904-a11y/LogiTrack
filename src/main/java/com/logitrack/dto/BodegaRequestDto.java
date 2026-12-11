package com.logitrack.dto;


import jakarta.validation.constraints.*;

public record BodegaRequestDto(

        @NotBlank
        @Size(max = 100)
        String nombre,

        @NotBlank
        @Size(max = 255)
        String ubicacion,

        @NotNull
        @Min(1)
        Integer capacidad,

        @NotBlank
        @Size(max = 255)
        String encargado

) {
}
