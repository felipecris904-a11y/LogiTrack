package com.logitrack.dto;


import jakarta.validation.constraints.*;

public record RegistroRequestDto(

        @NotBlank
        @Size(max = 100)
        String nombre,

        @NotBlank
        @Size(min = 4, max = 50)
        String username,

        @NotBlank
        @Email
        @Size(max = 255)
        String email,

        @NotBlank
        @Size(min = 8, max = 72)
        String password

) {
}