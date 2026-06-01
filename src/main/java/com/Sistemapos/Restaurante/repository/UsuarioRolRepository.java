package com.Sistemapos.Restaurante.repository;

import com.Sistemapos.Restaurante.entity.UsuarioRol;
import com.Sistemapos.Restaurante.entity.UsuarioRolId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UsuarioRolRepository extends JpaRepository<UsuarioRol, UsuarioRolId> {
}