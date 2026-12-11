package com.logitrack.controller;


import com.logitrack.dto.ReporteResumenDto;
import com.logitrack.service.ReporteService;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/reportes")
@RequiredArgsConstructor
public class ReporteController {

    private final ReporteService reporteService;

    @GetMapping("/resumen")
    public ResponseEntity<ReporteResumenDto> generarResumen() {

        return ResponseEntity.ok(
                reporteService.generarResumen());
    }
}
