<template>
  <div class="app-container">
    <div class="search-bar">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-form-item label="充值分类id" prop="pid">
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
        <el-form-item label="充值方式名称" prop="name">
          <el-input
            v-model="queryParams.name"
            placeholder="充值方式名称"
            clearable
            @keyup.enter="handleQuery()"
          />
        </el-form-item>
        <el-form-item label="是否推荐" prop="isHot">
          <dict v-model="queryParams.isHot" code="sysConfigDict" :style="{ width: '200px' }" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <dict v-model="queryParams.status" code="sysConfigDict" :style="{ width: '200px' }" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">
            <template #icon><Search /></template>
            搜索
          </el-button>
          <el-button @click="handleResetQuery">
            <template #icon><Refresh /></template>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-card shadow="never">
      <div class="mb-10px">
        <el-button
          v-hasPerm="['recharge:recharge-config:add']"
          type="success"
          @click="handleOpenDialog()"
        >
          <template #icon><Plus /></template>
          新增
        </el-button>
        <el-button
          v-hasPerm="['recharge:recharge-config:delete']"
          type="danger"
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
        <el-table-column key="id" label="id" prop="id" min-width="80" align="center" />
        <el-table-column key="pid" label="分类id" prop="pid" min-width="150" align="center" />
        <el-table-column key="name" label="名称" prop="name" min-width="150" align="center" />
        <el-table-column key="icon" label="图标" prop="icon" min-width="150" align="center">
          <template #default="scope">
            <el-image
              style="width: 50px; height: 50px"
              :src="indexData.imagePrefix + scope.row.icon"
              fit="contain"
              :preview-src-list="[indexData.imagePrefix + scope.row.icon]"
            />
          </template>
        </el-table-column>
        <el-table-column key="tag" label="充值送(%)" prop="tag" min-width="150" align="center" />
        <el-table-column label="是否推荐" width="150" align="center">
          <template #default="scope">
            <DictLabel v-model="scope.row.isHot" code="sysConfigDict" />
          </template>
        </el-table-column>
        <el-table-column label="状态" width="150" align="center">
          <template #default="scope">
            <DictLabel v-model="scope.row.status" code="sysConfigDict" />
          </template>
        </el-table-column>
        <el-table-column key="sort" label="排序" prop="sort" min-width="150" align="center" />
        <el-table-column key="common" label="备注" align="center" width="240">
          <template #default="scope">
            <el-tooltip
              v-if="scope.row.common"
              :content="scope.row.common"
              placement="top"
              effect="dark"
            >
              <el-tag
                style="
                  max-width: 200px;
                  overflow: hidden;
                  text-overflow: ellipsis;
                  white-space: nowrap;
                  display: flex;
                  align-items: center;
                  vertical-align: middle;
                "
              >
                {{ scope.row.common }}
              </el-tag>
            </el-tooltip>
          </template>
        </el-table-column>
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
              v-hasPerm="['recharge:recharge-config:edit']"
              type="primary"
              size="small"
              link
              @click="handleOpenDialog(scope.row.id)"
            >
              <template #icon><Edit /></template>
              编辑
            </el-button>
            <el-button
              v-hasPerm="['recharge:recharge-config:delete']"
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

    <!-- 充值分类子配置表单弹窗 -->
    <el-dialog
      v-model="dialog.visible"
      :title="dialog.title"
      width="70vw"
      @close="handleCloseDialog"
    >
      <el-form ref="dataFormRef" :model="formData" :rules="rules" label-width="100px">
        <el-form-item label="父id" prop="pid">
          <el-select v-model="formData.pid" placeholder="请选择父id" clearable style="width: 200px">
            <el-option
              v-for="item in options"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="名称" prop="name">
          <el-input v-model="formData.name" placeholder="充值方式名称" />
        </el-form-item>

        <el-form-item label="图标" prop="icon">
          <ElButton type="primary" @click="handleChooseIcon">选择充值方式图标</ElButton>
          <el-image
            v-if="formData.icon"
            style="width: 100px; height: 100px"
            :src="indexData.imagePrefix + formData.icon"
            fit="contain"
          />
        </el-form-item>

        <el-form-item label="充值送(%)" prop="tag">
          <el-input-number v-model="formData.tag" placeholder="充值送多少，单位%" />
        </el-form-item>

        <el-form-item label="是否推荐" prop="isHot">
          <dict v-model="formData.isHot" code="sysConfigDict" />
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
  name: "RechargeConfig",
  inheritAttrs: false,
});
import PictureCom from "@/views/maintain/picture/index.vue";
import { getIndexData } from "@/utils/auth";
const indexData = getIndexData();

import RechargeConfigAPI, {
  RechargeConfigPageVO,
  RechargeConfigForm,
  RechargeConfigPageQuery,
} from "@/api/recharge/recharge-config";
import RechargeCategoryAPI from "@/api/recharge/recharge-category";

const isShowPicture = ref(false);
const queryFormRef = ref();
const dataFormRef = ref();

const loading = ref(false);
const removeIds = ref<number[]>([]);
const total = ref(0);

const queryParams = reactive<RechargeConfigPageQuery>({
  pageNum: 1,
  pageSize: 10,
});

// 充值分类子配置表格数据
const pageData = ref<RechargeConfigPageVO[]>([]);

// 弹窗
const dialog = reactive({
  title: "",
  visible: false,
});

const options = ref<OptionType[]>([]);

// 充值分类子配置表单数据
const formData = reactive<RechargeConfigForm>({});

// 充值分类子配置表单校验规则
const rules = reactive({
  isHot: [{ required: true, message: "请选择是否推荐", trigger: "blur" }],
  status: [{ required: true, message: "请选择状态", trigger: "blur" }],
  pid: [{ required: true, message: "请选择父id", trigger: "blur" }],
});

async function getOptions() {
  options.value = await RechargeCategoryAPI.getOptions();
}

/** 查询充值分类子配置 */
function handleQuery() {
  loading.value = true;
  RechargeConfigAPI.getPage(queryParams)
    .then((data) => {
      pageData.value = data.list;
      total.value = data.total;
    })
    .finally(() => {
      loading.value = false;
    });
}

/** 重置充值分类子配置查询 */
function handleResetQuery() {
  queryFormRef.value!.resetFields();
  queryParams.pageNum = 1;
  handleQuery();
}

/** 行复选框选中记录选中ID集合 */
function handleSelectionChange(selection: any) {
  removeIds.value = selection.map((item: any) => item.id);
}

/** 打开充值分类子配置弹窗 */
function handleOpenDialog(id?: number) {
  dialog.visible = true;
  if (id) {
    dialog.title = "修改充值分类子配置";
    RechargeConfigAPI.getFormData(id).then((data) => {
      Object.assign(formData, data);
    });
  } else {
    dialog.title = "新增充值分类子配置";
  }
}

/** 提交充值分类子配置表单 */
function handleSubmit() {
  dataFormRef.value.validate((valid: any) => {
    if (valid) {
      loading.value = true;
      const id = formData.id;
      if (id) {
        RechargeConfigAPI.update(id, formData)
          .then(() => {
            ElMessage.success("修改成功");
            handleCloseDialog();
            handleResetQuery();
          })
          .finally(() => (loading.value = false));
      } else {
        RechargeConfigAPI.add(formData)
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

/** 关闭充值分类子配置弹窗 */
function handleCloseDialog() {
  dialog.visible = false;
  dataFormRef.value.resetFields();
  dataFormRef.value.clearValidate();
  formData.id = undefined;
}

/** 删除充值分类子配置 */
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
      RechargeConfigAPI.deleteByIds(ids)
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
  formData.icon = data.sattDir;
  isShowPicture.value = false;
}

onMounted(() => {
  handleQuery();
  getOptions();
});
</script>
