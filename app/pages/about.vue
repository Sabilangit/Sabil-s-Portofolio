<script setup lang="ts">
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { SplitText } from 'gsap/SplitText'
const ui = usePortfolio()
const { tr } = ui
const media = useMedia()
useHead({ title: () => tr('Tentang', 'About') })
const headline = useTemplateRef('headline')
const trace = useTemplateRef('trace')
useMotion((gsap) => {
  gsap.registerPlugin(DrawSVGPlugin, SplitText)
  const type = SplitText.create(headline.value!, { type: 'chars', aria: 'auto' })
  gsap.from(type.chars, { yPercent: 24, opacity: 0, duration: 0.68, ease: 'power3.out', stagger: 0.04 })
  gsap.from(trace.value, {
    drawSVG: '0%',
    scrollTrigger: { trigger: trace.value, start: 'top 90%', end: 'bottom 43%', scrub: true },
  })
})
</script>
<template>
  <main id="content" class="about-page">
    <section class="portrait" id="top">
      <SoundObject inside />
      <h1 ref="headline">Ahmad</h1>
      <NuxtLink to="#profile" class="meta">Sabil Ahmad &nbsp; (Banjarbaru) &nbsp; ↓</NuxtLink>
    </section>
    <section class="story" id="profile">
      <div>
        <div class="meta">(01) &nbsp; {{ tr('Profil', 'Profile') }}</div>
        <svg viewBox="0 0 520 225" fill="none" stroke="currentColor" aria-hidden="true">
          <path
            ref="trace"
            stroke-linecap="round"
            stroke-width="10"
            d="M-20 118C21 124 136 86 165 52C199 11 121 13 69 52C12 95 187 91 157 149C132 196 34 193 39 165C43 139 163 147 193 116C211 97 227 96 228 109C209 79 164 157 197 154C215 152 226 125 234 107C225 129 218 161 249 144C283 125 326 28 305 32C283 36 255 126 256 150C281 89 319 94 297 130C274 168 264 133 296 134C317 135 337 114 342 102C323 139 327 169 365 137C398 109 448 12 412 38C387 57 357 145 387 149C417 154 459 115 499 100M351 76L353 73"
          />
        </svg>
      </div>
      <div>
        <h2>
          {{
            tr(
              'Halo, saya Sabil. Dari Banjarbaru, saya membangun aplikasi web dan Android.',
              'Hi, I’m Sabil. I build web and Android apps in Banjarbaru, Indonesia.',
            )
          }}
        </h2>
        <p>
          {{
            tr(
              'Saya mahasiswa Teknologi Informasi di UIN Antasari Banjarmasin. Saya suka membuat aplikasi yang tetap berguna saat koneksi putus. Di MUSA, satu ketukan menyuarakan nilai uang. Di KOMPAK, ketukan yang sama membantu anak bilang ingin minum.',
              'I study Information Technology at UIN Antasari Banjarmasin. I like building apps that stay useful offline. One tap reads out a banknote in MUSA. In KOMPAK, it helps a child ask for a drink.',
            )
          }}
        </p>
      </div>
    </section>
    <section class="story" id="process">
      <h3>{{ tr('Cara saya bekerja', 'How I work') }}</h3>
      <div>
        <details v-for="step in processSteps" :key="step.en[0]">
          <summary>{{ step[ui.lang][0] }}</summary>
          <p>{{ step[ui.lang][1] }}</p>
          <NuxtLink class="link" :to="'/work/' + step.project.toLowerCase()"
            >{{ step.project }} <span class="arrow ne" aria-hidden="true"></span
          ></NuxtLink>
        </details>
      </div>
    </section>
    <section class="story" id="toolkit">
      <h3>Toolkit</h3>
      <div>
        <div class="tools" v-for="group in toolkit" :key="group.label.en">
          <h4>{{ group.label[ui.lang] }}</h4>
          <p>{{ group.note[ui.lang] }}</p>
          <div>
            <span v-for="item in group.items" :key="item.name"
              ><img :src="media(item.icon)" alt="" width="24" height="24" />{{ item.name }}</span
            >
          </div>
          <NuxtLink
            v-for="name in group.usedIn"
            :key="name"
            class="link"
            :to="name === 'Portfolio' ? '/' : '/work/' + name.toLowerCase()"
            >{{ name }} <span class="arrow ne" aria-hidden="true"></span
          ></NuxtLink>
        </div>
      </div>
    </section>
    <Reel /><Closing />
  </main>
</template>
