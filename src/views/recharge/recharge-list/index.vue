<template>
  <div class="app-container">
    <div class="search-bar">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-form-item label="订单号" prop="orderNo">
          <el-input
            v-model="queryParams.orderNo"
            placeholder="订单号"
            clearable
            @keyup.enter="handleQuery()"
          />
        </el-form-item>
        <el-form-item label="充值金额" prop="price">
          <el-input-number v-model="queryParams.price" placeholder="充值金额" />
        </el-form-item>
        <el-form-item label="当前充值币种" prop="currency">
          <dict v-model="queryParams.currency" code="currency" />
        </el-form-item>
        <el-form-item label="收款人姓名" prop="name">
          <el-input
            v-model="queryParams.name"
            placeholder="收款人姓名"
            clearable
            @keyup.enter="handleQuery()"
          />
        </el-form-item>
        <el-form-item label="当前充值状态" prop="status">
          <dict v-model="queryParams.status" code="recharge_status_dict" />
        </el-form-item>
        <el-form-item label="创建时间" prop="createTime">
          <el-date-picker
            v-model="queryParams.createTime"
            type="daterange"
            range-separator="~"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-form-item label="更新时间" prop="updateTime">
          <el-date-picker
            v-model="queryParams.updateTime"
            type="daterange"
            range-separator="~"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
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
          v-hasPerm="['recharge:recharge-list:add']"
          type="success"
          @click="handleOpenDialog()"
        >
          <template #icon><Plus /></template>
          新增
        </el-button>
        <el-button
          v-hasPerm="['recharge:recharge-list:delete']"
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
        <el-table-column key="id" label="充值方式id" prop="id" min-width="150" align="center" />
        <el-table-column
          key="userId"
          label="充值用户id"
          prop="userId"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="payerName"
          label="付款人姓名"
          prop="payerName"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="orderNo"
          label="订单号"
          prop="orderNo"
          min-width="150"
          align="center"
        />
        <el-table-column key="img" label="收款码图片" prop="img" min-width="150" align="center">
          <template #default="scope">
            <el-image
              style="width: 50px; height: 50px"
              :src="indexData.imagePrefix + scope.row.img"
              fit="contain"
            />
          </template>
        </el-table-column>
        <el-table-column key="price" label="充值金额" prop="price" min-width="150" align="center" />
        <el-table-column
          key="amount"
          label="实际到账金额"
          prop="amount"
          min-width="150"
          align="center"
        />
        <el-table-column label="当前充值币种" width="150" align="center">
          <template #default="scope">
            <DictLabel v-model="scope.row.currency" code="currency" />
          </template>
        </el-table-column>
        <el-table-column key="name" label="收款人姓名" prop="name" min-width="150" align="center" />
        <el-table-column key="rete" label="单笔汇率" prop="rete" min-width="150" align="center" />
        <el-table-column key="bank" label="所属银行" prop="bank" min-width="150" align="center" />
        <el-table-column
          key="address"
          label="当收款方式为usdt时这里填写usdt地址，当是银行卡时则填写银行卡号"
          prop="address"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="bankAddress"
          label="银行卡开户地"
          prop="bankAddress"
          min-width="150"
          align="center"
        />
        <el-table-column key="common" label="备注" prop="common" min-width="150" align="center" />
        <el-table-column key="sort" label="排序" prop="sort" min-width="150" align="center" />
        <el-table-column label="当前充值状态" width="150" align="center">
          <template #default="scope">
            <DictLabel v-model="scope.row.status" code="recharge_status_dict" />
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
              v-hasPerm="['recharge:recharge-list:edit']"
              type="primary"
              size="small"
              link
              @click="handleOpenDialog(scope.row.id)"
            >
              <template #icon><Edit /></template>
              编辑
            </el-button>
            <el-button
              v-hasPerm="['recharge:recharge-list:delete']"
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

    <!-- 用户充值列表表单弹窗 -->
    <el-dialog
      v-model="dialog.visible"
      :title="dialog.title"
      width="500px"
      @close="handleCloseDialog"
    >
      <el-form ref="dataFormRef" :model="formData" :rules="rules" label-width="100px">
        <el-form-item label="充值用户id" prop="userId">
          <el-input v-model="formData.userId" placeholder="充值用户id" />
        </el-form-item>

        <el-form-item label="订单号" prop="orderNo">
          <el-input v-model="formData.orderNo" placeholder="订单号" />
        </el-form-item>

        <el-form-item label="收款码图片" prop="img">
          <ElButton type="primary" @click="handleChooseimgIcon">img</ElButton>
          <el-image
            v-if="formData.img"
            style="width: 100px; height: 100px"
            :src="indexData.imagePrefix + formData.img"
            fit="contain"
          />
        </el-form-item>

        <el-form-item label="充值金额" prop="price">
          <el-input-number v-model="formData.price" placeholder="充值金额" />
        </el-form-item>

        <el-form-item label="实际到账金额" prop="amount">
          <el-input-number v-model="formData.amount" placeholder="实际到账金额" />
        </el-form-item>

        <el-form-item label="当前充值币种" prop="currency">
          <dict v-model="formData.currency" code="currency" />
        </el-form-item>

        <el-form-item label="收款人姓名" prop="name">
          <el-input v-model="formData.name" placeholder="收款人姓名" />
        </el-form-item>

        <el-form-item label="所属银行" prop="bank">
          <el-input v-model="formData.bank" placeholder="所属银行" />
        </el-form-item>

        <el-form-item
          label="当收款方式为usdt时这里填写usdt地址，当是银行卡时则填写银行卡号"
          prop="address"
        >
          <el-input
            v-model="formData.address"
            placeholder="当收款方式为usdt时这里填写usdt地址，当是银行卡时则填写银行卡号"
          />
        </el-form-item>

        <el-form-item label="银行卡开户地" prop="bankAddress">
          <el-input v-model="formData.bankAddress" placeholder="银行卡开户地" />
        </el-form-item>

        <el-form-item label="备注" prop="common">
          <el-input v-model="formData.common" type="textarea" placeholder="备注" />
        </el-form-item>

        <el-form-item label="排序" prop="sort">
          <el-input v-model="formData.sort" placeholder="排序" />
        </el-form-item>

        <el-form-item label="当前充值状态" prop="status">
          <dict v-model="formData.status" code="recharge_status_dict" />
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
      v-model="isShowimgPicture"
      width="90vw"
      title="选择图标"
      align-center
      destroy-on-close
    >
      <PictureCom :choose-btn="true" @choose="handleChooseimg" />
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: "RechargeList",
  inheritAttrs: false,
});
import { getIndexData } from "@/utils/auth";
import PictureCom from "@/views/maintain/picture/index.vue";
const indexData = getIndexData();
const isShowimgPicture = ref(false);

import RechargeListAPI, {
  RechargeListPageVO,
  RechargeListForm,
  RechargeListPageQuery,
} from "@/api/recharge/recharge-list";

const queryFormRef = ref();
const dataFormRef = ref();

const loading = ref(false);
const removeIds = ref<number[]>([]);
const total = ref(0);

const queryParams = reactive<RechargeListPageQuery>({
  pageNum: 1,
  pageSize: 10,
});

// 用户充值列表表格数据
const pageData = ref<RechargeListPageVO[]>([]);

// 弹窗
const dialog = reactive({
  title: "",
  visible: false,
});

// 用户充值列表表单数据
const formData = reactive<RechargeListForm>({});

// 用户充值列表表单校验规则
const rules = reactive({
  price: [{ required: true, message: "请输入充值金额", trigger: "blur" }],
  address: [
    {
      required: true,
      message: "请输入当收款方式为usdt时这里填写usdt地址，当是银行卡时则填写银行卡号",
      trigger: "blur",
    },
  ],
});

/** 查询用户充值列表 */
function handleQuery() {
  loading.value = true;
  RechargeListAPI.getPage(queryParams)
    .then((data) => {
      pageData.value = data.list;
      total.value = data.total;
    })
    .finally(() => {
      loading.value = false;
    });
}

/** 重置用户充值列表查询 */
function handleResetQuery() {
  queryFormRef.value!.resetFields();
  queryParams.pageNum = 1;
  handleQuery();
}

/** 行复选框选中记录选中ID集合 */
function handleSelectionChange(selection: any) {
  removeIds.value = selection.map((item: any) => item.id);
}

/** 打开用户充值列表弹窗 */
function handleOpenDialog(id?: number) {
  dialog.visible = true;
  if (id) {
    dialog.title = "修改用户充值列表";
    RechargeListAPI.getFormData(id).then((data) => {
      Object.assign(formData, data);
    });
  } else {
    dialog.title = "新增用户充值列表";
  }
}

/** 提交用户充值列表表单 */
function handleSubmit() {
  dataFormRef.value.validate((valid: any) => {
    if (valid) {
      loading.value = true;
      const id = formData.id;
      if (id) {
        RechargeListAPI.update(id, formData)
          .then(() => {
            ElMessage.success("修改成功");
            handleCloseDialog();
            handleResetQuery();
          })
          .finally(() => (loading.value = false));
      } else {
        RechargeListAPI.add(formData)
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

/** 关闭用户充值列表弹窗 */
function handleCloseDialog() {
  dialog.visible = false;
  dataFormRef.value.resetFields();
  dataFormRef.value.clearValidate();
  formData.id = undefined;
}

/** 删除用户充值列表 */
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
      RechargeListAPI.deleteByIds(ids)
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

function handleChooseimgIcon() {
  isShowimgPicture.value = true;
}
function handleChooseimg(data: any) {
  formData.img = data.sattDir;
  isShowimgPicture.value = false;
}

onMounted(() => {
  handleQuery();
});
</script>
