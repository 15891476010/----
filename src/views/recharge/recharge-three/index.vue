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
        <el-form-item label="收款人姓名" prop="name">
          <el-input
            v-model="queryParams.name"
            placeholder="收款人姓名"
            clearable
            @keyup.enter="handleQuery()"
          />
        </el-form-item>
        <el-form-item label="U地址或银行卡号" prop="address">
          <el-input
            v-model="queryParams.address"
            placeholder="U地址或银行卡号"
            clearable
            @keyup.enter="handleQuery()"
          />
        </el-form-item>
        <el-form-item label="所属银行" prop="bank">
          <el-input
            v-model="queryParams.bank"
            placeholder="所属银行"
            clearable
            @keyup.enter="handleQuery()"
          />
        </el-form-item>
        <el-form-item label="是否推荐" prop="isHot">
          <dict v-model="queryParams.isHot" code="sysConfigDict" />
        </el-form-item>
        <el-form-item label="币种" prop="currency">
          <dict v-model="queryParams.currency" code="currency" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <dict v-model="queryParams.status" code="sysConfigDict" />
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
          v-hasPerm="['recharge:recharge-three:add']"
          type="success"
          @click="handleOpenDialog()"
        >
          <template #icon><Plus /></template>
          新增
        </el-button>
        <el-button
          v-hasPerm="['recharge:recharge-three:delete']"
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
        <el-table-column key="pid" label="父id" prop="pid" min-width="150" align="center" />
        <el-table-column key="img" label="收款码图片" prop="img" min-width="150" align="center">
          <template #default="scope">
            <el-image
              style="width: 50px; height: 50px"
              :src="indexData.imagePrefix + scope.row.img"
              fit="contain"
            />
          </template>
        </el-table-column>
        <el-table-column
          key="amount"
          label="充值金额"
          prop="amount"
          min-width="150"
          align="center"
        />
        <el-table-column key="name" label="收款人姓名" prop="name" min-width="150" align="center" />
        <el-table-column
          key="address"
          label="U地址或银行卡号"
          prop="address"
          min-width="150"
          align="center"
        />
        <el-table-column key="bank" label="所属银行" prop="bank" min-width="150" align="center" />
        <el-table-column
          key="bankAddress"
          label="银行卡开户地"
          prop="bankAddress"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="target"
          label="跳转地址"
          prop="target"
          min-width="150"
          align="center"
        />
        <el-table-column label="打开方式" width="150" align="center">
          <template #default="scope">
            <DictLabel v-model="scope.row.openType" code="openType" />
          </template>
        </el-table-column>
        <el-table-column label="是否推荐" width="150" align="center">
          <template #default="scope">
            <DictLabel v-model="scope.row.isHot" code="sysConfigDict" />
          </template>
        </el-table-column>
        <el-table-column label="币种" width="150" align="center">
          <template #default="scope">
            <DictLabel v-model="scope.row.currency" code="currency" />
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
              v-hasPerm="['recharge:recharge-three:edit']"
              type="primary"
              size="small"
              link
              @click="handleOpenDialog(scope.row.id)"
            >
              <template #icon><Edit /></template>
              编辑
            </el-button>
            <el-button
              v-hasPerm="['recharge:recharge-three:delete']"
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

    <!-- 充值三级配置表单弹窗 -->
    <el-dialog
      v-model="dialog.visible"
      :title="dialog.title"
      width="90vw"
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

        <el-form-item label="收款码图片" prop="img">
          <ElButton type="primary" @click="handleChooseIcon">img</ElButton>
          <el-image
            v-if="formData.img"
            style="width: 100px; height: 100px"
            :src="indexData.imagePrefix + formData.img"
            fit="contain"
          />
        </el-form-item>

        <el-form-item label="充值金额" prop="amount">
          <el-input-number v-model="formData.amount" placeholder="充值金额" />
        </el-form-item>

        <el-form-item label="收款人姓名" prop="name">
          <el-input v-model="formData.name" placeholder="收款人姓名" />
        </el-form-item>

        <el-form-item label="U地址或银行卡号" prop="address">
          <el-input v-model="formData.address" placeholder="U地址或银行卡号" />
        </el-form-item>

        <el-form-item label="所属银行" prop="bank">
          <el-input v-model="formData.bank" placeholder="所属银行" />
        </el-form-item>

        <el-form-item label="银行卡开户地" prop="bankAddress">
          <el-input v-model="formData.bankAddress" placeholder="银行卡开户地" />
        </el-form-item>

        <el-form-item label="跳转地址" prop="target">
          <el-input v-model="formData.target" placeholder="跳转地址" />
        </el-form-item>

        <el-form-item label="打开方式" prop="openType">
          <dict v-model="formData.openType" code="openType" />
        </el-form-item>

        <el-form-item label="是否推荐" prop="isHot">
          <dict v-model="formData.isHot" code="sysConfigDict" />
        </el-form-item>

        <el-form-item label="币种" prop="currency">
          <dict v-model="formData.currency" code="currency" />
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
  name: "RechargeThree",
  inheritAttrs: false,
});
import RechargeSecondAPI from "@/api/recharge/recharge-second";
import { getIndexData } from "@/utils/auth";
const indexData = getIndexData();
import PictureCom from "@/views/maintain/picture/index.vue";
const isShowPicture = ref(false);

import RechargeThreeAPI, {
  RechargeThreePageVO,
  RechargeThreeForm,
  RechargeThreePageQuery,
} from "@/api/recharge/recharge-three";

const options = ref<OptionType[]>([]);

const queryFormRef = ref();
const dataFormRef = ref();

const loading = ref(false);
const removeIds = ref<number[]>([]);
const total = ref(0);

const queryParams = reactive<RechargeThreePageQuery>({
  pageNum: 1,
  pageSize: 10,
});

// 充值三级配置表格数据
const pageData = ref<RechargeThreePageVO[]>([]);

// 弹窗
const dialog = reactive({
  title: "",
  visible: false,
});

// 充值三级配置表单数据
const formData = reactive<RechargeThreeForm>({});

// 充值三级配置表单校验规则
const rules = reactive({
  pid: [{ required: true, message: "请输入父id", trigger: "blur" }],
  amount: [{ required: true, message: "请输入充值金额", trigger: "blur" }],
  name: [{ required: true, message: "请输入收款人姓名", trigger: "blur" }],
  isHot: [{ required: true, message: "请输入是否推荐", trigger: "blur" }],
  currency: [{ required: true, message: "请输入币种", trigger: "blur" }],
  status: [{ required: true, message: "请输入状态", trigger: "blur" }],
  sort: [{ required: true, message: "请输入排序", trigger: "blur" }],
});

async function getOptions() {
  options.value = await RechargeSecondAPI.getOptions();
}

/** 查询充值三级配置 */
function handleQuery() {
  loading.value = true;
  RechargeThreeAPI.getPage(queryParams)
    .then((data) => {
      pageData.value = data.list;
      total.value = data.total;
    })
    .finally(() => {
      loading.value = false;
    });
}

/** 重置充值三级配置查询 */
function handleResetQuery() {
  queryFormRef.value!.resetFields();
  queryParams.pageNum = 1;
  handleQuery();
}

/** 行复选框选中记录选中ID集合 */
function handleSelectionChange(selection: any) {
  removeIds.value = selection.map((item: any) => item.id);
}

/** 打开充值三级配置弹窗 */
function handleOpenDialog(id?: number) {
  dialog.visible = true;
  if (id) {
    dialog.title = "修改充值三级配置";
    RechargeThreeAPI.getFormData(id).then((data) => {
      Object.assign(formData, data);
    });
  } else {
    dialog.title = "新增充值三级配置";
  }
}

/** 提交充值三级配置表单 */
function handleSubmit() {
  dataFormRef.value.validate((valid: any) => {
    if (valid) {
      loading.value = true;
      const id = formData.id;
      if (id) {
        RechargeThreeAPI.update(id, formData)
          .then(() => {
            ElMessage.success("修改成功");
            handleCloseDialog();
            handleResetQuery();
          })
          .finally(() => (loading.value = false));
      } else {
        RechargeThreeAPI.add(formData)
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

/** 关闭充值三级配置弹窗 */
function handleCloseDialog() {
  dialog.visible = false;
  dataFormRef.value.resetFields();
  dataFormRef.value.clearValidate();
  formData.id = undefined;
}

/** 删除充值三级配置 */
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
      RechargeThreeAPI.deleteByIds(ids)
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
  formData.img = data.sattDir;
  isShowPicture.value = false;
}

onMounted(() => {
  handleQuery();
  getOptions();
});
</script>
