package com.Sistemapos.Restaurante.controller;

import com.Sistemapos.Restaurante.entity.Rol;
import com.Sistemapos.Restaurante.repository.RolRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/roles")
@CrossOrigin(origins = "*")
public class RolController {

    private final RolRepository rolRepository;

    public RolController(RolRepository rolRepository) {
        this.rolRepository = rolRepository;
    }

    @GetMapping
    public List<Rol> listarRoles() {
        return rolRepository.findAll();
    }

    @GetMapping("/{id}")
    public Rol obtenerRolPorId(@PathVariable Integer id) {
        return rolRepository.findById(id).orElse(null);
    }

    @PostMapping
    public Rol guardarRol(@RequestBody Rol rol) {
        return rolRepository.save(rol);
    }

    @PutMapping("/{id}")
    public Rol actualizarRol(@PathVariable Integer id, @RequestBody Rol rolActualizado) {
        Rol rol = rolRepository.findById(id).orElse(null);

        if (rol == null) {
            return null;
        }

        rol.setNombre(rolActualizado.getNombre());
        return rolRepository.save(rol);
    }

    @DeleteMapping("/{id}")
    public void eliminarRol(@PathVariable Integer id) {
        rolRepository.deleteById(id);
    }
}