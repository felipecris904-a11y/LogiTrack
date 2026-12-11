package com.logitrack.controller;


import com.logitrack.enums.TipoOperacion;
import com.logitrack.model.Auditoria;
import com.logitrack.service.AuditoriaService;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/auditorias")
@RequiredArgsConstructor
public class AuditoriaController {

    private final AuditoriaService auditoriaService;

    @GetMapping
    public ResponseEntity<List<Auditoria>> listar() {

        return ResponseEntity.ok(
                auditoriaService.listar());
    }

    @GetMapping("/usuario/{usuario}")
    public ResponseEntity<List<Auditoria>> listarPorUsuario(
            @PathVariable("usuario") String usuario) {

        return ResponseEntity.ok(
                auditoriaService.listarPorUsuario(usuario));
    }

    @GetMapping("/tipo/{tipo}")
    public ResponseEntity<List<Auditoria>> listarPorTipo(
            @PathVariable("tipo") TipoOperacion tipo) {

        return ResponseEntity.ok(
                auditoriaService.listarPorTipo(tipo));
    }
}