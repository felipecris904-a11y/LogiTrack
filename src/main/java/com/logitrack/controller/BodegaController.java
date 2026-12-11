package com.logitrack.controller;

import com.logitrack.dto.BodegaRequestDto;
import com.logitrack.dto.BodegaResponseDto;
import com.logitrack.service.BodegaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/bodegas")
@RequiredArgsConstructor
public class BodegaController {

    private final BodegaService bodegaService;

    @GetMapping
    public ResponseEntity<List<BodegaResponseDto>> listar() {

        return ResponseEntity.ok(bodegaService.listar());
    }

    @GetMapping("/{id}")
    public ResponseEntity<BodegaResponseDto> buscarPorId(
            @PathVariable("id") Long id) {

        return ResponseEntity.ok(
                bodegaService.buscarPorId(id));
    }

    @PostMapping
    public ResponseEntity<BodegaResponseDto> crear(
            @Valid @RequestBody BodegaRequestDto dto) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bodegaService.crear(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BodegaResponseDto> actualizar(
            @PathVariable("id") Long id,
            @Valid @RequestBody BodegaRequestDto dto) {

        return ResponseEntity.ok(
                bodegaService.actualizar(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @PathVariable("id") Long id) {

        bodegaService.eliminar(id);

        return ResponseEntity.noContent().build();
    }
}
