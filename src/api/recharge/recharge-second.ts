import request from "@/utils/request";

const RECHARGESECOND_BASE_URL = "/api/v1/recharge-second";

const RechargeSecondAPI = {
  /** 获取充值分类子配置分页数据 */
  getPage(queryParams?: RechargeSecondPageQuery) {
    return request<any, PageResult<RechargeSecondPageVO[]>>({
      url: `${RECHARGESECOND_BASE_URL}/page`,
      method: "get",
      params: queryParams,
    });
  },
  /**
   * 获取充值分类子配置表单数据
   *
   * @param id 充值分类子配置ID
   * @returns 充值分类子配置表单数据
   */
  getFormData(id: number) {
    return request<any, RechargeSecondForm>({
      url: `${RECHARGESECOND_BASE_URL}/${id}/form`,
      method: "get",
    });
  },

  /**
   *  添加充值分类子配置
   *
   *  @param data 充值分类子配置表单数据
   */
  add(data: RechargeSecondForm) {
    return request({
      url: `${RECHARGESECOND_BASE_URL}`,
      method: "post",
      data: data,
    });
  },

  /**
   * 更新充值分类子配置
   *
   * @param id 充值分类子配置ID
   * @param data 充值分类子配置表单数据
   */
  update(id: number, data: RechargeSecondForm) {
    return request({
      url: `${RECHARGESECOND_BASE_URL}/${id}`,
      method: "put",
      data: data,
    });
  },

  /**
   * 批量删除充值分类子配置，多个以英文逗号(,)分割
   *
   * @param ids 充值分类子配置ID字符串，多个以英文逗号(,)分割
   */
  deleteByIds(ids: string) {
    return request({
      url: `${RECHARGESECOND_BASE_URL}/${ids}`,
      method: "delete",
    });
  },
  getOptions() {
    return request<any, any>({
      url: `${RECHARGESECOND_BASE_URL}/options`,
      method: "get",
    });
  },
};

export default RechargeSecondAPI;

/** 充值分类子配置分页查询参数 */
export interface RechargeSecondPageQuery extends PageQuery {
  /** 分类id */
  pid?: number;
  /** 名称 */
  name?: string;
  /** 币种 */
  currency?: string;
  /** 是否推荐 */
  isHot?: boolean;
}

/** 充值分类子配置表单对象 */
export interface RechargeSecondForm {
  /** id */
  id?: number;
  /** 分类id */
  pid?: number;
  /** 名称 */
  name?: string;
  /** 图标 */
  icon?: string;
  /** 充值送(%) */
  tag?: number;
  /** 自定义充值 */
  isOnlySetting?: boolean;
  /** 币种 */
  currency?: string;
  /** 币种汇率 */
  rate?: number;
  /** 最小充值 */
  minPrice?: number;
  /** 最大充值 */
  maxPrice?: number;
  /** 是否推荐 */
  isHot?: boolean;
  /** 备注 */
  common?: string;
  /** 状态 */
  status?: boolean;
  /** 排序 */
  sort?: number;
}

/** 充值分类子配置分页对象 */
export interface RechargeSecondPageVO {
  /** id */
  id?: number;
  /** 分类id */
  pid?: number;
  /** 名称 */
  name?: string;
  /** 图标 */
  icon?: string;
  /** 充值送(%) */
  tag?: number;
  /** 自定义充值 */
  isOnlySetting?: boolean;
  /** 币种 */
  currency?: string;
  /** 币种汇率 */
  rate?: number;
  /** 最小充值 */
  minPrice?: number;
  /** 最大充值 */
  maxPrice?: number;
  /** 是否推荐 */
  isHot?: boolean;
  /** 备注 */
  common?: string;
  /** 状态 */
  status?: boolean;
  /** 排序 */
  sort?: number;
  /** 创建时间 */
  createTime?: Date;
  /** 更新时间 */
  updateTime?: Date;
}
