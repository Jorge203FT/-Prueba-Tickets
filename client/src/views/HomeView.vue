<template>
  <section class="page home-bg">
    <div class="card">
      <h1>Evento Principal</h1>
      <p>Compra tu ticket de forma rápida y segura.</p>

      <h2>Disponibles: {{ config?.disponibles ?? 0 }}</h2>
      <h3>Precio actual: S/ {{ config?.precioActual ?? 0 }}</h3>

      <button v-if="!user" @click="$emit('go', 'login')">
        Iniciar sesión para comprar
      </button>

      <button v-else @click="buyTicket">
        Comprar ticket
      </button>

      <p>{{ message }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { api, getUser } from "../api/api";

const config = ref<any>(null);
const user = ref(getUser());
const message = ref("");

async function loadConfig() {
  config.value = await api.config();
}

async function buyTicket() {
  try {
    await api.buyTicket();
    message.value = "Ticket comprado correctamente";
    await loadConfig();
  } catch (error: any) {
    message.value = error.message;
  }
}

onMounted(loadConfig);
</script>