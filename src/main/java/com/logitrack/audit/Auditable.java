package com.logitrack.audit;


import com.logitrack.enums.TipoOperacion;
import java.lang.annotation.*;

@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface Auditable {

    TipoOperacion operacion();

    String entidad();
}
