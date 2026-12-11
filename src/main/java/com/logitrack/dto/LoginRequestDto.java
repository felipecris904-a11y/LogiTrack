package com.logitrack.dto;

import jakarta.validation.constraints.*;

public record LoginRequestDto(

        @NotBlank
        String username,

        @NotBlank
        String password

) {
}
