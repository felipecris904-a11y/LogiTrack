package com.logitrack.controller;

import com.logitrack.dto.MovimientoRequestDto;
import com.logitrack.dto.MovimientoResponseDto;
import com.logitrack.service.MovimientoService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/movimientos")
@RequiredArgsConstructor
public class MovimientoController {

    private final MovimientoService movimientoService;

    @PostMapping
    public ResponseEntity<MovimientoResponseDto> registrar(
            @Valid @RequestBody MovimientoRequestDto dto,
            Authentication authentication) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(movimientoService.registrar(
                        dto, authentication.getName()));
    }

    @GetMapping
    public ResponseEntity<List<MovimientoResponseDto>> listar() {

        return ResponseEntity.ok(movimientoService.listar());
    }

    @GetMapping("/{id}")
    public ResponseEntity<MovimientoResponseDto> buscarPorId(
            @PathVariable("id") Long id) {

        return ResponseEntity.ok(
                movimientoService.buscarPorId(id));
    }

    @GetMapping("/fechas")
    public ResponseEntity<List<MovimientoResponseDto>> listarPorFechas(

            @RequestParam("inicio")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
            LocalDateTime inicio,

            @RequestParam("fin")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
            LocalDateTime fin) {

        return ResponseEntity.ok(
                movimientoService.listarPorFechas(inicio, fin));
    }
}
