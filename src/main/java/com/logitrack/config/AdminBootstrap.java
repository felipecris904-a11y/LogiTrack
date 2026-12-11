package com.logitrack.config;

import com.logitrack.enums.Rol;
import com.logitrack.model.Usuario;
import com.logitrack.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;

@Component
@Profile("bootstrap-admin")
@RequiredArgsConstructor
public class AdminBootstrap implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final Environment environment;

    @Override
    @Transactional
    public void run(String... args) {

        // Proteger las cuentas existentes

        if (usuarioRepository.count() > 0) {

            System.out.println(
                    "Inicializacion omitida: ya existen usuarios."
            );

            return;
        }

        // Obtener credenciales del entorno

        String email = environment.getRequiredProperty(
                "ADMIN_EMAIL"
        ).trim();

        String password = environment.getRequiredProperty(
                "ADMIN_PASSWORD"
        );

        // Validar correo

        if (email.isBlank() || !email.contains("@")) {

            throw new IllegalStateException(
                    "El correo del administrador no es valido."
            );

        }

        // Validar contrasena

        if (password.isBlank()
                || password.length() < 12
                || password.getBytes(
                StandardCharsets.UTF_8
        ).length > 72) {

            throw new IllegalStateException(
                    "La contrasena debe tener al menos 12 caracteres y maximo 72 bytes."
            );

        }

        // Crear administrador

        Usuario administrador = new Usuario();

        administrador.setNombre(
                "Administrador LogiTrack"
        );

        administrador.setUsername("admin");

        administrador.setEmail(email);

        administrador.setPassword(
                passwordEncoder.encode(password)
        );

        administrador.setRol(Rol.ADMIN);

        usuarioRepository.save(administrador);

        System.out.println(
                "========================================"
        );

        System.out.println(
                "Administrador inicial creado correctamente."
        );

        System.out.println(
                "Usuario: admin"
        );

        System.out.println(
                "========================================"
        );

    }

}

