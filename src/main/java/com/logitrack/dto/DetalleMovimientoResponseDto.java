package com.logitrack.dto;

public record DetalleMovimientoResponseDto(

        Long id,
        Long productoId,
        String nombreProducto,
        Integer cantidad

) {
}
