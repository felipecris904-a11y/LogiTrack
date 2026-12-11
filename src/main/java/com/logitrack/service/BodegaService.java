package com.logitrack.service;

import com.logitrack.dto.BodegaRequestDto;
import com.logitrack.dto.BodegaResponseDto;
import com.logitrack.exception.RecursoNoEncontradoException;
import com.logitrack.exception.SolicitudInvalidaException;
import com.logitrack.model.Bodega;
import com.logitrack.repository.BodegaRepository;
import com.logitrack.repository.InventarioRepository;

import com.logitrack.audit.Auditable;
import com.logitrack.enums.TipoOperacion;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BodegaService {

    private final BodegaRepository bodegaRepository;
    private final InventarioRepository inventarioRepository;

    public List<BodegaResponseDto> listar() {

        return bodegaRepository.findAll()
                .stream()
                .map(this::convertirDto)
                .toList();
    }
    private Bodega buscarParaActualizar(Long id) {

        return bodegaRepository.findByIdForUpdate(id)
                .orElseThrow(() ->
                        new RecursoNoEncontradoException(
                                "Bodega no encontrada con ID: " + id));
    }

    public BodegaResponseDto buscarPorId(Long id) {

        return convertirDto(buscarEntidad(id));
    }
    @Auditable(
            operacion = TipoOperacion.INSERT,
            entidad = "Bodega")
    @Transactional
    public BodegaResponseDto crear(BodegaRequestDto dto) {

        Bodega bodega = new Bodega();

        bodega.setNombre(dto.nombre());
        bodega.setUbicacion(dto.ubicacion());
        bodega.setCapacidad(dto.capacidad());
        bodega.setEncargado(dto.encargado());

        return convertirDto(bodegaRepository.save(bodega));

    }
    @Auditable(
            operacion = TipoOperacion.UPDATE,
            entidad = "Bodega")
    @Transactional
    public BodegaResponseDto actualizar(
            Long id, BodegaRequestDto dto) {

        Bodega bodega = buscarParaActualizar(id);

        long cantidadActual = inventarioRepository
                .findByBodegaId(id)
                .stream()
                .mapToLong(inventario -> inventario.getCantidad())
                .sum();

        if (dto.capacidad() < cantidadActual) {
            throw new SolicitudInvalidaException(
                    "La capacidad no puede ser menor al inventario actual"
            );
        }

        bodega.setNombre(dto.nombre());
        bodega.setUbicacion(dto.ubicacion());
        bodega.setCapacidad(dto.capacidad());
        bodega.setEncargado(dto.encargado());

        return convertirDto(bodegaRepository.save(bodega));
    }
    @Auditable(
            operacion = TipoOperacion.DELETE,
            entidad = "Bodega")
    @Transactional
    public void eliminar(Long id) {

        Bodega bodega = buscarParaActualizar(id);

        bodegaRepository.delete(bodega);
    }

    private Bodega buscarEntidad(Long id) {

        return bodegaRepository.findById(id)
                .orElseThrow(() ->
                        new RecursoNoEncontradoException(
                                "Bodega no encontrada con ID: " + id
                        ));
    }

    private BodegaResponseDto convertirDto(Bodega bodega) {

        return new BodegaResponseDto(
                bodega.getId(),
                bodega.getNombre(),
                bodega.getUbicacion(),
                bodega.getCapacidad(),
                bodega.getEncargado()
        );
    }
}
