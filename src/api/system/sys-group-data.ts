import request from "@/utils/request";

const SYSGROUPDATA_BASE_URL = "/api/v1/sys-group-data";

const SysGroupDataAPI = {
  /** 获取组合分类数据分页数据 */
  getPage(queryParams?: SysGroupDataPageQuery) {
    return request<any, PageResult<SysGroupDataPageVO[]>>({
      url: `${SYSGROUPDATA_BASE_URL}/page`,
      method: "get",
      params: queryParams,
    });
  },
  /**
   * 获取组合分类数据表单数据
   *
   * @param id 组合分类数据ID
   * @returns 组合分类数据表单数据
   */
  getFormData(id: number) {
    return request<any, SysGroupDataForm>({
      url: `${SYSGROUPDATA_BASE_URL}/${id}/form`,
      method: "get",
    });
  },

  /**
   *  添加组合分类数据
   *
   *  @param data 组合分类数据表单数据
   */
  add(data: SysGroupDataForm) {
    return request({
      url: `${SYSGROUPDATA_BASE_URL}`,
      method: "post",
      data: data,
    });
  },

  /**
   * 更新组合分类数据
   *
   * @param id 组合分类数据ID
   * @param data 组合分类数据表单数据
   */
  update(id: number, data: SysGroupDataForm) {
    return request({
      url: `${SYSGROUPDATA_BASE_URL}/${id}`,
      method: "put",
      data: data,
    });
  },

  /**
   * 批量删除组合分类数据，多个以英文逗号(,)分割
   *
   * @param ids 组合分类数据ID字符串，多个以英文逗号(,)分割
   */
  deleteByIds(ids: string) {
    return request({
      url: `${SYSGROUPDATA_BASE_URL}/${ids}`,
      method: "delete",
    });
  },
};

export default SysGroupDataAPI;

/** 组合分类数据分页查询参数 */
export interface SysGroupDataPageQuery extends PageQuery {}

/** 组合分类数据表单对象 */
export interface SysGroupDataForm {
  /** 组合数据详情ID */
  id?: number;
  /** 对应的数据组id */
  gid?: number;
  /** 数据组对应的数据值（json数据） */
  value?: string;
  /** 数据排序 */
  sort?: number;
  /** 状态（1：开启；2：关闭；） */
  status?: boolean;
  /** 创建时间 */
  createTime?: string;
  /** 更新时间 */
  updateTime?: string;
}

/** 组合分类数据分页对象 */
export interface SysGroupDataPageVO {
  /** 组合数据详情ID */
  id?: number;
  /** 对应的数据组id */
  gid?: number;
  /** 数据组对应的数据值（json数据） */
  value?: string;
  /** 数据排序 */
  sort?: number;
  /** 状态（1：开启；2：关闭；） */
  status?: number;
  /** 创建时间 */
  createTime?: string;
  /** 更新时间 */
  updateTime?: string;
}
