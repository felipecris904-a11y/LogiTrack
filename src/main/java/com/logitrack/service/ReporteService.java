package com.logitrack.service;


import com.logitrack.dto.ReporteResumenDto;
import com.logitrack.dto.ReporteResumenDto.StockBodega;
import com.logitrack.dto.ReporteResumenDto.ProductoMovido;
import com.logitrack.repository.*;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReporteService {

    private final BodegaRepository bodegaRepository;
    private final ProductoRepository productoRepository;
    private final InventarioRepository inventarioRepository;
    private final MovimientoRepository movimientoRepository;
    private final DetalleMovimientoRepository detalleMovimientoRepository;

    public ReporteResumenDto generarResumen() {

        var bodegas = bodegaRepository.findAll();
        var productos = productoRepository.findAll();
        var inventarios = inventarioRepository.findAll();
        var detalles = detalleMovimientoRepository.findAll();

        // Calcular stock total por bodega
        Map<Long, Long> cantidadesPorBodega = inventarios
                .stream()
                .collect(Collectors.groupingBy(
                        inventario -> inventario.getBodega().getId(),
                        Collectors.summingLong(
                                inventario -> inventario.getCantidad())
                ));

        List<StockBodega> stockPorBodega = bodegas
                .stream()
                .map(bodega -> new StockBodega(
                        bodega.getId(),
                        bodega.getNombre(),
                        bodega.getUbicacion(),
                        cantidadesPorBodega.getOrDefault(
                                bodega.getId(), 0L)
                ))
                .toList();

        // Calcular cantidades movidas por producto
        Map<Long, Long> cantidadesMovidas = detalles
                .stream()
                .collect(Collectors.groupingBy(
                        detalle -> detalle.getProducto().getId(),
                        Collectors.summingLong(
                                detalle -> detalle.getCantidad())
                ));

        List<ProductoMovido> productosMasMovidos = productos
                .stream()
                .filter(producto ->
                        cantidadesMovidas.containsKey(producto.getId()))
                .map(producto -> new ProductoMovido(
                        producto.getId(),
                        producto.getNombre(),
                        cantidadesMovidas.get(producto.getId())
                ))
                .sorted(Comparator
                        .comparingLong(ProductoMovido::cantidadMovida)
                        .reversed()
                        .thenComparing(ProductoMovido::productoId))
                .toList();

        long stockTotal = inventarios
                .stream()
                .mapToLong(inventario -> inventario.getCantidad())
                .sum();

        return new ReporteResumenDto(
                bodegas.size(),
                productos.size(),
                stockTotal,
                movimientoRepository.count(),
                stockPorBodega,
                productosMasMovidos
        );
    }
}
