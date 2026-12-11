package com.logitrack.service;

import com.logitrack.enums.TipoOperacion;
import com.logitrack.model.Auditoria;
import com.logitrack.repository.AuditoriaRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AuditoriaService {

    private final AuditoriaRepository auditoriaRepository;

    public List<Auditoria> listar() {

        return auditoriaRepository.findAll();
    }

    public List<Auditoria> listarPorUsuario(String usuario) {

        return auditoriaRepository.findByUsuario(usuario);
    }

    public List<Auditoria> listarPorTipo(TipoOperacion tipo) {

        return auditoriaRepository.findByTipoOperacion(tipo);
    }
}
