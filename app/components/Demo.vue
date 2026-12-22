<script setup lang="ts">
import { Play, Pause, ArrowUpRight } from '@lucide/vue'
const { project, detail = false } = defineProps<{ project: Project; detail?: boolean }>()
const slug = project.showcase.scene
const ui = usePortfolio()
const { tr } = ui
const media = useMedia()
const captions: Record<string, { id: string; en: string }> = useAppConfig().captions
const demo = useTemplateRef('demo')
const track = useTemplateRef('track')
const progress = ref(0)
const playing = ref(false)
const failed = ref(false)
const picked = computed(() => team[ui.person]!)
const score = computed(() =>
  Math.round(metrics.reduce((v, metric, i) => v + (metric.weight * picked.value.values[i]!) / 100, 0)),
)
function choose(i: number) {
  const el = track.value!
  if (i === ui.bill && playing.value) {
    el.pause()
    return
  }
  if (!el.hasAttribute('src') || i !== ui.bill || failed.value) {
    progress.value = 0
    ui.bill = i
    el.src = media('projects/' + bills[i]!.amount + '.mp3')
  }
  failed.value = false
  el.play().catch((error) => {
    if (error.name !== 'AbortError') failed.value = true
  })
}
function position() {
  const el = track.value
  if (!el) return
  progress.value = el.currentTime / el.duration || 0
}
let observer: IntersectionObserver | undefined
function pause() {
  track.value?.pause()
}
function visibility() {
  if (document.hidden) pause()
}
onMounted(() => {
  if (!track.value) return
  observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) pause()
  })
  observer.observe(demo.value!)
  document.addEventListener('visibilitychange', visibility)
})
onBeforeUnmount(() => {
  pause()
  observer?.disconnect()
  document.removeEventListener('visibilitychange', visibility)
})
useMotion((gsap) => {
  const el = demo.value!
  gsap.from(el.querySelectorAll('.reactive > *'), {
    y: 30,
    stagger: 0.065,
    duration: 0.6,
    ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 88%' },
  })
})
</script>
<template>
  <section ref="demo" class="demo" :class="slug" :aria-label="project.name" :id="slug + '-demo'">
    <div class="brief">
      <div class="meta">{{ project.kind[ui.lang] }}</div>
      <h2>{{ project.name }}</h2>
      <p>{{ (captions[slug] || project.showcase.description)[ui.lang] }}</p>
      <p class="role">
        {{ tr('Peran saya', 'My role') }} &nbsp; / &nbsp; {{ project.showcase.role[ui.lang] }}
      </p>
      <div class="action-row">
        <NuxtLink
          v-if="!detail"
          class="link"
          :to="'/work/' + slug"
          :aria-label="tr('Studi kasus ', 'Case study ') + project.name"
          >{{ tr('Studi kasus', 'Case study') }} <ArrowUpRight
        /></NuxtLink>
        <a class="link" target="_blank" rel="noopener" :href="project.source">GitHub <ArrowUpRight /></a>
        <a v-if="project.demo" class="link" target="_blank" rel="noopener" :href="project.demo"
          >Demo <ArrowUpRight
        /></a>
      </div>
    </div>
    <div class="reactive" v-if="slug === 'musa'">
      <audio
        ref="track"
        preload="none"
        @play="playing = true"
        @pause="playing = false"
        @ended="playing = false"
        @timeupdate="position"
      />
      <div class="wave" aria-hidden="true">
        <b
          v-for="(v, i) in waves[ui.bill]"
          :key="i"
          :class="{ played: i / 60 < progress }"
          :style="{ height: 6 + v * 93 + '%' }"
        ></b>
      </div>
      <div class="spread player">
        <button @click="choose(ui.bill)">
          <Pause v-if="playing" /><Play v-else /> {{ playing ? tr('Jeda', 'Pause') : tr('Putar', 'Play') }}
        </button>
        <span role="status">{{
          failed ? tr('Audio tidak tersedia', 'Audio unavailable') : bills[ui.bill]!.spoken
        }}</span>
      </div>
      <div class="notes" @keydown="arrowNavigation">
        <button v-for="(note, i) in bills" :key="i" :aria-pressed="ui.bill === i" @click="choose(i)">
          <img
            :src="media('projects/' + note.amount + '.webp')"
            width="540"
            height="237"
            alt=""
            loading="lazy"
          />
          Rp{{ note.amount.toLocaleString('id-ID') }}
        </button>
      </div>
    </div>
    <div class="reactive" v-else-if="slug === 'kompak'">
      <div class="spread meta">
        <span>{{ tr('Simulasi', 'Simulation') }}</span
        ><span>06 / 08</span>
      </div>
      <div class="keys" @keydown="arrowNavigation">
        <button
          v-for="(need, i) in needs"
          :key="i"
          @click="ui.card = i"
          :aria-pressed="ui.card === i"
          :style="{ background: '#' + cardColors[i] }"
        >
          <component :is="need.icon" />{{ need[ui.lang] }}
        </button>
      </div>
      <p class="response" role="status">
        {{
          ui.card < 0
            ? tr('Aku mau…', 'I want…')
            : tr('Aku mau ' + needs[ui.card]!.id.toLowerCase() + '!', needs[ui.card]!.phrase)
        }}
      </p>
    </div>
    <div v-else class="reactive score">
      <div class="spread meta">
        <span>{{ tr('Data contoh', 'Sample data') }}</span
        ><span>{{ tr('Skor', 'Score') }} / 100</span>
      </div>
      <div role="status" class="spread person">
        {{ picked.name }} <strong>{{ score }}</strong>
      </div>
      <div class="metric" v-for="(metric, i) in metrics" :key="metric.en">
        <div class="spread">
          <span>{{ metric[ui.lang] }} · {{ metric.weight }}%</span>
          <strong
            >{{ picked.values[i] }} × {{ metric.weight }}% =
            {{ (picked.values[i]! * metric.weight) / 100 }}</strong
          >
        </div>
        <div class="meter"><b :style="{ width: picked.values[i] + '%' }"></b></div>
      </div>
      <div class="people" @keydown="arrowNavigation">
        <button
          v-for="(member, i) in team"
          :key="member.name"
          @click="ui.person = i"
          :aria-pressed="ui.person === i"
        >
          {{ member.name }}
        </button>
      </div>
    </div>
  </section>
</template>
