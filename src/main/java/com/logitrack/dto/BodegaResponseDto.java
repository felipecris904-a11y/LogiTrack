package com.logitrack.dto;


public record BodegaResponseDto(

        Long id,
        String nombre,
        String ubicacion,
        Integer capacidad,
        String encargado

) {
}