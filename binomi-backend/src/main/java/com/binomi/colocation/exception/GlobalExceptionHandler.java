package com.binomi.colocation.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    // Ne pas traiter les erreurs de ressources statiques comme des erreurs 500
    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<?> handleNoResourceFound(NoResourceFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("message", "Resource not found: " + ex.getMessage()));
    }

    // Handler générique amélioré (montre la vraie erreur en développement)
    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> handleGeneric(Exception ex) {
        ex.printStackTrace();   // ← Très important pour voir l'erreur réelle

        return ResponseEntity.internalServerError()
                .body(Map.of(
                    "message", ex.getMessage() != null ? ex.getMessage() : "Erreur interne du serveur",
                    "error", ex.getClass().getSimpleName()
                ));
    }
}