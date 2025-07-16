<template>
  <div class="app-container">
    <div class="search-bar">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-form-item label="分类id" prop="pid">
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
        <el-form-item label="名称" prop="name">
          <el-input
            v-model="queryParams.name"
            placeholder="名称"
            clearable
            @keyup.enter="handleQuery()"
          />
        </el-form-item>
        <el-form-item label="币种" prop="currency">
          <dict v-model="queryParams.currency" code="currency" />
        </el-form-item>
        <el-form-item label="是否推荐" prop="isHot">
          <dict v-model="queryParams.isHot" code="sysConfigDict" />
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
          v-hasPerm="['recharge:recharge-second:add']"
          type="success"
          @click="handleOpenDialog()"
        >
          <template #icon><Plus /></template>
          新增
        </el-button>
        <el-button
          v-hasPerm="['recharge:recharge-second:delete']"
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
        <el-table-column key="id" label="id" prop="id" min-width="150" align="center" />
        <el-table-column key="pid" label="分类id" prop="pid" min-width="150" align="center" />
        <el-table-column key="name" label="名称" prop="name" min-width="150" align="center" />
        <el-table-column key="amountList" label="金额列表" align="center" min-width="200">
          <template #default="scope">
            <el-tag v-for="item in scope.row.amountList.split(',')" :key="item">{{ item }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column key="icon" label="图标" prop="icon" min-width="150" align="center">
          <template #default="scope">
            <el-image
              v-if="scope.row.icon"
              style="width: 50px; height: 50px"
              :src="indexData.imagePrefix + scope.row.icon"
              fit="contain"
            />
          </template>
        </el-table-column>
        <el-table-column key="tag" label="充值送(%)" prop="tag" min-width="150" align="center" />
        <el-table-column label="自定义充值" width="150" align="center">
          <template #default="scope">
            <DictLabel v-model="scope.row.isOnlySetting" code="sysConfigDict" />
          </template>
        </el-table-column>
        <el-table-column label="币种" width="150" align="center">
          <template #default="scope">
            <DictLabel v-model="scope.row.currency" code="currency" />
          </template>
        </el-table-column>
        <el-table-column key="rate" label="币种汇率" prop="rate" min-width="150" align="center" />
        <el-table-column
          key="minPrice"
          label="最小充值"
          prop="minPrice"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="maxPrice"
          label="最大充值"
          prop="maxPrice"
          min-width="150"
          align="center"
        />
        <el-table-column label="是否推荐" width="150" align="center">
          <template #default="scope">
            <DictLabel v-model="scope.row.isHot" code="sysConfigDict" />
          </template>
        </el-table-column>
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
              v-hasPerm="['recharge:recharge-second:edit']"
              type="primary"
              size="small"
              link
              @click="handleOpenDialog(scope.row.id)"
            >
              <template #icon><Edit /></template>
              编辑
            </el-button>
            <el-button
              v-hasPerm="['recharge:recharge-second:delete']"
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
      width="90vw"
      draggable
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
          <el-input v-model="formData.name" placeholder="名称" />
        </el-form-item>

        <el-form-item label="金额列表" prop="amountList">
          <el-input v-model="formData.amountList" placeholder="金额列表" />
        </el-form-item>

        <el-form-item label="图标" prop="icon">
          <ElButton type="primary" @click="handleChooseIcon">icon</ElButton>
          <el-image
            v-if="formData.icon"
            style="width: 100px; height: 100px"
            :src="indexData.imagePrefix + formData.icon"
            fit="contain"
          />
        </el-form-item>

        <el-form-item label="充值送(%)" prop="tag">
          <el-input v-model="formData.tag" placeholder="充值送(%)" />
        </el-form-item>

        <el-form-item label="自定义充值" prop="isOnlySetting">
          <dict v-model="formData.isOnlySetting" code="sysConfigDict" />
        </el-form-item>

        <el-form-item label="币种" prop="currency">
          <dict v-model="formData.currency" code="currency" />
        </el-form-item>

        <el-form-item label="币种汇率" prop="rate">
          <el-input-number v-model="formData.rate" placeholder="币种汇率" />
        </el-form-item>

        <el-form-item label="最小充值" prop="minPrice">
          <el-input v-model="formData.minPrice" placeholder="最小充值" />
        </el-form-item>

        <el-form-item label="最大充值" prop="maxPrice">
          <el-input v-model="formData.maxPrice" placeholder="最大充值" />
        </el-form-item>

        <el-form-item label="是否推荐" prop="isHot">
          <dict v-model="formData.isHot" code="sysConfigDict" />
        </el-form-item>

        <el-form-item label="备注" prop="common">
          <el-input v-model="formData.common" type="textarea" placeholder="备注" />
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
    <ElDialog
      v-model="isShowPicture"
      width="90vw"
      title="选择图标"
      align-center
      destroy-on-close
      draggable
    >
      <PictureCom :choose-btn="true" @choose="handleChoose" />
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: "RechargeSecond",
  inheritAttrs: false,
});
import { getIndexData } from "@/utils/auth";
const indexData = getIndexData();
import PictureCom from "@/views/maintain/picture/index.vue";
const isShowPicture = ref(false);

import RechargeConfigAPI from "@/api/recharge/recharge-config";

import RechargeSecondAPI, {
  RechargeSecondPageVO,
  RechargeSecondForm,
  RechargeSecondPageQuery,
} from "@/api/recharge/recharge-second";

const options = ref<OptionType[]>([]);

const queryFormRef = ref();
const dataFormRef = ref();

const loading = ref(false);
const removeIds = ref<number[]>([]);
const total = ref(0);

const queryParams = reactive<RechargeSecondPageQuery>({
  pageNum: 1,
  pageSize: 10,
});

// 充值分类子配置表格数据
const pageData = ref<RechargeSecondPageVO[]>([]);

// 弹窗
const dialog = reactive({
  title: "",
  visible: false,
});

// 充值分类子配置表单数据
const formData = reactive<RechargeSecondForm>({});

// 充值分类子配置表单校验规则
const rules = reactive({
  pid: [{ required: true, message: "请输入分类id", trigger: "blur" }],
  name: [{ required: true, message: "请输入名称", trigger: "blur" }],
  currency: [{ required: true, message: "请输入币种", trigger: "blur" }],
  rate: [{ required: true, message: "请输入币种汇率", trigger: "blur" }],
  minPrice: [{ required: true, message: "请输入最小充值", trigger: "blur" }],
  maxPrice: [{ required: true, message: "请输入最大充值", trigger: "blur" }],
  status: [{ required: true, message: "请输入状态", trigger: "blur" }],
  sort: [{ required: true, message: "请输入排序", trigger: "blur" }],
});

async function getOptions() {
  options.value = await RechargeConfigAPI.getOptions();
}

/** 查询充值分类子配置 */
function handleQuery() {
  loading.value = true;
  RechargeSecondAPI.getPage(queryParams)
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
    RechargeSecondAPI.getFormData(id).then((data) => {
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
        RechargeSecondAPI.update(id, formData)
          .then(() => {
            ElMessage.success("修改成功");
            handleCloseDialog();
            handleResetQuery();
          })
          .finally(() => (loading.value = false));
      } else {
        RechargeSecondAPI.add(formData)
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
      RechargeSecondAPI.deleteByIds(ids)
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
