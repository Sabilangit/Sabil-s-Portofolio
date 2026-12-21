<script setup lang="ts">
const ui = usePortfolio()
const { tr } = ui
const route = useRoute()
const index = projects.findIndex((p) => p.showcase.scene === route.params.slug)
const project = projects[index]
if (!project) throw createError({ statusCode: 404, statusMessage: 'Project not found' })
const study = project.caseStudy
const next = projects[(index + 1) % projects.length]!
const media = useMedia()
useSeoMeta({
  title: project.name,
  description: () => project.description[ui.lang],
  ogImage: useRuntimeConfig().public.siteUrl + '/' + project.image.src,
})
const photo = useTemplateRef('photo')
useMotion((gsap) => {
  gsap.fromTo(
    photo.value,
    { scale: 1.16 },
    {
      scale: 1,
      ease: 'none',
      scrollTrigger: { trigger: photo.value, start: 'top 55%', end: 'bottom 30%', scrub: true },
    },
  )
})
</script>
<template>
  <main class="study" id="content">
    <section id="top" class="title-row">
      <NuxtLink to="/work" class="meta">← {{ tr('Karya', 'Work') }}</NuxtLink>
      <h1>{{ project.name }}</h1>
      <span>0{{ index + 1 }}</span>
    </section>
    <NuxtLink class="case-image" :to="'#' + project.showcase.scene + '-demo'" data-action="↓">
      <picture
        ><source media="(max-width:600px)" :srcset="media('art/' + project.showcase.scene + '-sm.webp')" />
        <img
          ref="photo"
          :src="media('art/' + project.showcase.scene + '.webp')"
          :alt="tr('Coba demo', 'Try demo') + ' ' + project.name"
        />
      </picture>
    </NuxtLink>
    <div class="story">
      <div class="story-lead">
        <div class="meta">{{ tr('Peran', 'Role') }}</div>
        <p>{{ project.role[ui.lang] }}</p>
        <p>{{ project.tags.join(' · ') }}</p>
      </div>
      <h2>{{ project.description[ui.lang] }}</h2>
    </div>
    <Demo :project detail />
    <div class="story" v-for="part in ['problem', 'approach'] as const" :key="part">
      <h3>{{ part === 'problem' ? tr('Masalah', 'Problem') : tr('Pendekatan', 'Approach') }}</h3>
      <p>{{ study[part][ui.lang] }}</p>
    </div>
    <img
      class="showcase"
      :src="media(project.image.src)"
      :alt="project.image.alt[ui.lang]"
      loading="lazy"
      width="1024"
      height="576"
    />
    <div class="story">
      <h3>{{ tr('Keputusan', 'Decisions') }}</h3>
      <ul>
        <li v-for="item in study.highlights" :key="item.en">{{ item[ui.lang] }}</li>
      </ul>
    </div>
    <div class="story">
      <h3>{{ tr('Hasil', 'Outcome') }}</h3>
      <p>{{ study.outcome[ui.lang] }}</p>
    </div>
    <NuxtLink class="next" :to="'/work/' + next.showcase.scene"
      >{{ tr('Berikutnya', 'Next') }} &nbsp; / &nbsp; {{ next.name }}
      <span class="arrow ne" aria-hidden="true"></span
    ></NuxtLink>
    <Closing />
  </main>
</template>
