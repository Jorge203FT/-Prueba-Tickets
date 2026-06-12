<template>
  <section class="page">
    <div class="card wide">

      <h1>Dashboard de Administración</h1>

      <div class="tabs">
        <button @click="cambiarTab('resumen')">Resumen</button>
        <button @click="cambiarTab('ventas')">Ventas</button>
        <button @click="cambiarTab('usuarios')">Usuarios</button>
        <button @click="cambiarTab('config')">Configuración</button>
        
      </div>

      <!-- RESUMEN -->
      <div v-if="tab==='resumen'">

        <div class="stats">
          <div class="stat">
            <h3>{{ stats?.vendidos }}</h3>
            <p>Tickets vendidos</p>
          </div>

          <div class="stat">
            <h3>{{ stats?.disponibles }}</h3>
            <p>Disponibles</p>
          </div>

          <div class="stat">
            <h3>S/ {{ stats?.ganancias }}</h3>
            <p>Ganancias</p>
          </div>
        </div>

        <div class="single-chart">
         <h3>Ocupación de tickets</h3>
       <div class="chart-box">
       <canvas :key="chartKey" id="ocupacionChart"></canvas>
      </div>
     </div>

      </div>

      <!-- VENTAS -->
      <div v-if="tab==='ventas'">

        <h2>Listado de Ventas</h2>

        <div
          v-for="ticket in ventas"
          :key="ticket._id"
          class="ticket"
        >
          <p><b>Código:</b> {{ ticket.codigo }}</p>
          <p><b>Comprador:</b> {{ ticket.comprador }}</p>
          <p><b>DNI:</b> {{ ticket.dni }}</p>
          <p><b>Precio:</b> S/ {{ ticket.precioPagado }}</p>
          <p><b>Fecha:</b> {{ new Date(ticket.fechaCompra).toLocaleString() }}</p>
        </div>

        <div class="pagination">
            <button :disabled="paginaVentas === 1" @click="paginaVentas--; cargarDatos()">
             Anterior
            </button>

            <span>Página {{ paginaVentas }} de {{ paginasVentas }}</span>

            <button :disabled="paginaVentas === paginasVentas" @click="paginaVentas++; cargarDatos()">
             Siguiente
            </button>
        </div>

      </div>

      <!-- USUARIOS -->
      <div v-if="tab==='usuarios'">

        <h2>Búsqueda de Usuarios</h2>

        <input
          v-model="busqueda"
          placeholder="Nombre o DNI"
        />

        <button @click="buscarUsuarios">
          Buscar
        </button>

        <div
          v-for="user in usuarios"
          :key="user._id"
          class="ticket"
        >

          <p><b>Nombre:</b> {{ user.nombre }} {{ user.apellido }}</p>
          <p><b>DNI:</b> {{ user.dni }}</p>
          <p><b>Email:</b> {{ user.email }}</p>
          <p><b>Rol:</b> {{ user.rol }}</p>
        </div>

        <div class="pagination">
          <button :disabled="paginaUsuarios === 1" @click="paginaUsuarios--; buscarUsuarios()">
            Anterior
          </button>

          <span>Página {{ paginaUsuarios }} de {{ paginasUsuarios }}</span>

          <button :disabled="paginaUsuarios === paginasUsuarios" @click="paginaUsuarios++; buscarUsuarios()">
           Siguiente
          </button>
       </div>

      </div>

      <!-- CONFIG -->
      <div v-if="tab==='config'">
  <h2>Configuración del Evento</h2>

  <label>Aforo total</label>
  <input v-model="aforoTotal" type="number" />

  <label>Precio base del ticket</label>
  <input v-model="precioBase" type="number" />

  <label>Incremento por ticket vendido</label>
  <input v-model="incremento" type="number" />

  <button @click="guardarConfig">
    Guardar configuración
  </button>
</div>

    </div>
  </section>
</template>

<script setup lang="ts">
import { nextTick, onMounted, ref } from "vue";
import Chart from "chart.js/auto";
import { api } from "../api/api";

const tab = ref("resumen");
const chartKey = ref(0);
const paginaVentas = ref(1);
const paginasVentas = ref(1);

let ocupacionChart: any = null;
const paginaUsuarios = ref(1);
const paginasUsuarios = ref(1);
const stats = ref<any>(null);
const ventas = ref<any[]>([]);
const usuarios = ref<any[]>([]);

const busqueda = ref("");

const aforoTotal = ref(0);
const precioBase = ref(0);
const incremento = ref(0);

async function crearGraficoCircular() {
  await nextTick();

  const vendidos = stats.value?.vendidos || 0;
  const disponibles = stats.value?.disponibles || 0;

  const canvas = document.getElementById("ocupacionChart") as HTMLCanvasElement;
  if (!canvas) return;

  if (ocupacionChart) {
    ocupacionChart.destroy();
    ocupacionChart = null;
  }

  ocupacionChart = new Chart(canvas, {
    type: "doughnut",
    data: {
      labels: ["Vendidos", "Disponibles"],
      datasets: [
        {
          data: [vendidos, disponibles],
          backgroundColor: ["#8b001d", "#d1d5db"],
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
    },
  });
}

async function cambiarTab(nombre: string) {
  tab.value = nombre;

  if (nombre === "resumen") {
    chartKey.value++;

    setTimeout(async () => {
      await crearGraficoCircular();
    }, 150);
  }
}
async function cargarDatos() {

  stats.value = await api.adminStats();

  const resVentas = await api.adminSales(paginaVentas.value);
  ventas.value = resVentas.data;
  paginasVentas.value = resVentas.pages;

  aforoTotal.value =
    stats.value.config.aforoTotal;

  precioBase.value =
    stats.value.config.precioBase;

  incremento.value =
    stats.value.config.incremento;

    if (tab.value === "resumen") {
  chartKey.value++;

  setTimeout(async () => {
    await crearGraficoCircular();
  }, 150);
}
}

async function buscarUsuarios() {
  const res = await api.adminUsers(busqueda.value, paginaUsuarios.value);
  usuarios.value = res.data;
  paginasUsuarios.value = res.pages;
}

async function guardarConfig() {

  await api.updateConfig({
    aforoTotal: aforoTotal.value,
    precioBase: precioBase.value,
    incremento: incremento.value,
  });

  await cargarDatos();
}

onMounted(cargarDatos);
</script>