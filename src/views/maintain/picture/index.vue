<template>
  <div class="picture-manager-container">
    <!-- 左侧分类列表 -->
    <div class="category-sidebar">
      <div class="category-header">
        <h3>素材分类</h3>
        <el-button type="primary" size="small" icon="Plus" @click="handleAddCategory">
          添加
        </el-button>
      </div>
      <el-scrollbar height="calc(100vh - 180px)">
        <el-tree
          :data="categoryList"
          :props="defaultProps"
          node-key="id"
          highlight-current
          @node-click="handleNodeClick"
        >
          <template #default="{ node, data }">
            <div class="custom-tree-node">
              <span>{{ node.label }}</span>
              <div class="node-actions">
                <el-button
                  type="primary"
                  link
                  icon="Edit"
                  @click.stop="handleEditCategory(data)"
                ></el-button>
                <el-button
                  type="danger"
                  link
                  icon="Delete"
                  @click.stop="handleDeleteCategory(data)"
                ></el-button>
              </div>
            </div>
          </template>
        </el-tree>
      </el-scrollbar>
    </div>

    <!-- 右侧图片内容区 -->
    <div class="picture-content">
      <!-- 顶部操作栏 -->
      <div class="operation-bar">
        <div class="action-buttons">
          <el-upload
            class="upload-demo"
            action="#"
            multiple
            :on-change="handleFileChange"
            :auto-upload="false"
            :show-file-list="false"
            style="display: inline; margin-right: 10px"
          >
            <el-button type="primary" size="small">上传图片</el-button>
          </el-upload>
          <el-button
            type="success"
            style="margin-right: 10px"
            size="small"
            @click="urlUploadDialogVisible = true"
          >
            URL上传
          </el-button>
          <el-button
            v-if="chooseBtn"
            type="primary"
            size="small"
            style="margin-right: 10px"
            :disabled="!selectedImages.length"
            @click="handleChooseImage"
          >
            使用选中图片
          </el-button>
          <el-button
            v-else
            type="danger"
            icon="Delete"
            size="small"
            style="margin-right: 10px"
            :disabled="!selectedImages.length"
            @click="handleBatchDelete"
          >
            批量删除
          </el-button>
          <el-radio-group v-model="viewMode" size="small">
            <el-radio-button value="grid">
              <el-icon><Grid /></el-icon>
            </el-radio-button>
            <el-radio-button value="list">
              <el-icon><List /></el-icon>
            </el-radio-button>
          </el-radio-group>
        </div>
      </div>

      <!-- 图片展示区 -->
      <div class="picture-display">
        <el-scrollbar>
          <div :class="['image-container', viewMode === 'list' ? 'list-view' : 'grid-view']">
            <div v-if="loading" class="loading-container">
              <el-skeleton animated />
            </div>
            <template v-else-if="imageList.length">
              <div
                v-for="item in imageList"
                :key="item.id"
                :class="['image-item', { selected: selectedImages.includes(item.id) }]"
                @click="toggleSelectImage(item.id)"
              >
                <div class="image-wrapper">
                  <el-image
                    :src="item.attDir + item.sattDir"
                    :alt="item.name"
                    fit="contain"
                    lazy
                    show-progress
                    :preview-src-list="[]"
                    :initial-index="0"
                    @click.stop="previewImage(item)"
                  >
                    <template #error>
                      <div class="image-error">
                        <el-icon><icon-picture /></el-icon>
                      </div>
                    </template>
                  </el-image>
                  <div class="image-overlay">
                    <div class="image-actions">
                      <el-button
                        type="primary"
                        circle
                        icon="ZoomIn"
                        @click.stop="previewImage(item)"
                      ></el-button>
                      <el-button
                        type="danger"
                        circle
                        icon="Delete"
                        @click.stop="handleDeleteImage(item)"
                      ></el-button>
                    </div>
                  </div>
                </div>
                <div class="image-info">
                  <div class="image-name" :title="item.name">{{ item.name }}</div>
                  <div class="image-meta">
                    <span>{{ formatFileSize(item.attSize) }}</span>
                    <span>{{ formatDate(item.createTime) }}</span>
                  </div>
                </div>
              </div>
            </template>
            <el-empty v-else description="暂无图片" />
          </div>
        </el-scrollbar>
      </div>

      <!-- 分页 -->
      <div class="pagination-container">
        <pagination
          v-if="total > 0"
          v-model:total="total"
          v-model:page="fileQueryParams.pageNum"
          v-model:limit="fileQueryParams.pageSize"
          @pagination="fetchImages"
        />
      </div>
    </div>

    <!-- 分类操作对话框 -->
    <el-dialog
      v-model="categoryDialogVisible"
      :title="categoryForm.id ? '编辑分类' : '添加分类'"
      width="500px"
      destroy-on-close
    >
      <el-form
        ref="categoryFormRef"
        :model="categoryForm"
        label-width="80px"
        :rules="categoryRules"
      >
        <el-form-item label="上级分类">
          <el-cascader
            v-model="categoryForm.pid"
            :options="categoryList"
            :props="{
              checkStrictly: true,
              label: 'name',
              value: 'id',
              children: 'child',
            }"
            clearable
            placeholder="请选择上级分类，不选则为顶级分类"
          />
        </el-form-item>
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="categoryForm.name" placeholder="请输入分类名称"></el-input>
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="categoryForm.sort" :min="0" :max="999"></el-input-number>
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="categoryForm.status" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="categoryDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitCategoryForm">确认</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 图片预览 -->
    <el-image-viewer
      v-if="showViewer"
      :url-list="previewUrlList"
      :initial-index="previewIndex"
      :hide-on-click-modal="false"
      @close="showViewer = false"
    />

    <!-- URL上传对话框 -->
    <el-dialog v-model="urlUploadDialogVisible" title="URL上传图片" width="500px" destroy-on-close>
      <el-form
        ref="urlUploadFormRef"
        :model="urlUploadForm"
        label-width="80px"
        :rules="urlUploadRules"
      >
        <el-form-item label="图片URL" prop="url">
          <el-input v-model="urlUploadForm.url" placeholder="请输入图片URL地址"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="urlUploadDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitUrlUpload">确认上传</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ElMessage, ElMessageBox, FormInstance } from "element-plus";
import { Picture as IconPicture } from "@element-plus/icons-vue";
import CategoryAPI, {
  CategoryPageQuery,
  CategoryPageVO,
  CategoryRequest,
} from "@/api/system/category.api";
import AttachmentAPI, { AttachmentPageQuery } from "@/api/system/attachment.ts";
import { CategoryTypeEnum } from "@/enums";

defineOptions({
  name: "Picture",
  inheritAttrs: false,
});

const emit = defineEmits(["choose"]);

const props = defineProps({
  chooseBtn: {
    type: Boolean,
    default: false,
  },
});

const { chooseBtn } = toRefs(props);

// 分类相关
const categoryList = ref<CategoryPageVO[]>([]);
const defaultProps = {
  children: "child",
  label: "name",
};

// 查询参数
const queryParams = reactive<CategoryPageQuery>({
  name: "",
  status: true,
  type: CategoryTypeEnum.Attachment, // 图片分类类型
});

// 获取分类树
const handleQuery = async () => {
  try {
    const res = await CategoryAPI.getTree(queryParams);
    categoryList.value = res[0].child;
    categoryList.value.unshift({
      id: 0,
      name: "全部分类",
      child: [],
    });
    console.log("分类数据:", res);
  } catch (error) {
    console.error("获取分类失败:", error);
  }
};

// 图片列表相关
const currentCategory = ref<number | string>(0);
const viewMode = ref("grid");
const loading = ref(false);
const imageList = ref<any[]>([]);
const selectedImages = ref<number[]>([]);
const total = ref(0);
const fileQueryParams = reactive<AttachmentPageQuery>({
  name: "",
  pid: "",
  pageNum: 1,
  pageSize: 12,
});

// 模拟图片数据
const fetchImages = async () => {
  loading.value = true;
  try {
    const res = await AttachmentAPI.getPage(fileQueryParams);
    imageList.value = res.records;
    total.value = res.total; // 模拟总数
  } catch (error) {
    console.error("获取图片失败:", error);
    ElMessage.error("获取图片列表失败");
  } finally {
    loading.value = false;
  }
};

// 选择分类节点
const handleNodeClick = (data: CategoryPageVO) => {
  currentCategory.value = data.id || null;
  fileQueryParams.pageNum = 1;
  fileQueryParams.pid = currentCategory.value as string;
  fetchImages();
};

// 图片选择
const toggleSelectImage = (id: number) => {
  const index = selectedImages.value.indexOf(id);
  if (index > -1) {
    selectedImages.value.splice(index, 1);
  } else {
    selectedImages.value.push(id);
  }
};

// 批量删除
const handleBatchDelete = () => {
  if (!selectedImages.value.length) return;

  ElMessageBox.confirm(`确定要删除选中的 ${selectedImages.value.length} 张图片吗？`, "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(async () => {
      await AttachmentAPI.deleteByIds(selectedImages.value);
      // 这里应该调用实际的API删除图片
      ElMessage.success("删除成功");
      selectedImages.value = [];
      fetchImages();
    })
    .catch(() => {
      // 取消删除
    });
};

// 删除单张图片
const handleDeleteImage = (item: any) => {
  ElMessageBox.confirm(`确定要删除图片 ${item.name}？`, "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(async () => {
      await AttachmentAPI.deleteByIds([item.id]);
      // 这里应该调用实际的API删除图片
      ElMessage.success("删除成功");
      fetchImages();
    })
    .catch(() => {
      // 取消删除
    });
};

// 图片预览
const showViewer = ref(false);
const previewUrlList = ref<string[]>([]);
const previewIndex = ref(0);

// URL上传相关
const urlUploadDialogVisible = ref(false);
const urlUploadFormRef = ref<FormInstance>();
const urlUploadForm = reactive({
  url: "",
});

const urlUploadRules = {
  url: [
    { required: true, message: "请输入图片URL地址", trigger: "blur" },
    { type: "url", message: "请输入有效的URL地址", trigger: "blur" },
  ],
};

const submitUrlUpload = async () => {
  if (!urlUploadFormRef.value) return;

  await urlUploadFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        const current = currentCategory.value || 0;
        await AttachmentAPI.urlUpload(
          null as any,
          "attachment",
          current as number,
          urlUploadForm.url
        );
        ElMessage.success("上传成功");
        urlUploadDialogVisible.value = false;
        urlUploadForm.url = "";
        fetchImages();
      } catch (error) {
        console.error("URL上传失败:", error);
        ElMessage.error("URL上传失败");
      }
    }
  });
};

const previewImage = (item: any) => {
  // 设置预览图片URL列表
  previewUrlList.value = imageList.value.map((img) => img.attDir + img.sattDir);

  // 设置当前预览的图片索引
  const currentIndex = imageList.value.findIndex((img) => img.id === item.id);
  previewIndex.value = currentIndex >= 0 ? currentIndex : 0;
  // 显示查看器
  showViewer.value = true;
};

const handleFileChange = async (file: any) => {
  // 自动提交上传
  if (file.raw) {
    const current = currentCategory.value || 0;
    await AttachmentAPI.upload(file.raw, "attachment", current);
    fetchImages();
  }
};

// 分类操作相关
const categoryDialogVisible = ref(false);
const categoryFormRef = ref<FormInstance>();
const categoryForm = reactive<CategoryRequest>({
  name: "",
  pid: null,
  type: 2,
  status: true,
  sort: 0,
});

const categoryRules = {
  name: [
    { required: true, message: "请输入分类名称", trigger: "blur" },
    { min: 2, max: 20, message: "长度在 2 到 20 个字符", trigger: "blur" },
  ],
  sort: [{ required: true, message: "请输入排序值", trigger: "blur" }],
};

const handleAddCategory = () => {
  categoryForm.id = undefined;
  categoryForm.name = "";
  categoryForm.pid = null;
  categoryForm.sort = 0;
  categoryForm.status = true;
  categoryDialogVisible.value = true;
};

const handleEditCategory = (data: CategoryPageVO) => {
  categoryForm.id = data.id;
  categoryForm.name = data.name || "";
  categoryForm.pid = data.pid;
  categoryForm.sort = data.sort || 0;
  categoryForm.status = data.status !== false;
  categoryDialogVisible.value = true;
};

const handleDeleteCategory = (data: CategoryPageVO) => {
  if (!data.id) return;

  ElMessageBox.confirm(
    `确定要删除分类 ${data.name}？删除后不可恢复，且会删除其下所有子分类和图片。`,
    "警告",
    {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    }
  )
    .then(async () => {
      try {
        await CategoryAPI.delete(data.id as number);
        ElMessage.success("删除成功");
        handleQuery();
      } catch (error) {
        console.error("删除分类失败:", error);
        ElMessage.error("删除分类失败");
      }
    })
    .catch(() => {
      // 取消删除
    });
};

const submitCategoryForm = async () => {
  if (!categoryFormRef.value) return;

  await categoryFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (categoryForm.id) {
          await CategoryAPI.update(categoryForm);
          ElMessage.success("更新成功");
        } else {
          categoryForm.pid = categoryForm.pid[0] || 0;
          await CategoryAPI.add(categoryForm);
          ElMessage.success("添加成功");
        }
        categoryDialogVisible.value = false;
        handleQuery();
      } catch (error) {
        console.error("保存分类失败:", error);
        ElMessage.error("保存失败");
      }
    }
  });
};

// 工具函数
const formatFileSize = (bytes: number) => {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return (bytes / Math.pow(k, i)).toFixed(2) + " " + sizes[i];
};

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

function handleChooseImage() {
  if (selectedImages.value.length > 1) {
    ElMessage.warning("只能选择一张图片");
    return;
  }
  const indexId = selectedImages.value[0];
  const item = imageList.value.find((item) => item.id === indexId);
  emit("choose", item);
}

onMounted(() => {
  handleQuery();
  fetchImages();
});
</script>

<style scoped>
.picture-manager-container {
  display: flex;
  height: calc(100vh - 100px);
  background-color: #f5f7fa;
  border-radius: 4px;
  overflow: hidden;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.category-sidebar {
  width: 280px;
  background-color: #fff;
  border-right: 1px solid #e6e6e6;
  display: flex;
  flex-direction: column;
}

.category-header {
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #e6e6e6;
}

.category-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.custom-tree-node {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  padding-right: 8px;
}

.node-actions {
  opacity: 0;
  transition: opacity 0.2s;
}

.custom-tree-node:hover .node-actions {
  opacity: 1;
}

.picture-content {
  display: flex;
  flex-direction: column;
  padding: 16px;
  overflow: hidden;
}

.hidden-upload {
  display: inline-block;
}

.operation-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.search-box {
  width: 300px;
}

.picture-display {
  flex: 1;
  overflow: hidden;
}

.image-container {
  padding: 8px;
}

.grid-view {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 12px;
  width: 100%;
}

.list-view {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.list-view .image-item {
  display: flex;
  align-items: center;
  padding: 8px;
  border-radius: 4px;
}

.list-view .image-wrapper {
  width: 100px;
  height: 100px;
  margin-right: 16px;
}

.list-view .image-item {
  background-color: #fff;
  border-radius: 4px;
  overflow: hidden;
  transition: all 0.3s;
  cursor: pointer;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.image-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.image-item.selected {
  border: 2px solid var(--el-color-primary);
}

.list-view .image-wrapper {
  position: relative;
  overflow: hidden;
}

.image-wrapper img {
  transition: transform 0.3s;
}

.image-item:hover .image-wrapper img {
  transform: scale(1.05);
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 8px;
  opacity: 0;
  transition: opacity 0.3s;
}

.image-item:hover .image-overlay {
  opacity: 1;
}

.image-actions {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.image-info {
  padding: 12px;
}

.image-name {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.image-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #909399;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
}

.loading-container {
  padding: 20px;
}

/* 上传组件样式 */
.upload-demo {
  width: 100%;
}

.el-upload__tip {
  line-height: 1.2;
  margin-top: 8px;
  color: #909399;
}

.image-error {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  background-color: #f5f7fa;
  color: #909399;
  font-size: 24px;
}
</style>
