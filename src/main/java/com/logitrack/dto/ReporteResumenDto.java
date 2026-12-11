package com.logitrack.dto;

import java.util.List;

public record ReporteResumenDto(

        long totalBodegas,
        long totalProductos,
        long stockTotal,
        long totalMovimientos,
        List<StockBodega> stockPorBodega,
        List<ProductoMovido> productosMasMovidos

) {

    public record StockBodega(
            Long bodegaId,
            String nombre,
            String ubicacion,
            long stock
    ) {}

    public record ProductoMovido(
            Long productoId,
            String nombre,
            long cantidadMovida
    ) {}
}
