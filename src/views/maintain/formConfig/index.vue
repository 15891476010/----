<template>
  <div class="app-container">
    <FormConfigIndex />
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: "SysFormIndex",
  inheritAttrs: false,
});
import FormConfigIndex from "@/components/FormConfigIndex/index.vue";
onMounted(() => {});
</script>
