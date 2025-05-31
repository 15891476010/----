import request from "@/utils/request";

const RECHARGETHREE_BASE_URL = "/api/v1/recharge-three";

const RechargeThreeAPI = {
  /** 获取充值三级配置分页数据 */
  getPage(queryParams?: RechargeThreePageQuery) {
    return request<any, PageResult<RechargeThreePageVO[]>>({
      url: `${RECHARGETHREE_BASE_URL}/page`,
      method: "get",
      params: queryParams,
    });
  },
  /**
   * 获取充值三级配置表单数据
   *
   * @param id 充值三级配置ID
   * @returns 充值三级配置表单数据
   */
  getFormData(id: number) {
    return request<any, RechargeThreeForm>({
      url: `${RECHARGETHREE_BASE_URL}/${id}/form`,
      method: "get",
    });
  },

  /**
   *  添加充值三级配置
   *
   *  @param data 充值三级配置表单数据
   */
  add(data: RechargeThreeForm) {
    return request({
      url: `${RECHARGETHREE_BASE_URL}`,
      method: "post",
      data: data,
    });
  },

  /**
   * 更新充值三级配置
   *
   * @param id 充值三级配置ID
   * @param data 充值三级配置表单数据
   */
  update(id: number, data: RechargeThreeForm) {
    return request({
      url: `${RECHARGETHREE_BASE_URL}/${id}`,
      method: "put",
      data: data,
    });
  },

  /**
   * 批量删除充值三级配置，多个以英文逗号(,)分割
   *
   * @param ids 充值三级配置ID字符串，多个以英文逗号(,)分割
   */
  deleteByIds(ids: string) {
    return request({
      url: `${RECHARGETHREE_BASE_URL}/${ids}`,
      method: "delete",
    });
  },
};

export default RechargeThreeAPI;

/** 充值三级配置分页查询参数 */
export interface RechargeThreePageQuery extends PageQuery {
  pid?: number;
  /** 收款人姓名 */
  name?: string;
  /** U地址或银行卡号 */
  address?: string;
  /** 所属银行 */
  bank?: string;
  /** 是否推荐 */
  isHot?: boolean;
  /** 币种 */
  currency?: string;
  /** 状态 */
  status?: boolean;
}

/** 充值三级配置表单对象 */
export interface RechargeThreeForm {
  /** id */
  id?: number;
  /** 父id */
  pid?: number;
  /** 收款码图片 */
  img?: string;
  /** 充值金额 */
  amount?: number;
  /** 收款人姓名 */
  name?: string;
  /** U地址或银行卡号 */
  address?: string;
  /** 所属银行 */
  bank?: string;
  /** 银行卡开户地 */
  bankAddress?: string;
  /** 跳转地址 */
  target?: string;
  /** 打开方式 */
  openType?: string;
  /** 是否推荐 */
  isHot?: boolean;
  /** 币种 */
  currency?: string;
  /** 状态 */
  status?: boolean;
  /** 排序 */
  sort?: number;
  /** 创建时间 */
  createTime?: Date;
  /** 更新时间 */
  updateTime?: Date;
}

/** 充值三级配置分页对象 */
export interface RechargeThreePageVO {
  /** id */
  id?: number;
  /** 父id */
  pid?: number;
  /** 收款码图片 */
  img?: string;
  /** 充值金额 */
  amount?: number;
  /** 收款人姓名 */
  name?: string;
  /** U地址或银行卡号 */
  address?: string;
  /** 所属银行 */
  bank?: string;
  /** 银行卡开户地 */
  bankAddress?: string;
  /** 跳转地址 */
  target?: string;
  /** 打开方式 */
  openType?: string;
  /** 是否推荐 */
  isHot?: boolean;
  /** 币种 */
  currency?: string;
  /** 状态 */
  status?: boolean;
  /** 排序 */
  sort?: number;
  /** 创建时间 */
  createTime?: Date;
  /** 更新时间 */
  updateTime?: Date;
}
