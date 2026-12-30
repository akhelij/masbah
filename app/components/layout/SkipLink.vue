<script setup lang="ts">
// First tab stop on every page: jumps past the header to <main id="main">.
// Plain #main anchor without JS; with JS we move focus ourselves so the hash
// never enters the router history.
const { t } = useI18n()

function skip(): void {
  document.getElementById('main')?.focus({ preventScroll: true })
  // <main> starts right under the sticky header, so the top of the page is its start.
  window.scrollTo({ top: 0 })
}
</script>

<template>
  <a href="#main" class="skip-link" @click.prevent="skip">{{ t('nav.skipToContent') }}</a>
</template>

<style scoped>
.skip-link {
  position: fixed;
  top: 0.6rem;
  inset-inline-start: 0.6rem;
  z-index: 100;
  padding: 0.7rem 1.1rem;
  border-radius: var(--r-md);
  background: #fff;
  color: var(--aqua-800);
  font-weight: 700;
  transform: translateY(-200%);
}
.skip-link:focus {
  transform: none;
}
</style>
