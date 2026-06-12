<template>
  <section class="page">
    <div class="card">
      <h1>Registro</h1>

      <input v-model="dni" placeholder="DNI" />
      <input v-model="nombre" placeholder="Nombre" />
      <input v-model="apellido" placeholder="Apellido" />
      <input v-model="email" placeholder="Correo" />
      <input
        v-model="password"
        type="password"
        placeholder="Contraseña"
      />

      <button @click="submit">Registrarme</button>

      <p class="msg">{{ message }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { api, saveSession } from "../api/api";

const emit = defineEmits(["registered"]);

const dni = ref("");
const nombre = ref("");
const apellido = ref("");
const email = ref("");
const password = ref("");
const message = ref("");

async function submit() {
  try {
    const res = await api.register({
      dni: dni.value,
      nombre: nombre.value,
      apellido: apellido.value,
      email: email.value,
      password: password.value,
    });

    saveSession(res.token, res.user);

    message.value = "Registro exitoso";
    emit("registered");
  } catch (error: any) {
    message.value = error.message;
  }
}
</script>