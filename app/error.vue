<script setup lang="ts">
import type { NuxtError } from '#app'
defineProps<{ error: NuxtError }>()
useHead({ title: 'Sabil Ahmad' })
</script>
<template>
  <main class="lab">
    <p class="meta">SA ✦ &nbsp; Sabil Ahmad / {{ error.statusCode }}</p>
    <h1 class="cover-name">{{ error.statusCode === 404 ? '404' : 'Oops' }}</h1>
    <a :href="$config.app.baseURL" class="link">← Beranda / Home</a>
  </main>
</template>
