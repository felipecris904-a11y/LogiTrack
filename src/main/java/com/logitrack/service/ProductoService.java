package com.logitrack.service;

import com.logitrack.dto.ProductoRequestDto;
import com.logitrack.dto.ProductoResponseDto;
import com.logitrack.exception.RecursoNoEncontradoException;
import com.logitrack.model.Producto;
import com.logitrack.repository.ProductoRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import com.logitrack.audit.Auditable;
import com.logitrack.enums.TipoOperacion;
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProductoService {

    private final ProductoRepository productoRepository;

    public List<ProductoResponseDto> listar() {

        return productoRepository.findAll()
                .stream()
                .map(this::convertirDto)
                .toList();
    }

    public ProductoResponseDto buscarPorId(Long id) {

        return convertirDto(buscarEntidad(id));
    }

    @Auditable(
            operacion = TipoOperacion.INSERT,
            entidad = "Producto")
    @Transactional
    public ProductoResponseDto crear(ProductoRequestDto dto) {

        Producto producto = new Producto();

        producto.setNombre(dto.nombre());
        producto.setCategoria(dto.categoria());
        producto.setPrecio(dto.precio());
        producto.setStock(0);

        return convertirDto(productoRepository.save(producto));
    }

    @Auditable(
            operacion = TipoOperacion.UPDATE,
            entidad = "Producto")
    @Transactional
    public ProductoResponseDto actualizar(
            Long id, ProductoRequestDto dto) {

        Producto producto = buscarParaActualizar(id);
        producto.setNombre(dto.nombre());
        producto.setCategoria(dto.categoria());
        producto.setPrecio(dto.precio());

        return convertirDto(productoRepository.save(producto));
    }

    @Auditable(
            operacion = TipoOperacion.DELETE,
            entidad = "Producto")
    @Transactional
    public void eliminar(Long id) {

        Producto producto = buscarParaActualizar(id);

        productoRepository.delete(producto);
    }

    public List<ProductoResponseDto> listarStockBajo() {

        return productoRepository.findByStockLessThan(10)
                .stream()
                .map(this::convertirDto)
                .toList();
    }

    private Producto buscarEntidad(Long id) {

        return productoRepository.findById(id)
                .orElseThrow(() ->
                        new RecursoNoEncontradoException(
                                "Producto no encontrado con ID: " + id
                        ));
    }

    private ProductoResponseDto convertirDto(Producto producto) {

        return new ProductoResponseDto(
                producto.getId(),
                producto.getNombre(),
                producto.getCategoria(),
                producto.getStock(),
                producto.getPrecio()
        );
    }
    private Producto buscarParaActualizar(Long id) {

        return productoRepository.findByIdForUpdate(id)
                .orElseThrow(() ->
                        new RecursoNoEncontradoException(
                                "Producto no encontrado con ID: " + id));
    }
}
