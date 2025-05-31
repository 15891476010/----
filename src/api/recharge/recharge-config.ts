import request from "@/utils/request";

const RECHARGECONFIG_BASE_URL = "/api/v1/recharge-config";

const RechargeConfigAPI = {
  /** 获取充值分类子配置分页数据 */
  getPage(queryParams?: RechargeConfigPageQuery) {
    return request<any, PageResult<RechargeConfigPageVO[]>>({
      url: `${RECHARGECONFIG_BASE_URL}/page`,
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
    return request<any, RechargeConfigForm>({
      url: `${RECHARGECONFIG_BASE_URL}/${id}/form`,
      method: "get",
    });
  },

  /**
   *  添加充值分类子配置
   *
   *  @param data 充值分类子配置表单数据
   */
  add(data: RechargeConfigForm) {
    return request({
      url: `${RECHARGECONFIG_BASE_URL}`,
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
  update(id: number, data: RechargeConfigForm) {
    return request({
      url: `${RECHARGECONFIG_BASE_URL}/${id}`,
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
      url: `${RECHARGECONFIG_BASE_URL}/${ids}`,
      method: "delete",
    });
  },
  getOptions() {
    return request<any, any>({
      url: `${RECHARGECONFIG_BASE_URL}/options`,
      method: "get",
    });
  },
};

export default RechargeConfigAPI;

/** 充值分类子配置分页查询参数 */
export interface RechargeConfigPageQuery extends PageQuery {
  /** 充值分类id */
  pid?: number;
  /** 充值方式名称 */
  name?: string;
  /** 是否推荐 */
  isHot?: number;
  /** 当前充值方式是否在前端显示 */
  status?: number;
}

/** 充值分类子配置表单对象 */
export interface RechargeConfigForm {
  /** id */
  id?: number;
  /** 充值分类id */
  pid?: number;
  /** 充值方式名称 */
  name?: string;
  /** 充值方式图标 */
  icon?: string;
  /** 充值送多少，单位% */
  tag?: number;
  /** 是否推荐 */
  isHot?: number;
  /** 当前充值方式是否在前端显示 */
  status?: number;
  /** 排序 */
  sort?: number;
}

/** 充值分类子配置分页对象 */
export interface RechargeConfigPageVO {
  /** id */
  id?: number;
  /** 充值分类id */
  pid?: number;
  /** 充值方式名称 */
  name?: string;
  /** 充值方式图标 */
  icon?: string;
  /** 充值送多少，单位% */
  tag?: number;
  /** 是否推荐 */
  isHot?: number;
  /** 当前充值方式是否在前端显示 */
  status?: number;
  /** 排序 */
  sort?: number;
  /** 创建时间 */
  createTime?: Date;
  /** 更新时间 */
  updateTime?: Date;
}
