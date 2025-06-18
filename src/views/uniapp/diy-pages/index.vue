<template>
  <div class="diy-pages-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-right">
        <el-button type="primary" @click="handleCreate">
          <el-icon><Plus /></el-icon>
          新建页面
        </el-button>
      </div>
    </div>

    <!-- 页面列表 -->
    <div class="page-content">
      <el-table v-loading="loading" :data="pageList" style="width: 100%" row-key="id">
        <el-table-column prop="title" label="页面标题" min-width="150" />
        <el-table-column prop="path" label="页面路径" min-width="200" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'published' ? 'success' : 'warning'">
              {{ row.status === "published" ? "已发布" : "草稿" }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column prop="updateTime" label="更新时间" width="180" />
        <el-table-column label="操作" width="300" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button size="small" type="info" @click="handlePreview(row)">预览</el-button>
            <el-button
              size="small"
              type="success"
              :disabled="row.status === 'published'"
              @click="handlePublish(row)"
            >
              发布
            </el-button>
            <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="queryParams.pageNum"
          v-model:page-size="queryParams.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="getPageList"
          @current-change="getPageList"
        />
      </div>
    </div>

    <!-- 新建/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑页面' : '新建页面'"
      fullscreen
      :close-on-click-modal="false"
      class="page-dialog"
    >
      <div class="dialog-content">
        <!-- 左侧表单 -->
        <div class="form-section">
          <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
            <el-form-item label="页面标题" prop="title">
              <el-input v-model="form.title" placeholder="请输入页面标题" />
            </el-form-item>
            <el-form-item label="页面路径" prop="path">
              <el-input v-model="form.path" placeholder="请输入页面路径，如：/custom/page1" />
            </el-form-item>
            <el-form-item label="页面描述" prop="description">
              <el-input
                v-model="form.description"
                type="textarea"
                :rows="3"
                placeholder="请输入页面描述"
              />
            </el-form-item>
          </el-form>

          <!-- HTML文件导入 -->
          <div class="file-import-section">
            <div class="import-header">
              <span class="import-title">HTML文件导入</span>
              <div class="import-actions">
                <el-button size="small" type="primary" @click="updatePreview">更新预览</el-button>
              </div>
            </div>
            <el-upload
              ref="uploadRef"
              class="upload-demo"
              drag
              :auto-upload="false"
              :show-file-list="true"
              :limit="1"
              accept=".html,.htm"
              @change="handleFileChange"
              @remove="handleFileRemove"
            >
              <el-icon class="el-icon--upload"><upload-filled /></el-icon>
              <div class="el-upload__text">
                将HTML文件拖拽到此处，或
                <em>点击上传</em>
              </div>
              <template #tip>
                <div class="el-upload__tip">只能上传HTML文件，且不超过2MB</div>
              </template>
            </el-upload>

            <!-- 文件内容预览 -->
            <div v-if="form.content" class="file-content-preview">
              <div class="preview-header">
                <span>文件内容预览</span>
                <el-button size="small" @click="clearContent">清空内容</el-button>
              </div>
              <el-input
                v-model="form.content"
                type="textarea"
                :rows="10"
                readonly
                class="content-textarea"
              />
            </div>
          </div>
        </div>

        <!-- 右侧预览 -->
        <div class="preview-section">
          <div class="preview-header">
            <span class="preview-title">手机预览</span>
            <div class="preview-actions">
              <el-button size="small" @click="refreshPreview">
                <el-icon><Refresh /></el-icon>
                刷新
              </el-button>
            </div>
          </div>
          <div class="phone-preview">
            <div class="phone-frame">
              <div class="phone-screen">
                <iframe
                  ref="previewIframe"
                  :srcdoc="previewHtml"
                  frameborder="0"
                  class="preview-iframe"
                ></iframe>
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="saving" @click="handleSave">保存</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 预览对话框 -->
    <el-dialog v-model="previewDialogVisible" title="页面预览" width="80%" class="preview-dialog">
      <div class="full-preview">
        <iframe :srcdoc="fullPreviewHtml" frameborder="0" class="full-preview-iframe"></iframe>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus, Refresh, UploadFilled } from "@element-plus/icons-vue";
import type { UploadFile } from "element-plus";
import {
  getDiyPageList,
  getDiyPageDetail,
  createDiyPage,
  updateDiyPage,
  deleteDiyPage,
  publishDiyPage,
  type DiyPageVO,
  type DiyPageQuery,
  type DiyPageForm,
} from "@/api/uniapp/diy-pages.api";
defineOptions({
  name: "DiyPages",
  inheritAttrs: false,
});
// 响应式数据
const loading = ref(false);
const saving = ref(false);
const dialogVisible = ref(false);
const previewDialogVisible = ref(false);
const isEdit = ref(false);
const pageList = ref<DiyPageVO[]>([]);
const total = ref(0);

// 查询参数
const queryParams = reactive<DiyPageQuery>({
  pageNum: 1,
  pageSize: 10,
  name: "",
  status: undefined,
});

// 表单数据
const form = reactive<DiyPageForm>({
  id: undefined,
  name: "",
  path: "",
  title: "",
  description: "",
  content: "",
});

// 表单验证规则
const rules = {
  title: [{ required: true, message: "请输入页面标题", trigger: "blur" }],
  path: [{ required: true, message: "请输入页面路径", trigger: "blur" }],
  content: [{ required: true, message: "请输入页面内容", trigger: "blur" }],
};

// 引用
const formRef = ref();
const uploadRef = ref();
const previewIframe = ref();

// 预览HTML
const previewHtml = ref("");
const fullPreviewHtml = ref("");

// 处理文件上传
const handleFileChange = (file: UploadFile) => {
  const uploadFile = file.raw;
  if (!uploadFile) return;

  // 检查文件大小（2MB限制）
  if (uploadFile.size > 2 * 1024 * 1024) {
    ElMessage.error("文件大小不能超过2MB");
    uploadRef.value?.clearFiles();
    return;
  }

  // 检查文件类型
  if (
    !uploadFile.type.includes("text/html") &&
    !uploadFile.name.endsWith(".html") &&
    !uploadFile.name.endsWith(".htm")
  ) {
    ElMessage.error("只能上传HTML文件");
    uploadRef.value?.clearFiles();
    return;
  }

  // 读取文件内容
  const reader = new FileReader();
  reader.onload = (e) => {
    const content = e.target?.result as string;
    form.content = content;
    ElMessage.success("HTML文件导入成功");
    updatePreview();
  };
  reader.onerror = () => {
    ElMessage.error("文件读取失败");
  };
  reader.readAsText(uploadFile);
};

// 移除文件
const handleFileRemove = () => {
  form.content = "";
  previewHtml.value = "";
  ElMessage.info("文件已移除");
};

// 清空内容
const clearContent = () => {
  form.content = "";
  previewHtml.value = "";
  uploadRef.value?.clearFiles();
  ElMessage.info("内容已清空");
};

// 更新预览
const updatePreview = () => {
  const content = form.content || "";
  previewHtml.value = generatePreviewHTML(content);
};

// 生成预览HTML
const generatePreviewHTML = (content: string) => {
  return content;
};

// 刷新预览
const refreshPreview = () => {
  updatePreview();
  ElMessage.success("预览已刷新");
};

// 获取页面列表
const getPageList = async () => {
  try {
    loading.value = true;
    const { data } = await getDiyPageList(queryParams);
    pageList.value = data.list;
    total.value = data.total;
  } catch (error) {
    console.error("获取页面列表失败:", error);
    ElMessage.error("获取页面列表失败");
  } finally {
    loading.value = false;
  }
};

// 新建页面
const handleCreate = () => {
  resetForm();
  isEdit.value = false;
  dialogVisible.value = true;
  nextTick(() => {
    updatePreview();
  });
};

// 编辑页面
const handleEdit = async (row: DiyPageVO) => {
  try {
    const { data } = await getDiyPageDetail(row.id!);
    Object.assign(form, data);
    isEdit.value = true;
    dialogVisible.value = true;
    nextTick(() => {
      updatePreview();
    });
  } catch (error) {
    console.error("获取页面详情失败:", error);
    ElMessage.error("获取页面详情失败");
  }
};

// 预览页面
const handlePreview = (row: DiyPageVO) => {
  fullPreviewHtml.value = row.content || "";
  previewDialogVisible.value = true;
};

// 发布页面
const handlePublish = async (row: DiyPageVO) => {
  try {
    await ElMessageBox.confirm("确认发布此页面吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    });

    await publishDiyPage(row.id!);
    ElMessage.success("页面发布成功");
    getPageList();
  } catch (error) {
    if (error !== "cancel") {
      console.error("发布页面失败:", error);
      ElMessage.error("发布页面失败");
    }
  }
};

// 删除页面
const handleDelete = async (row: DiyPageVO) => {
  try {
    await ElMessageBox.confirm("确认删除此页面吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    });

    await deleteDiyPage(row.id!);
    ElMessage.success("页面删除成功");
    getPageList();
  } catch (error) {
    if (error !== "cancel") {
      console.error("删除页面失败:", error);
      ElMessage.error("删除页面失败");
    }
  }
};

// 保存页面
const handleSave = async () => {
  try {
    await formRef.value?.validate();

    saving.value = true;

    if (isEdit.value) {
      await updateDiyPage(form);
      ElMessage.success("页面更新成功");
    } else {
      await createDiyPage(form);
      ElMessage.success("页面创建成功");
    }

    dialogVisible.value = false;
    getPageList();
  } catch (error) {
    console.error("保存页面失败:", error);
    ElMessage.error("保存页面失败");
  } finally {
    saving.value = false;
  }
};

// 重置表单
const resetForm = () => {
  Object.assign(form, {
    id: undefined,
    name: "",
    title: "",
    path: "",
    description: "",
    content: "",
  });
  formRef.value?.clearValidate();

  // 清空上传组件
  nextTick(() => {
    uploadRef.value?.clearFiles();
  });

  // 清空预览
  previewHtml.value = "";
};

// 组件挂载
onMounted(() => {
  getPageList();
});
</script>

<style scoped>
.diy-pages-container {
  padding: 20px;
  background: #f5f5f5;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header-left h2 {
  margin: 0 0 5px 0;
  color: #333;
}

.header-left p {
  margin: 0;
  color: #666;
  font-size: 14px;
}

.page-content {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.page-dialog .dialog-content {
  display: flex;
  gap: 20px;
  height: 70vh;
}

.page-dialog .form-section {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.page-dialog .file-import-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-top: 20px;
}

.page-dialog .import-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  padding: 10px;
  background: #f5f5f5;
  border-radius: 4px;
}

.page-dialog .import-title {
  font-weight: bold;
  color: #333;
}

.page-dialog .import-actions {
  display: flex;
  gap: 10px;
}

.page-dialog .upload-demo {
  margin-bottom: 20px;
}

.page-dialog .file-content-preview {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.page-dialog .file-content-preview .preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  padding: 8px 12px;
  background: #f0f9ff;
  border: 1px solid #e0f2fe;
  border-radius: 4px;
  font-size: 14px;
  color: #0369a1;
}

.page-dialog .content-textarea {
  flex: 1;
}

.page-dialog .content-textarea :deep(.el-textarea__inner) {
  font-family: "Courier New", monospace;
  font-size: 12px;
  line-height: 1.4;
}

.page-dialog .preview-section {
  flex: 0 0 400px;
  display: flex;
  flex-direction: column;
}

.page-dialog .preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  padding: 10px;
  background: #f5f5f5;
  border-radius: 4px;
}

.page-dialog .preview-title {
  font-weight: bold;
  color: #333;
}

.page-dialog .phone-preview {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

.page-dialog .phone-frame {
  width: 300px;
  height: 600px;
  background: #333;
  border-radius: 25px;
  padding: 20px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
}

.page-dialog .phone-screen {
  width: 100%;
  height: 100%;
  background: white;
  border-radius: 15px;
  overflow: hidden;
}

.page-dialog .preview-iframe {
  width: 100%;
  height: 100%;
  border: none;
}

.preview-dialog .full-preview {
  height: 70vh;
}

.preview-dialog .full-preview-iframe {
  width: 100%;
  height: 100%;
  border: none;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
