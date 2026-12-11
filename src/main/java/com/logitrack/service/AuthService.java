package com.logitrack.service;

import com.logitrack.dto.*;
import com.logitrack.enums.Rol;
import com.logitrack.exception.SolicitudInvalidaException;
import com.logitrack.model.Usuario;
import com.logitrack.repository.UsuarioRepository;
import com.logitrack.security.JwtService;

import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.logitrack.audit.Auditable;
import com.logitrack.enums.TipoOperacion;
import java.nio.charset.StandardCharsets;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    @Auditable(operacion = TipoOperacion.INSERT, entidad = "Usuario")
    @Transactional
    public UsuarioResponseDto registrar(RegistroRequestDto dto) {

        if (usuarioRepository.existsByUsername(dto.username())) {

            throw new SolicitudInvalidaException(
                    "El nombre de usuario ya existe");
        }

        if (usuarioRepository.existsByEmail(dto.email())) {

            throw new SolicitudInvalidaException(
                    "El correo electronico ya existe");
        }

        if (dto.password().getBytes(StandardCharsets.UTF_8).length > 72) {

            throw new SolicitudInvalidaException(
                    "La contrasena supera el limite permitido");
        }

        Usuario usuario = new Usuario();

        usuario.setNombre(dto.nombre());
        usuario.setUsername(dto.username());
        usuario.setEmail(dto.email());

        usuario.setPassword(
                passwordEncoder.encode(dto.password()));

        usuario.setRol(Rol.EMPLEADO);

        return convertirDto(usuarioRepository.save(usuario));
    }

    @Transactional(readOnly = true)
    public AuthResponseDto login(LoginRequestDto dto) {

        if (dto.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new BadCredentialsException(
                    "Credenciales incorrectas");
        }

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        dto.username(),
                        dto.password()
                )
        );

        Usuario usuario = usuarioRepository
                .findByUsername(dto.username())
                .orElseThrow(() ->
                        new BadCredentialsException(
                                "Credenciales incorrectas"));

        String token = jwtService.generarToken(usuario);

        return new AuthResponseDto(
                token,
                "Bearer",
                convertirDto(usuario)
        );
    }

    private UsuarioResponseDto convertirDto(Usuario usuario) {

        return new UsuarioResponseDto(
                usuario.getId(),
                usuario.getNombre(),
                usuario.getUsername(),
                usuario.getEmail(),
                usuario.getRol()
        );
    }
}
