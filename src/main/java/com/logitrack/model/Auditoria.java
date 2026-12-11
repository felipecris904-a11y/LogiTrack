package com.logitrack.model;

import com.logitrack.enums.TipoOperacion;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "auditorias")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Auditoria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TipoOperacion tipoOperacion;

    @NotNull
    @Column(nullable = false)
    private LocalDateTime fecha = LocalDateTime.now();

    @NotBlank
    @Column(nullable = false)
    private String usuario;

    @NotBlank
    @Column(nullable = false)
    private String entidad;

    private Long entidadId;

    @Column(columnDefinition = "LONGTEXT")
    private String valoresAnteriores;

    @Column(columnDefinition = "LONGTEXT")
    private String valoresNuevos;
}
