<script setup lang="ts">
import { X, Menu, Sun, Moon, Volume2, VolumeX } from '@lucide/vue'
const ui = usePortfolio()
const { tr } = ui
const menu = useTemplateRef('menu')
const items = computed(() => [
  { to: '/work', title: tr('Karya', 'Selected work') },
  { to: '/about', title: tr('Tentang', 'About') },
  { to: '/lab', title: tr('Eksperimen', 'Experiments') },
])
function open() {
  document.querySelectorAll('audio').forEach((a) => a.pause())
  menu.value?.showModal()
}
</script>
<template>
  <header class="site-header meta">
    <NuxtLink to="/" aria-label="Sabil Ahmad" class="brand">SA <span>✦</span></NuxtLink>
    <NuxtLink v-for="item in items" :key="item.to" :to="item.to">{{ item.title }}</NuxtLink>
    <NuxtLink to="#contact"
      >{{ tr('Kontak', 'Contact') }} <span class="arrow ne" aria-hidden="true"></span
    ></NuxtLink>
    <button @click="open" aria-haspopup="dialog" aria-label="Menu">
      <Menu :size="23" /> <span>Menu</span>
    </button>
  </header>
  <dialog ref="menu" class="menu" aria-label="Menu" data-lenis-prevent>
    <div class="spread meta">
      <span>Sabil Ahmad</span
      ><button @click="menu?.close()" autofocus>{{ tr('Tutup', 'Close') }} <X /></button>
    </div>
    <nav @click="menu?.close()">
      <NuxtLink to="/">{{ tr('Beranda', 'Home') }}</NuxtLink>
      <NuxtLink v-for="item in items" :to="item.to" :key="item.to">{{ item.title }}</NuxtLink>
      <NuxtLink to="#contact">{{ tr('Kontak', 'Contact') }}</NuxtLink>
    </nav>
    <div class="options">
      <button @click="ui.lang = ui.lang === 'id' ? 'en' : 'id'">
        {{ tr('English', 'Bahasa Indonesia') }}
      </button>
      <button @click="ui.theme = ui.theme === 'light' ? 'dark' : 'light'">
        <Moon v-if="ui.theme === 'light'" /><Sun v-else />{{
          ui.theme === 'light' ? tr('Gelap', 'Dark') : tr('Terang', 'Light')
        }}
      </button>
      <button :aria-pressed="ui.sound" @click="ui.sound = !ui.sound">
        <Volume2 v-if="ui.sound" /><VolumeX v-else />{{ tr('Suara', 'Sound') }}
      </button>
    </div>
  </dialog>
</template>
