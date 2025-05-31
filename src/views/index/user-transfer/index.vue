<template>
  <div class="app-container">
    <div class="search-bar">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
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
      <el-table
        ref="dataTableRef"
        v-loading="loading"
        :data="pageData"
        highlight-current-row
        border
        @selection-change="handleSelectionChange"
      >
        <el-table-column key="id" label="id" prop="id" align="center" />
        <el-table-column key="username" label="用户名" prop="username" align="center" />
        <el-table-column key="gameName" label="游戏名" prop="gameName" align="center" />
        <el-table-column
          key="bet_amount"
          label="投注金额"
          prop="betAmount"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="winAmount"
          label="盈利金额"
          prop="winAmount"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="netAmount"
          label="盈利差值"
          prop="netAmount"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="currency"
          label="币种"
          prop="currency"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="transactionid"
          label="唯一订单号"
          prop="transactionid"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="parentTransactionid"
          label="母订单号"
          prop="parentTransactionid"
          min-width="150"
          align="center"
        />
        <el-table-column label="订单是否已经结束" width="150" align="center">
          <template #default="scope">
            <DictLabel v-model="scope.row.isEndRound" code="game_is_rote" />
          </template>
        </el-table-column>
        <el-table-column
          key="timestamp"
          label="当前订单10位时间戳"
          prop="timestamp"
          min-width="150"
          align="center"
        />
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
      </el-table>

      <pagination
        v-if="total > 0"
        v-model:total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="handleQuery()"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: "UserTransfer",
  inheritAttrs: false,
});

import UserTransferAPI, {
  UserTransferPageVO,
  UserTransferPageQuery,
} from "@/api/index/user-transfer";

const queryFormRef = ref();

const loading = ref(false);
const removeIds = ref<number[]>([]);
const total = ref(0);

const queryParams = reactive<UserTransferPageQuery>({
  pageNum: 1,
  pageSize: 10,
});

// 玩家投注表表格数据
const pageData = ref<UserTransferPageVO[]>([]);

/** 查询玩家投注表 */
function handleQuery() {
  loading.value = true;
  UserTransferAPI.getPage(queryParams)
    .then((data) => {
      pageData.value = data.list;
      total.value = data.total;
    })
    .finally(() => {
      loading.value = false;
    });
}

/** 重置玩家投注表查询 */
function handleResetQuery() {
  queryFormRef.value!.resetFields();
  queryParams.pageNum = 1;
  handleQuery();
}

/** 行复选框选中记录选中ID集合 */
function handleSelectionChange(selection: any) {
  removeIds.value = selection.map((item: any) => item.id);
}

onMounted(() => {
  handleQuery();
});
</script>
