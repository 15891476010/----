import { createApp, ref } from "vue";
import App from "./App.vue";
import setupPlugins from "@/plugins";
import FcDesigner from "@form-create/designer";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";

// 暗黑主题样式
import "element-plus/theme-chalk/dark/css-vars.css";
// 暗黑模式自定义变量
import "@/styles/dark/css-vars.css";
import "@/styles/index.scss";
import "uno.css";

// 全局引入 animate.css
import "animate.css";

// 提升滚动性能
import "default-passive-events";

import FcUploadImage from "@/components/FormConfigIndex/components/FcUploadImage/index.vue";

import PublicApi from "@/api/public.api";
import { setIndexData } from "@/utils/auth";

const app = createApp(App);

// 创建响应式的全局数据
const indexData = ref(null);

async function loadIndexData() {
  try {
    const res = await PublicApi.getIndexDataApi();
    console.log("Index data loaded:", res);
    setIndexData(res);
    indexData.value = res;
  } catch (error) {
    console.error("Failed to load index data:", error);
    // 可以在这里设置默认值或错误状态
    indexData.value = null;
  }
}

// 注册插件
app.use(setupPlugins);
app.use(ElementPlus);
app.use(FcDesigner);
app.use(FcDesigner.formCreate);
app.component("FcUploadImage", FcUploadImage);

// 提供全局数据（推荐方式）
app.provide("indexData", indexData);

// 或者也可以挂载到全局属性（可选）
app.config.globalProperties.$indexData = indexData;

// 挂载应用
app.mount("#app");

// 在挂载后异步加载数据
loadIndexData();
