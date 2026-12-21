<script setup lang="ts">
const { tr } = usePortfolio()
const media = useMedia()
const active = ref(0)
const items = computed(() => [
  {
    name: 'Cap Suara',
    note: tr(
      'Tekan stempel untuk mencetak gelombang dari rekaman Rp5.000.',
      'Press the stamp to print the waveform of the Rp5,000 recording.',
    ),
  },
  {
    name: 'Poster Suara',
    note: tr(
      'Ketuk poster untuk mengganti rekaman yang membentuk huruf dan gelombang.',
      'Tap the poster to switch the recording behind the type and waveform.',
    ),
  },
  {
    name: 'Jejak',
    note: tr(
      'Pilih warna baru untuk cincin 60 bilah. Lihat hasilnya di bagian kontak.',
      'Choose a new colour for the 60 bars and see the ring change in Contact.',
    ),
  },
])
const ui = usePortfolio()
const poster = ref(0)
const print = ref(false)
function experiment() {
  if (active.value === 0) print.value = !print.value
  if (active.value === 1) poster.value = (poster.value + 1) % bills.length
  if (active.value === 2) ui.card = (ui.card + 1) % needs.length
}
useHead({ title: () => tr('Eksperimen', 'Experiments') })
</script>
<template>
  <main id="content">
    <section class="lab" id="top">
      <div class="spread meta">
        <h1>{{ tr('Eksperimen', 'Experiments') }}</h1>
        0{{ active + 1 }} / 03
      </div>
      <button
        class="piece"
        :class="'piece-' + active"
        @click="experiment"
        :aria-label="items[active]!.note"
        data-action="+"
      >
        <template v-if="active === 0">
          <img :src="media('art/cap.webp')" alt="" :class="{ stamped: print }" />
          <span v-if="print" class="print">S.</span>
        </template>
        <template v-else-if="active === 1">
          <strong>{{ bills[poster]!.spoken }}</strong>
          <span class="wave"
            ><b v-for="(v, i) in waves[poster]" :key="i" :style="{ height: v * 94 + 5 + '%' }"></b
          ></span>
        </template>
        <svg v-else viewBox="-165 -165 330 330" aria-hidden="true">
          <rect
            width="7"
            v-for="(v, i) in waves[ui.bill]"
            :key="i"
            x="-3"
            y="90"
            :height="10 + 63 * v"
            :transform="'rotate(' + i * 6 + ')'"
            :fill="'#' + spokeColor(i, ui.card, ui.person)"
          />
        </svg>
      </button>
      <div class="lab-tools">
        <div @keydown="arrowNavigation">
          <button
            v-for="(item, i) in items"
            :key="item.name"
            :aria-pressed="active === i"
            @click="active = i"
          >
            {{ item.name }}
          </button>
        </div>
        <p role="status">{{ items[active]!.note }}</p>
      </div>
    </section>
    <Closing />
  </main>
</template>
