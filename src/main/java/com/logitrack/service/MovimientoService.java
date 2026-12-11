package com.logitrack.service;

import com.logitrack.dto.*;
import com.logitrack.enums.TipoMovimiento;
import com.logitrack.exception.*;
import com.logitrack.model.*;
import com.logitrack.repository.*;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Stream;
import com.logitrack.audit.Auditable;
import com.logitrack.enums.TipoOperacion;
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MovimientoService {

    private final MovimientoRepository movimientoRepository;
    private final BodegaRepository bodegaRepository;
    private final ProductoRepository productoRepository;
    private final InventarioRepository inventarioRepository;
    private final UsuarioRepository usuarioRepository;
    @Auditable(operacion = TipoOperacion.INSERT, entidad = "Movimiento")
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public MovimientoResponseDto registrar(
            MovimientoRequestDto dto, String username) {

        validarBodegas(dto);

        Usuario usuario = usuarioRepository.findByUsername(username)
                .orElseThrow(() ->
                        new RecursoNoEncontradoException(
                                "Usuario no encontrado"));

        // Bloquear bodegas en orden de ID
        Map<Long, Bodega> bodegas = new HashMap<>();

        Stream.of(dto.bodegaOrigenId(), dto.bodegaDestinoId())
                .filter(Objects::nonNull)
                .distinct()
                .sorted()
                .forEach(id -> bodegas.put(id, buscarBodega(id)));

        Bodega origen = bodegas.get(dto.bodegaOrigenId());
        Bodega destino = bodegas.get(dto.bodegaDestinoId());

        // Verificar que no existan productos repetidos
        Set<Long> productosIds = new TreeSet<>();

        for (DetalleMovimientoRequestDto detalle : dto.detalles()) {

            if (!productosIds.add(detalle.productoId())) {

                throw new SolicitudInvalidaException(
                        "No se permiten productos repetidos");
            }
        }

        // Bloquear productos
        Map<Long, Producto> productos = new HashMap<>();

        for (Long id : productosIds) {

            Producto producto = productoRepository
                    .findByIdForUpdate(id)
                    .orElseThrow(() ->
                            new RecursoNoEncontradoException(
                                    "Producto no encontrado: " + id));

            productos.put(id, producto);
        }

        // Validar capacidad de la bodega destino
        if (destino != null) {

            long totalEntrada = dto.detalles()
                    .stream()
                    .mapToLong(DetalleMovimientoRequestDto::cantidad)
                    .sum();

            validarCapacidad(destino, totalEntrada);
        }

        Movimiento movimiento = new Movimiento();

        movimiento.setFecha(LocalDateTime.now());
        movimiento.setTipo(dto.tipo());
        movimiento.setUsuario(usuario);
        movimiento.setBodegaOrigen(origen);
        movimiento.setBodegaDestino(destino);

        for (DetalleMovimientoRequestDto detalleDto : dto.detalles()) {

            Producto producto = productos.get(detalleDto.productoId());

            int cantidad = detalleDto.cantidad();

            switch (dto.tipo()) {

                case ENTRADA -> {

                    modificarInventario(destino, producto, cantidad);

                    modificarStock(producto, cantidad);
                }

                case SALIDA -> {

                    modificarInventario(origen, producto, -cantidad);

                    modificarStock(producto, -cantidad);
                }

                case TRANSFERENCIA -> {

                    modificarInventario(origen, producto, -cantidad);

                    modificarInventario(destino, producto, cantidad);
                }
            }

            DetalleMovimiento detalle = new DetalleMovimiento();

            detalle.setMovimiento(movimiento);
            detalle.setProducto(producto);
            detalle.setCantidad(cantidad);

            movimiento.getDetalles().add(detalle);
        }

        return convertirDto(movimientoRepository.save(movimiento));
    }

    private void validarBodegas(MovimientoRequestDto dto) {

        Long origen = dto.bodegaOrigenId();
        Long destino = dto.bodegaDestinoId();

        switch (dto.tipo()) {

            case ENTRADA -> {

                if (destino == null || origen != null) {

                    throw new SolicitudInvalidaException(
                            "Una entrada requiere solo bodega destino");
                }
            }

            case SALIDA -> {

                if (origen == null || destino != null) {

                    throw new SolicitudInvalidaException(
                            "Una salida requiere solo bodega origen");
                }
            }

            case TRANSFERENCIA -> {

                if (origen == null || destino == null) {

                    throw new SolicitudInvalidaException(
                            "La transferencia requiere origen y destino");
                }

                if (origen.equals(destino)) {

                    throw new SolicitudInvalidaException(
                            "Las bodegas deben ser diferentes");
                }
            }
        }
    }

    private Bodega buscarBodega(Long id) {

        return bodegaRepository.findByIdForUpdate(id)
                .orElseThrow(() ->
                        new RecursoNoEncontradoException(
                                "Bodega no encontrada: " + id));
    }

    private void validarCapacidad(Bodega bodega, long cantidad) {

        long cantidadActual = inventarioRepository
                .findByBodegaId(bodega.getId())
                .stream()
                .mapToLong(Inventario::getCantidad)
                .sum();

        if (cantidadActual + cantidad > bodega.getCapacidad()) {

            throw new SolicitudInvalidaException(
                    "Capacidad insuficiente en " + bodega.getNombre());
        }
    }

    private void modificarInventario(
            Bodega bodega, Producto producto, int cambio) {

        Inventario inventario = inventarioRepository
                .findByBodegaIdAndProductoId(
                        bodega.getId(), producto.getId())
                .orElseGet(() -> {

                    Inventario nuevo = new Inventario();

                    nuevo.setBodega(bodega);
                    nuevo.setProducto(producto);
                    nuevo.setCantidad(0);

                    return nuevo;
                });

        long nuevaCantidad = (long) inventario.getCantidad() + cambio;

        if (nuevaCantidad < 0) {

            throw new SolicitudInvalidaException(
                    "Inventario insuficiente de " + producto.getNombre()
                            + " en " + bodega.getNombre());
        }

        if (nuevaCantidad > Integer.MAX_VALUE) {

            throw new SolicitudInvalidaException(
                    "Cantidad superior al limite permitido");
        }

        inventario.setCantidad((int) nuevaCantidad);

        inventarioRepository.save(inventario);
    }

    private void modificarStock(Producto producto, int cambio) {

        long nuevoStock = (long) producto.getStock() + cambio;

        if (nuevoStock < 0 || nuevoStock > Integer.MAX_VALUE) {

            throw new SolicitudInvalidaException(
                    "Stock total fuera del rango permitido");
        }

        producto.setStock((int) nuevoStock);

        productoRepository.save(producto);
    }

    public List<MovimientoResponseDto> listar() {

        return movimientoRepository.findAll()
                .stream()
                .map(this::convertirDto)
                .toList();
    }

    public MovimientoResponseDto buscarPorId(Long id) {

        Movimiento movimiento = movimientoRepository.findById(id)
                .orElseThrow(() ->
                        new RecursoNoEncontradoException(
                                "Movimiento no encontrado: " + id));

        return convertirDto(movimiento);
    }

    public List<MovimientoResponseDto> listarPorFechas(
            LocalDateTime inicio, LocalDateTime fin) {

        if (inicio.isAfter(fin)) {

            throw new SolicitudInvalidaException(
                    "El rango de fechas no es valido");
        }

        return movimientoRepository.findByFechaBetween(inicio, fin)
                .stream()
                .map(this::convertirDto)
                .toList();
    }

    private MovimientoResponseDto convertirDto(Movimiento movimiento) {

        List<DetalleMovimientoResponseDto> detalles =
                movimiento.getDetalles()
                        .stream()
                        .map(detalle -> new DetalleMovimientoResponseDto(
                                detalle.getId(),
                                detalle.getProducto().getId(),
                                detalle.getProducto().getNombre(),
                                detalle.getCantidad()
                        ))
                        .toList();

        return new MovimientoResponseDto(
                movimiento.getId(),
                movimiento.getFecha(),
                movimiento.getTipo(),
                movimiento.getUsuario().getUsername(),

                movimiento.getBodegaOrigen() != null
                        ? movimiento.getBodegaOrigen().getId()
                        : null,

                movimiento.getBodegaDestino() != null
                        ? movimiento.getBodegaDestino().getId()
                        : null,

                detalles
        );
    }
}
