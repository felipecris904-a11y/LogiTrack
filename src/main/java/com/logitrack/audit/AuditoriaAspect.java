package com.logitrack.audit;

import com.logitrack.dto.*;
import com.logitrack.enums.TipoOperacion;
import com.logitrack.exception.RecursoNoEncontradoException;
import com.logitrack.model.*;
import com.logitrack.repository.*;

import lombok.RequiredArgsConstructor;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.core.annotation.Order;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import tools.jackson.databind.json.JsonMapper;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Stream;

@Aspect
@Component
@Order(1)
@RequiredArgsConstructor
public class AuditoriaAspect {

    private final AuditoriaRepository auditoriaRepository;
    private final BodegaRepository bodegaRepository;
    private final ProductoRepository productoRepository;
    private final InventarioRepository inventarioRepository;
    private final JsonMapper jsonMapper;

    @Around(value = "@annotation(auditable)",
            argNames = "joinPoint,auditable")
    public Object auditar(
            ProceedingJoinPoint joinPoint,
            Auditable auditable) throws Throwable {

        TipoOperacion operacion = auditable.operacion();
        String entidad = auditable.entidad();

        System.out.println("AUDITORIA ACTIVADA: " + entidad + " - " + operacion);

        Long entidadId = null;
        Object anteriores = null;

        EstadoMovimiento estadoMovimiento = null;

        if ("Movimiento".equals(entidad)) {

            MovimientoRequestDto dto =
                    (MovimientoRequestDto) joinPoint.getArgs()[0];

            estadoMovimiento = capturarInventario(dto);
        }

        if (operacion != TipoOperacion.INSERT) {

            entidadId = (Long) joinPoint.getArgs()[0];

            anteriores = obtenerEstado(entidad, entidadId);
        }

        // Ejecutar el metodo original
        Object resultado = joinPoint.proceed();

        Object nuevos = null;

        if (operacion != TipoOperacion.DELETE) {

            nuevos = resultado;

            if (resultado instanceof BodegaResponseDto bodega) {
                entidadId = bodega.id();

            } else if (resultado instanceof ProductoResponseDto producto) {
                entidadId = producto.id();

            } else if (resultado instanceof UsuarioResponseDto usuario) {
                entidadId = usuario.id();

            } else if (resultado instanceof MovimientoResponseDto movimiento) {
                entidadId = movimiento.id();

            } else {
                throw new IllegalStateException(
                        "Resultado de auditoria no soportado");
            }
        }

        String usuario = obtenerUsuario(resultado);

        guardarAuditoria(
                operacion,
                entidad,
                entidadId,
                usuario,
                anteriores,
                nuevos
        );

        if (estadoMovimiento != null) {
            auditarInventario(estadoMovimiento, usuario);
        }

        return resultado;
    }

    private String obtenerUsuario(Object resultado) {

        Authentication auth = SecurityContextHolder
                .getContext()
                .getAuthentication();

        if (auth != null
                && auth.isAuthenticated()
                && !(auth instanceof AnonymousAuthenticationToken)) {

            return auth.getName();
        }

        if (resultado instanceof UsuarioResponseDto usuario) {
            return usuario.username();
        }

        return "SISTEMA";
    }

    private void guardarAuditoria(
            TipoOperacion operacion,
            String entidad,
            Long entidadId,
            String usuario,
            Object anteriores,
            Object nuevos) {

        Auditoria auditoria = new Auditoria();

        auditoria.setTipoOperacion(operacion);
        auditoria.setEntidad(entidad);
        auditoria.setEntidadId(entidadId);
        auditoria.setUsuario(usuario);
        auditoria.setFecha(LocalDateTime.now());

        auditoria.setValoresAnteriores(
                anteriores == null
                        ? null
                        : jsonMapper.writeValueAsString(anteriores));

        auditoria.setValoresNuevos(
                nuevos == null
                        ? null
                        : jsonMapper.writeValueAsString(nuevos));

        auditoriaRepository.save(auditoria);
    }

    private Object obtenerEstado(String entidad, Long id) {

        if ("Bodega".equals(entidad)) {

            Bodega bodega = bodegaRepository
                    .findByIdForUpdate(id)
                    .orElseThrow(() ->
                            new RecursoNoEncontradoException(
                                    "Bodega no encontrada"));

            return new BodegaResponseDto(
                    bodega.getId(),
                    bodega.getNombre(),
                    bodega.getUbicacion(),
                    bodega.getCapacidad(),
                    bodega.getEncargado()
            );
        }

        if ("Producto".equals(entidad)) {

            Producto producto = productoRepository
                    .findByIdForUpdate(id)
                    .orElseThrow(() ->
                            new RecursoNoEncontradoException(
                                    "Producto no encontrado"));

            return convertirProducto(producto);
        }

        throw new IllegalArgumentException(
                "Entidad no soportada: " + entidad);
    }

    private ProductoResponseDto convertirProducto(Producto producto) {

        return new ProductoResponseDto(
                producto.getId(),
                producto.getNombre(),
                producto.getCategoria(),
                producto.getStock(),
                producto.getPrecio()
        );
    }

    private EstadoMovimiento capturarInventario(
            MovimientoRequestDto dto) {

        List<Long> bodegas = Stream.of(
                        dto.bodegaOrigenId(),
                        dto.bodegaDestinoId())
                .filter(Objects::nonNull)
                .distinct()
                .sorted()
                .toList();

        List<Long> productos = dto.detalles()
                .stream()
                .map(DetalleMovimientoRequestDto::productoId)
                .distinct()
                .sorted()
                .toList();

        Map<Long, ProductoResponseDto> stockAnterior =
                new LinkedHashMap<>();

        Map<ClaveInventario, EstadoInventario> inventarioAnterior =
                new LinkedHashMap<>();

        for (Long bodegaId : bodegas) {

            bodegaRepository.findByIdForUpdate(bodegaId)
                    .orElseThrow(() ->
                            new RecursoNoEncontradoException(
                                    "Bodega no encontrada"));
        }

        for (Long productoId : productos) {

            Producto producto = productoRepository
                    .findByIdForUpdate(productoId)
                    .orElseThrow(() ->
                            new RecursoNoEncontradoException(
                                    "Producto no encontrado"));

            stockAnterior.put(
                    productoId, convertirProducto(producto));
        }

        for (Long bodegaId : bodegas) {

            for (Long productoId : productos) {

                ClaveInventario clave =
                        new ClaveInventario(bodegaId, productoId);

                inventarioAnterior.put(
                        clave, consultarInventario(clave));
            }
        }

        return new EstadoMovimiento(
                stockAnterior, inventarioAnterior);
    }

    private EstadoInventario consultarInventario(
            ClaveInventario clave) {

        return inventarioRepository
                .findByBodegaIdAndProductoId(
                        clave.bodegaId(), clave.productoId())
                .map(inventario -> new EstadoInventario(
                        inventario.getId(),
                        clave.bodegaId(),
                        clave.productoId(),
                        inventario.getCantidad()
                ))
                .orElse(null);
    }

    private void auditarInventario(
            EstadoMovimiento estado, String usuario) {

        for (var registro : estado.inventarios().entrySet()) {

            EstadoInventario anterior = registro.getValue();

            EstadoInventario nuevo =
                    consultarInventario(registro.getKey());

            if (!Objects.equals(anterior, nuevo) && nuevo != null) {

                guardarAuditoria(
                        anterior == null
                                ? TipoOperacion.INSERT
                                : TipoOperacion.UPDATE,
                        "Inventario",
                        nuevo.id(),
                        usuario,
                        anterior,
                        nuevo
                );
            }
        }

        for (var registro : estado.productos().entrySet()) {

            ProductoResponseDto anterior = registro.getValue();

            Producto producto = productoRepository
                    .findById(registro.getKey())
                    .orElseThrow();

            ProductoResponseDto nuevo =
                    convertirProducto(producto);

            if (!Objects.equals(anterior, nuevo)) {

                guardarAuditoria(
                        TipoOperacion.UPDATE,
                        "Producto",
                        nuevo.id(),
                        usuario,
                        anterior,
                        nuevo
                );
            }
        }
    }

    private record ClaveInventario(
            Long bodegaId,
            Long productoId) {
    }

    private record EstadoInventario(
            Long id,
            Long bodegaId,
            Long productoId,
            Integer cantidad) {
    }

    private record EstadoMovimiento(
            Map<Long, ProductoResponseDto> productos,
            Map<ClaveInventario, EstadoInventario> inventarios) {
    }
}