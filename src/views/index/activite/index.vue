<template>
  <div class="app-container">
    <div class="search-bar">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-form-item label="活动类型" prop="pid">
          <el-select
            v-model="queryParams.pid"
            placeholder="请选择父id"
            clearable
            style="width: 200px"
          >
            <el-option
              v-for="item in options"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="标题" prop="title">
          <el-input
            v-model="queryParams.title"
            placeholder="标题"
            clearable
            @keyup.enter="handleQuery()"
          />
        </el-form-item>
        <el-form-item label="是否可以申请" prop="canApply">
          <dict v-model="queryParams.canApply" code="sysConfigDict" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <dict v-model="queryParams.status" code="sysConfigDict" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="small" @click="handleQuery">
            <template #icon><Search /></template>
            搜索
          </el-button>
          <el-button size="small" @click="handleResetQuery">
            <template #icon><Refresh /></template>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-card shadow="never">
      <div class="mb-10px">
        <el-button
          v-hasPerm="['index:activite:add']"
          size="small"
          type="success"
          @click="handleOpenDialog()"
        >
          <template #icon><Plus /></template>
          新增
        </el-button>
        <el-button
          v-hasPerm="['index:activite:delete']"
          type="danger"
          size="small"
          :disabled="removeIds.length === 0"
          @click="handleDelete()"
        >
          <template #icon><Delete /></template>
          删除
        </el-button>
      </div>

      <el-table
        ref="dataTableRef"
        v-loading="loading"
        :data="pageData"
        highlight-current-row
        border
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column key="id" label="id" prop="id" min-width="150" align="center" />
        <el-table-column key="title" label="标题" prop="title" min-width="150" align="center" />
        <el-table-column key="image" label="活动图片" prop="image" min-width="150" align="center">
          <template #default="scope">
            <el-image
              style="width: 50px; height: 50px"
              :src="indexData.imagePrefix + scope.row.image"
              fit="contain"
            />
          </template>
        </el-table-column>
        <el-table-column label="是否可以申请" width="150" align="center">
          <template #default="scope">
            <DictLabel v-model="scope.row.canApply" code="sysConfigDict" />
          </template>
        </el-table-column>
        <el-table-column label="状态" width="150" align="center">
          <template #default="scope">
            <DictLabel v-model="scope.row.status" code="sysConfigDict" />
          </template>
        </el-table-column>
        <el-table-column key="sort" label="排序" prop="sort" min-width="150" align="center" />
        <el-table-column
          key="createTime"
          label="创建时间"
          prop="createTime"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="updateTime"
          label="更新时间"
          prop="updateTime"
          min-width="150"
          align="center"
        />
        <el-table-column fixed="right" label="操作" width="220">
          <template #default="scope">
            <el-button
              v-hasPerm="['index:activite:edit']"
              type="primary"
              size="small"
              link
              @click="handleOpenDialog(scope.row.id)"
            >
              <template #icon><Edit /></template>
              编辑
            </el-button>
            <el-button
              v-hasPerm="['index:activite:delete']"
              type="danger"
              size="small"
              link
              @click="handleDelete(scope.row.id)"
            >
              <template #icon><Delete /></template>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-if="total > 0"
        v-model:total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="handleQuery()"
      />
    </el-card>

    <!-- 活动表表单弹窗 -->
    <el-dialog
      v-model="dialog.visible"
      :title="dialog.title"
      fullscreen
      destroy-on-close
      center
      @close="handleCloseDialog"
    >
      <el-form ref="dataFormRef" :model="formData" :rules="rules" label-width="100px">
        <el-form-item label="活动类型" prop="pid">
          <el-select
            v-model="formData.pid"
            placeholder="请选择活动类型"
            clearable
            style="width: 200px"
          >
            <el-option
              v-for="item in options"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="标题" prop="title">
          <el-input v-model="formData.title" placeholder="标题" />
        </el-form-item>

        <el-form-item label="活动图片" prop="image">
          <ElButton type="primary" @click="handleChooseIcon">image</ElButton>
          <el-image
            v-if="formData.image"
            style="width: 100px; height: 100px"
            :src="indexData.imagePrefix + formData.image"
            fit="contain"
          />
        </el-form-item>

        <el-form-item label="是否可以申请" prop="canApply">
          <dict v-model="formData.canApply" code="sysConfigDict" />
        </el-form-item>
        <el-form-item label="内容" prop="content">
          <WangEditor v-model="formData.content" />
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <dict v-model="formData.status" code="sysConfigDict" />
        </el-form-item>

        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="formData.sort" placeholder="排序" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="handleSubmit()">确定</el-button>
          <el-button @click="handleCloseDialog()">取消</el-button>
        </div>
      </template>
    </el-dialog>
    <ElDialog v-model="isShowPicture" width="90vw" title="选择图标" align-center destroy-on-close>
      <PictureCom :choose-btn="true" @choose="handleChoose" />
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: "Activite",
  inheritAttrs: false,
});
import WangEditor from "@/components/WangEditor/index.vue";
import ActivityTypeAPI from "@/api/index/activity-type";
import { getIndexData } from "@/utils/auth";
const indexData = getIndexData();
import PictureCom from "@/views/maintain/picture/index.vue";
const isShowPicture = ref(false);

import ActiviteAPI, { ActivitePageVO, ActiviteForm, ActivitePageQuery } from "@/api/index/activite";

const queryFormRef = ref();
const dataFormRef = ref();

const loading = ref(false);
const removeIds = ref<number[]>([]);
const total = ref(0);

const queryParams = reactive<ActivitePageQuery>({
  pageNum: 1,
  pageSize: 10,
});

// 活动表表格数据
const pageData = ref<ActivitePageVO[]>([]);

// 弹窗
const dialog = reactive({
  title: "",
  visible: false,
});

// 活动表表单数据
const formData = reactive<ActiviteForm>({});

// 活动表表单校验规则
const rules = reactive({
  pid: [{ required: true, message: "请输入活动类型", trigger: "blur" }],
  content: [{ required: true, message: "请输入内容", trigger: "blur" }],
});

const options = ref<OptionType[]>([]);

async function getOptions() {
  options.value = await ActivityTypeAPI.getOptions();
}

/** 查询活动表 */
function handleQuery() {
  loading.value = true;
  ActiviteAPI.getPage(queryParams)
    .then((data) => {
      pageData.value = data.list;
      total.value = data.total;
    })
    .finally(() => {
      loading.value = false;
    });
}

/** 重置活动表查询 */
function handleResetQuery() {
  queryFormRef.value!.resetFields();
  queryParams.pageNum = 1;
  handleQuery();
}

/** 行复选框选中记录选中ID集合 */
function handleSelectionChange(selection: any) {
  removeIds.value = selection.map((item: any) => item.id);
}

/** 打开活动表弹窗 */
function handleOpenDialog(id?: number) {
  dialog.visible = true;
  if (id) {
    dialog.title = "修改活动表";
    ActiviteAPI.getFormData(id).then((data) => {
      Object.assign(formData, data);
    });
  } else {
    dialog.title = "新增活动表";
  }
}

/** 提交活动表表单 */
function handleSubmit() {
  dataFormRef.value.validate((valid: any) => {
    if (valid) {
      loading.value = true;
      const id = formData.id;
      if (id) {
        ActiviteAPI.update(id, formData)
          .then(() => {
            ElMessage.success("修改成功");
            handleCloseDialog();
            handleResetQuery();
          })
          .finally(() => (loading.value = false));
      } else {
        ActiviteAPI.add(formData)
          .then(() => {
            ElMessage.success("新增成功");
            handleCloseDialog();
            handleResetQuery();
          })
          .finally(() => (loading.value = false));
      }
    }
  });
}

/** 关闭活动表弹窗 */
function handleCloseDialog() {
  dialog.visible = false;
  dataFormRef.value.resetFields();
  dataFormRef.value.clearValidate();
  formData.id = undefined;
}

/** 删除活动表 */
function handleDelete(id?: number) {
  const ids = [id || removeIds.value].join(",");
  if (!ids) {
    ElMessage.warning("请勾选删除项");
    return;
  }

  ElMessageBox.confirm("确认删除已选中的数据项?", "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(
    () => {
      loading.value = true;
      ActiviteAPI.deleteByIds(ids)
        .then(() => {
          ElMessage.success("删除成功");
          handleResetQuery();
        })
        .finally(() => (loading.value = false));
    },
    () => {
      ElMessage.info("已取消删除");
    }
  );
}

function handleChooseIcon() {
  isShowPicture.value = true;
}
function handleChoose(data: any) {
  formData.image = data.sattDir;
  isShowPicture.value = false;
}

onMounted(() => {
  handleQuery();
  getOptions();
});
</script>
