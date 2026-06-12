<template>
  <section class="page">
    <div class="card wide">
      <h1>Detalle del Ticket</h1>

      <div v-if="ticket">
        <p><b>Código:</b> {{ ticket.codigo }}</p>
        <p><b>Evento:</b> {{ ticket.evento }}</p>
        <p><b>Comprador:</b> {{ ticket.comprador }}</p>
        <p><b>DNI:</b> {{ ticket.dni }}</p>
        <p><b>Correo:</b> {{ ticket.email }}</p>
        <p><b>Precio pagado:</b> S/ {{ ticket.precioPagado }}</p>
        <p><b>Fecha de compra:</b> {{ new Date(ticket.fechaCompra).toLocaleString() }}</p>
      </div>

      <p class="msg">{{ message }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { api } from "../api/api";

const props = defineProps<{
  ticketId: string;
}>();

const ticket = ref<any>(null);
const message = ref("");

async function loadTicket() {
  try {
    ticket.value = await api.ticketDetail(props.ticketId);
  } catch (error: any) {
    message.value = error.message;
  }
}

onMounted(loadTicket);
</script>