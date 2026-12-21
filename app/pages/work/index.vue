<script setup lang="ts">
const { tr } = usePortfolio()
const index = useTemplateRef('index')
const gallery = useTemplateRef('gallery')
const active = ref(0)
useHead({ title: () => tr('Karya pilihan', 'Selected work') })
let observer: IntersectionObserver
onMounted(() => {
  observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) active.value = Number((e.target as HTMLElement).dataset.index)
      }),
    { rootMargin: '-45% 0% -45% 0%' },
  )
  gallery.value!.querySelectorAll('article').forEach((item) => observer.observe(item))
})
onBeforeUnmount(() => observer?.disconnect())
useMotion((gsap) => {
  for (const article of gallery.value!.querySelectorAll('article')) {
    gsap.fromTo(
      article.querySelector('img'),
      { scale: 1.26, yPercent: -8 },
      {
        yPercent: 8,
        ease: 'none',
        scrollTrigger: { trigger: article, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    )
  }
})
</script>
<template>
  <main id="content">
    <section class="gallery" id="top" ref="gallery">
      <h1 class="sr">{{ tr('Karya pilihan', 'Selected work') }}</h1>
      <article
        v-for="(project, i) in projects"
        :key="project.index"
        :data-index="i"
        :id="project.showcase.scene"
      >
        <Cover :project :index="i" />
      </article>
      <div class="gallery-nav meta">
        <span>0{{ active + 1 }} &nbsp; / &nbsp; 03</span>
        <NuxtLink :to="'#' + (projects[active + 1]?.showcase.scene || 'contact')"
          >{{ tr('Gulir', 'Scroll') }} ↓</NuxtLink
        >
        <button aria-haspopup="dialog" @click="index?.showModal()">{{ tr('Indeks', 'Index') }} +</button>
      </div>
    </section>
    <dialog ref="index" class="menu" data-lenis-prevent aria-label="Index">
      <div class="spread meta">
        <span>Index / 03</span><button @click="index?.close()">{{ tr('Tutup', 'Close') }} ×</button>
      </div>
      <nav>
        <NuxtLink
          v-for="(p, i) in projects"
          :key="p.index"
          @click="index?.close()"
          :to="'/work/' + p.showcase.scene"
          ><small>0{{ i + 1 }}</small> {{ p.name }}</NuxtLink
        >
      </nav>
    </dialog>
    <Closing />
  </main>
</template>
