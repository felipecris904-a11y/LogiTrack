package com.logitrack.dto;

public record AuthResponseDto(

        String token,
        String tipo,
        UsuarioResponseDto usuario

) {
}
