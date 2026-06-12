<template>
  <div>
    <nav>
      <button v-if="user?.rol !== 'admin'" @click="page = 'home'">Inicio</button>
      <button v-if="!user" @click="page = 'login'">Login</button>
      <button v-if="!user" @click="page = 'register'">Registro</button>
      <button v-if="user?.rol !== 'admin'" @click="page = 'myTickets'">Mis tickets</button>
      <button v-if="user?.rol === 'admin'" @click="page = 'admin'">Admin</button>
      <button v-if="user" @click="closeSession">Cerrar sesión</button>
    </nav>

    <HomeView v-if="page === 'home'" @go="page = $event" />
    <LoginView v-if="page === 'login'" @logged="onLogin" />
    <RegisterView v-if="page === 'register'" @registered="onLogin" />
    <MyTicketsView v-if="page === 'myTickets'" @detail="openDetail" />
    <TicketDetailView v-if="page === 'detail'" :ticketId="ticketId" />
    <AdminView v-if="page === 'admin'" />
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import HomeView from "./views/HomeView.vue";
import LoginView from "./views/LoginView.vue";
import RegisterView from "./views/RegisterView.vue";
import MyTicketsView from "./views/MyTicketsView.vue";
import TicketDetailView from "./views/TicketDetailView.vue";
import AdminView from "./views/AdminView.vue";
import { getUser, logout } from "./api/api";

const page = ref(getUser()?.rol === "admin" ? "admin" : "home");
const user = ref(getUser());
const ticketId = ref("");

function onLogin() {
  user.value = getUser();
  page.value = user.value?.rol === "admin" ? "admin" : "home";
}

function closeSession() {
  logout();
  user.value = null;
  page.value = "home";
}

function openDetail(id: string) {
  ticketId.value = id;
  page.value = "detail";
}
</script>