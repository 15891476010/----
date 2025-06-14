import request from "@/utils/request";

const RECHARGELIST_BASE_URL = "/api/v1/recharge-list";

const RechargeListAPI = {
  /** 获取用户充值列表分页数据 */
  getPage(queryParams?: RechargeListPageQuery) {
    return request<any, PageResult<RechargeListPageVO[]>>({
      url: `${RECHARGELIST_BASE_URL}/page`,
      method: "get",
      params: queryParams,
    });
  },
  /**
   * 获取用户充值列表表单数据
   *
   * @param id 用户充值列表ID
   * @returns 用户充值列表表单数据
   */
  getFormData(id: number) {
    return request<any, RechargeListForm>({
      url: `${RECHARGELIST_BASE_URL}/${id}/form`,
      method: "get",
    });
  },

  /**
   *  添加用户充值列表
   *
   *  @param data 用户充值列表表单数据
   */
  add(data: RechargeListForm) {
    return request({
      url: `${RECHARGELIST_BASE_URL}`,
      method: "post",
      data: data,
    });
  },

  /**
   * 更新用户充值列表
   *
   * @param id 用户充值列表ID
   * @param data 用户充值列表表单数据
   */
  update(id: number, data: RechargeListForm) {
    return request({
      url: `${RECHARGELIST_BASE_URL}/${id}`,
      method: "put",
      data: data,
    });
  },

  /**
   * 批量删除用户充值列表，多个以英文逗号(,)分割
   *
   * @param ids 用户充值列表ID字符串，多个以英文逗号(,)分割
   */
  deleteByIds(ids: string) {
    return request({
      url: `${RECHARGELIST_BASE_URL}/${ids}`,
      method: "delete",
    });
  },
};

export default RechargeListAPI;

/** 用户充值列表分页查询参数 */
export interface RechargeListPageQuery extends PageQuery {
  /** 充值金额 */
  price?: number;
  /** 收款人姓名 */
  name?: string;
  /** 当前充值币种 */
  currency?: string;
  /** 当前充值状态 */
  status?: number;
  /** 创建时间 */
  createTime?: [string, string];
  /** 更新时间 */
  updateTime?: [string, string];
}

/** 用户充值列表表单对象 */
export interface RechargeListForm {
  /** 充值用户id */
  userId?: number;
  /** 收款码图片 */
  img?: string;
  /** 充值金额 */
  price?: number;
  /** 收款人姓名 */
  name?: string;
  /** 当收款方式为usdt时这里填写usdt地址，当是银行卡时则填写银行卡号 */
  address?: string;
  /** 所属银行 */
  bank?: string;
  /** 银行卡开户地 */
  bankAddress?: string;
  /** 当前充值币种 */
  currency?: string;
  /** 当前充值状态 */
  status?: number;
}

/** 用户充值列表分页对象 */
export interface RechargeListPageVO {
  /** 充值方式id */
  id?: number;
  /** 收款码图片 */
  img?: string;
  /** 充值金额 */
  price?: number;
  /** 收款人姓名 */
  name?: string;
  /** 当收款方式为usdt时这里填写usdt地址，当是银行卡时则填写银行卡号 */
  address?: string;
  /** 所属银行 */
  bank?: string;
  /** 银行卡开户地 */
  bankAddress?: string;
  /** 当前充值币种 */
  currency?: string;
  /** 当前充值状态 */
  status?: number;
  /** 创建时间 */
  createTime?: Date;
  /** 更新时间 */
  updateTime?: Date;
}
