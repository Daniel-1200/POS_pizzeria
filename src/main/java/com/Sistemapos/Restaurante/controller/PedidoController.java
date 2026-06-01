package com.Sistemapos.Restaurante.controller;

import com.Sistemapos.Restaurante.entity.Cliente;
import com.Sistemapos.Restaurante.entity.Pedido;
import com.Sistemapos.Restaurante.repository.ClienteRepository;
import com.Sistemapos.Restaurante.repository.PedidoRepository;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/pedidos")
@CrossOrigin(origins = "*")
public class PedidoController {

    private final PedidoRepository pedidoRepository;
    private final ClienteRepository clienteRepository;

    public PedidoController(PedidoRepository pedidoRepository, ClienteRepository clienteRepository) {
        this.pedidoRepository = pedidoRepository;
        this.clienteRepository = clienteRepository;
    }

    @GetMapping
    public List<Pedido> listarPedidos() {
        return pedidoRepository.findAll();
    }

    @GetMapping("/{id}")
    public Pedido obtenerPedidoPorId(@PathVariable Integer id) {
        return pedidoRepository.findById(id).orElse(null);
    }

    @PostMapping
    public Pedido guardarPedido(@RequestBody Pedido pedido) {
        if (pedido.getFecha() == null) {
            pedido.setFecha(LocalDateTime.now());
        }
        return pedidoRepository.save(pedido);
    }

    @PutMapping("/{id}")
    public Pedido actualizarPedido(@PathVariable Integer id, @RequestBody Pedido pedidoActualizado) {
        Pedido pedido = pedidoRepository.findById(id).orElse(null);

        if (pedido == null) {
            return null;
        }

        pedido.setFecha(pedidoActualizado.getFecha());
        pedido.setTotal(pedidoActualizado.getTotal());
        pedido.setCliente(pedidoActualizado.getCliente());

        return pedidoRepository.save(pedido);
    }

    @DeleteMapping("/{id}")
    public void eliminarPedido(@PathVariable Integer id) {
        pedidoRepository.deleteById(id);
    }
}