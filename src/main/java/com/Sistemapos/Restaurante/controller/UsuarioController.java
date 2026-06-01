package com.Sistemapos.Restaurante.controller;

import com.Sistemapos.Restaurante.entity.Rol;
import com.Sistemapos.Restaurante.entity.Usuario;
import com.Sistemapos.Restaurante.entity.UsuarioRol;
import com.Sistemapos.Restaurante.repository.RolRepository;
import com.Sistemapos.Restaurante.repository.UsuarioRepository;
import jakarta.transaction.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "*")
public class UsuarioController {

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;

    public UsuarioController(UsuarioRepository usuarioRepository, RolRepository rolRepository) {
        this.usuarioRepository = usuarioRepository;
        this.rolRepository = rolRepository;
    }

    @GetMapping
    public List<Map<String, Object>> listarUsuarios() {
        List<Usuario> usuarios = usuarioRepository.findAll();
        List<Map<String, Object>> respuesta = new ArrayList<>();

        for (Usuario usuario : usuarios) {
            respuesta.add(mapearUsuario(usuario));
        }

        return respuesta;
    }

    @GetMapping("/{id}")
    public Usuario obtenerUsuario(@PathVariable Integer id) {
        return usuarioRepository.findById(id).orElse(null);
    }

    @PostMapping
    @Transactional
    public Usuario guardarUsuario(@RequestBody Usuario usuario) {
        if (usuario.getUsuarioRoles() == null) {
            usuario.setUsuarioRoles(new ArrayList<>());
        }
        return usuarioRepository.save(usuario);
    }

    @PutMapping("/{id}")
    @Transactional
    public Usuario actualizarUsuario(@PathVariable Integer id, @RequestBody Map<String, Object> payload) {
        Usuario usuario = usuarioRepository.findById(id).orElse(null);

        if (usuario == null) {
            return null;
        }

        if (payload.containsKey("username")) {
            usuario.setUsername(String.valueOf(payload.get("username")));
        }

        if (payload.containsKey("password") && payload.get("password") != null) {
            String password = String.valueOf(payload.get("password")).trim();
            if (!password.isEmpty()) {
                usuario.setPassword(password);
            }
        }

        if (payload.containsKey("activo")) {
            usuario.setActivo(Boolean.valueOf(String.valueOf(payload.get("activo"))));
        }

        if (payload.containsKey("roles")) {
            Object rolesObj = payload.get("roles");

            if (usuario.getUsuarioRoles() == null) {
                usuario.setUsuarioRoles(new ArrayList<>());
            }

            usuario.getUsuarioRoles().clear();

            if (rolesObj instanceof List<?> rolesList) {
                for (Object item : rolesList) {
                    if (item instanceof Map<?, ?> rolMap && rolMap.get("id") != null) {
                        Integer rolId = Integer.valueOf(String.valueOf(rolMap.get("id")));
                        Rol rol = rolRepository.findById(rolId).orElse(null);

                        if (rol != null) {
                            UsuarioRol usuarioRol = new UsuarioRol();
                            usuarioRol.setUsuario(usuario);
                            usuarioRol.setRol(rol);
                            usuario.getUsuarioRoles().add(usuarioRol);
                        }
                    }
                }
            }
        }

        return usuarioRepository.save(usuario);
    }

    @PutMapping("/{id}/password")
    @Transactional
    public Usuario cambiarPassword(@PathVariable Integer id, @RequestBody Map<String, Object> payload) {
        Usuario usuario = usuarioRepository.findById(id).orElse(null);

        if (usuario == null) {
            return null;
        }

        Object passwordObj = payload.get("password");
        if (passwordObj != null) {
            String nuevaPassword = String.valueOf(passwordObj).trim();
            if (!nuevaPassword.isEmpty()) {
                usuario.setPassword(nuevaPassword);
            }
        }

        return usuarioRepository.save(usuario);
    }

    @DeleteMapping("/{id}")
    @Transactional
    public void eliminarUsuario(@PathVariable Integer id) {
        Usuario usuario = usuarioRepository.findById(id).orElse(null);

        if (usuario == null) {
            return;
        }

        if (usuario.getUsuarioRoles() != null) {
            usuario.getUsuarioRoles().clear();
        }

        usuarioRepository.delete(usuario);
    }

    private Map<String, Object> mapearUsuario(Usuario usuario) {
        Map<String, Object> item = new HashMap<>();
        item.put("id", usuario.getId());
        item.put("username", usuario.getUsername());
        item.put("password", usuario.getPassword());
        item.put("activo", usuario.getActivo());

        List<Map<String, Object>> roles = new ArrayList<>();
        if (usuario.getUsuarioRoles() != null) {
            usuario.getUsuarioRoles().forEach(ur -> {
                if (ur.getRol() != null) {
                    Map<String, Object> rolMap = new HashMap<>();
                    rolMap.put("id", ur.getRol().getId());
                    rolMap.put("nombre", ur.getRol().getNombre());
                    roles.add(rolMap);
                }
            });
        }

        item.put("roles", roles);
        return item;
    }
}