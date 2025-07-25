<script>

</script>

<template>
  <div class="flex h-screen">
    <Sidebar />
    <div class="flex-1 flex flex-col">
      <Navbar />
      <main class="p-4 flex-1 overflow-auto"><slot /></main>
    </div>
  </div>
</template>


<style>

</style>