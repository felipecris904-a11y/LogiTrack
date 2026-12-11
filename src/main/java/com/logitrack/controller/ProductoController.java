package com.logitrack.controller;

import com.logitrack.dto.ProductoRequestDto;
import com.logitrack.dto.ProductoResponseDto;
import com.logitrack.service.ProductoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/productos")
@RequiredArgsConstructor
public class ProductoController {

    private final ProductoService productoService;

    @GetMapping
    public ResponseEntity<List<ProductoResponseDto>> listar() {

        return ResponseEntity.ok(productoService.listar());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductoResponseDto> buscarPorId(
            @PathVariable("id") Long id) {

        return ResponseEntity.ok(
                productoService.buscarPorId(id));
    }

    @PostMapping
    public ResponseEntity<ProductoResponseDto> crear(
            @Valid @RequestBody ProductoRequestDto dto) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(productoService.crear(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductoResponseDto> actualizar(
            @PathVariable("id") Long id,
            @Valid @RequestBody ProductoRequestDto dto) {

        return ResponseEntity.ok(
                productoService.actualizar(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @PathVariable("id") Long id) {

        productoService.eliminar(id);

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/stock-bajo")
    public ResponseEntity<List<ProductoResponseDto>> stockBajo() {

        return ResponseEntity.ok(
                productoService.listarStockBajo());
    }
}
