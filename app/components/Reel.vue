<script setup lang="ts">
import { Play, X } from '@lucide/vue'
const media = useMedia()
const { tr } = usePortfolio()
const dialog = useTemplateRef('dialog')
const loaded = ref(false)
const id = useRuntimeConfig().public.vimeoId
const video = /^\d+$/.test(id) ? id : ''
function start() {
  document.querySelectorAll('audio').forEach((node) => node.pause())
  loaded.value = true
  dialog.value!.showModal()
}
</script>
<template>
  <button class="reel" @click="start" aria-haspopup="dialog" data-action="▶">
    <span class="meta">{{ tr('Putar', 'Play') }} <Play /> Showreel</span>
    <span class="film"
      ><img
        v-for="p in projects"
        :src="media('art/' + p.showcase.scene + '-sm.webp')"
        :key="p.index"
        width="1080"
        height="1814"
        alt=""
        loading="lazy"
    /></span>
  </button>
  <dialog ref="dialog" aria-label="Showreel" data-lenis-prevent class="cinema" @close="loaded = false">
    <button @click="dialog?.close()" autofocus><X /> {{ tr('Tutup', 'Close') }}</button>
    <template v-if="loaded">
      <iframe
        v-if="video"
        title="Showreel"
        :src="'https://player.vimeo.com/video/' + video + '?autoplay=1&dnt=1'"
        allow="autoplay; fullscreen"
      ></iframe>
      <video
        v-else
        :src="media('art/reel.mp4')"
        controls
        playsinline
        autoplay
        muted
        :aria-label="tr('Rekaman tiga demo tanpa suara', 'Silent recording of three demos')"
      ></video>
    </template>
  </dialog>
</template>
