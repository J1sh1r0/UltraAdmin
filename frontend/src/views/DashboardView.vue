<template>
  <div class="p-4">
    <h1 class="p-text-2xl p-text-bold mb-4">
      Bienvenido al Panel de Supervisión <span class="p-text-primary">UltraLink</span>
    </h1>

    <div class="p-grid p-nogutter p-justify-between p-mt-4 p-gap-4">
      <!-- Tarjeta 1 -->
      <div class="p-col-12 p-md-4">
        <div class="p-card shadow-2 p-p-4 surface-card border-round-xl hover:shadow-4 transition-duration-200">
          <div class="p-d-flex p-ai-center p-gap-3">
            <i class="pi pi-calendar p-text-4xl p-text-primary"></i>
            <div>
              <div class="p-text-secondary p-text-sm">Acciones de hoy</div>
              <div class="p-text-3xl p-text-primary font-bold">42</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Tarjeta 2 -->
      <div class="p-col-12 p-md-4">
        <div class="p-card shadow-2 p-p-4 surface-card border-round-xl hover:shadow-4 transition-duration-200">
          <div class="p-d-flex p-ai-center p-gap-3">
            <i class="pi pi-users p-text-4xl" style="color: #10b981"></i>
            <div>
              <div class="p-text-secondary p-text-sm">Técnicos activos</div>
              <div class="p-text-3xl" style="color: #059669; font-weight: bold">5</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Tarjeta 3 -->
      <div class="p-col-12 p-md-4">
        <div class="p-card shadow-2 p-p-4 surface-card border-round-xl hover:shadow-4 transition-duration-200">
          <div class="p-d-flex p-ai-center p-gap-3">
            <i class="pi pi-image p-text-4xl" style="color: #8b5cf6"></i>
            <div>
              <div class="p-text-secondary p-text-sm">Fotos subidas</div>
              <div class="p-text-3xl" style="color: #7c3aed; font-weight: bold">67</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// Aquí puedes traer los datos reales más adelante
</script>
