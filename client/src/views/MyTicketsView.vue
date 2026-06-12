<template>
  <section class="page">
    <div class="card wide">
      <h1>Mis Tickets</h1>

      <div v-if="tickets.length === 0">
        <p>No tienes tickets comprados.</p>
      </div>

      <div v-for="ticket in tickets" :key="ticket._id" class="ticket">
        <h3>{{ ticket.evento }}</h3>
        <p><b>Código:</b> {{ ticket.codigo }}</p>
        <p><b>Precio:</b> S/ {{ ticket.precioPagado }}</p>
        <p><b>Fecha:</b> {{ new Date(ticket.fechaCompra).toLocaleString() }}</p>

        <button @click="$emit('detail', ticket._id)">
          Ver detalle
        </button>
      </div>

      <p class="msg">{{ message }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { api } from "../api/api";

const tickets = ref<any[]>([]);
const message = ref("");

async function loadTickets() {
  try {
    const res = await api.myTickets();
    tickets.value = res.data;
  } catch (error: any) {
    message.value = error.message;
  }
}

onMounted(loadTickets);
</script>