package com.Sistemapos.Restaurante.controller;

import com.Sistemapos.Restaurante.entity.DetallePedido;
import com.Sistemapos.Restaurante.repository.DetallePedidoRepository;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/detalle-pedidos")
@CrossOrigin(origins = "*")
public class DetallePedidoController {

    private final DetallePedidoRepository detallePedidoRepository;

    public DetallePedidoController(DetallePedidoRepository detallePedidoRepository) {
        this.detallePedidoRepository = detallePedidoRepository;
    }

    @GetMapping
    public List<DetallePedido> listarDetallePedidos() {
        return detallePedidoRepository.findAll();
    }

    @GetMapping("/{id}")
    public DetallePedido obtenerDetallePedidoPorId(@PathVariable Integer id) {
        return detallePedidoRepository.findById(id).orElse(null);
    }

    @PostMapping
    public DetallePedido guardarDetallePedido(@RequestBody DetallePedido detallePedido) {
        if (detallePedido.getProducto() != null && detallePedido.getCantidad() != null) {
            BigDecimal precio = detallePedido.getProducto().getPrecio();
            BigDecimal cantidad = BigDecimal.valueOf(detallePedido.getCantidad());
            detallePedido.setSubtotal(precio.multiply(cantidad));
        }
        return detallePedidoRepository.save(detallePedido);
    }

    @DeleteMapping("/{id}")
    public void eliminarDetallePedido(@PathVariable Integer id) {
        detallePedidoRepository.deleteById(id);
    }
}