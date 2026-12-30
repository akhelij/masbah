<script setup lang="ts">
// Marketing/public shell: sticky header, full-bleed-capable slot,
// desktop footer, and the mobile bottom tab bar.
// A pool page has its own fixed booking bar, which would cover the tab bar.
const route = useRoute()
const showTabBar = computed(() => !String(route.name ?? '').startsWith('pools-id___'))
</script>

<template>
  <div class="shell">
    <SkipLink />
    <PHeader />
    <main id="main" class="shell-main" :class="{ 'has-tabbar': showTabBar }" tabindex="-1">
      <slot />
    </main>
    <AppFooter class="hidden md:block" />
    <PTabBar v-if="showTabBar" class="md:hidden fixed bottom-0 inset-x-0 z-40" />
    <AuthGateHost />
  </div>
</template>

<style scoped>
.shell {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
}
.shell-main {
  flex: 1;
}
/* Clear the fixed mobile tab bar (≈ tab height + safe area). */
@media (max-width: 767px) {
  .has-tabbar {
    padding-bottom: calc(72px + env(safe-area-inset-bottom));
  }
}
</style>
