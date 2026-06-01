package com.Sistemapos.Restaurante.repository;

import com.Sistemapos.Restaurante.entity.Rol;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RolRepository extends JpaRepository<Rol, Integer> {
}