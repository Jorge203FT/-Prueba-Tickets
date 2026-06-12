<template>
  <section class="page">
    <div class="card">
      <h1>Iniciar sesión</h1>

      <input v-model="email" placeholder="Correo electrónico" />
      <input v-model="password" type="password" placeholder="Contraseña" />

      <button @click="submit">Ingresar</button>

      <p class="msg">{{ message }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { api, saveSession } from "../api/api";

const emit = defineEmits(["logged"]);

const email = ref("");
const password = ref("");
const message = ref("");

async function submit() {
  try {
    const res = await api.login({
      email: email.value,
      password: password.value,
    });

    saveSession(res.token, res.user);
    emit("logged");
  } catch (error: any) {
    message.value = error.message;
  }
}
</script>