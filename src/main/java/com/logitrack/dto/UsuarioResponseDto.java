package com.logitrack.dto;

import com.logitrack.enums.Rol;

public record UsuarioResponseDto(

        Long id,
        String nombre,
        String username,
        String email,
        Rol rol

) {
}
