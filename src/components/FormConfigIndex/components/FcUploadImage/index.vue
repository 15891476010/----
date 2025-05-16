<template>
  <ElFormItem>
    <div class="layout">
      <div v-if="!modelValue" class="image-demo" @click="isShow = true">
        <el-icon color="#e5e5e5" size="50"><Plus /></el-icon>
      </div>
      <el-image
        v-else
        style="width: 100px; height: 100px; cursor: pointer"
        :src="indexData.imagePrefix + modelValue"
        fit="contain"
        @click="isShow = true"
      />
    </div>
  </ElFormItem>
  <ElDialog v-model="isShow" width="90vw" :title="title" align-center destroy-on-close>
    <PictureCom :choose-btn="true" @choose="handleChoose" />
  </ElDialog>
</template>
<script lang="ts" setup>
import PictureCom from "@/views/maintain/picture/index.vue";
import { getIndexData } from "@/utils/auth";

const indexData = getIndexData();
defineOptions({
  name: "FcUploadImage",
  inheritAttrs: false,
});
const props = defineProps({
  title: {
    type: String,
    default: "图片选择",
  },
  formCreateInject: {
    type: Object,
    default: () => ({}),
  },
  modelValue: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["update:modelValue"]);

const isShow = ref(false);
const { title } = toRefs(props);

function handleChoose(data: any) {
  console.log("data", data);
  emit("update:modelValue", data.sattDir);
  isShow.value = false;
}
</script>
<style lang="scss" scoped>
.image-demo {
  width: 100px;
  height: 100px;
  border: 2px solid #e5e5e5;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 5px;
}

.layout {
  display: block;
}
</style>
