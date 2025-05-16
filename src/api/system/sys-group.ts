import request from "@/utils/request";

const SYSGROUP_BASE_URL = "/api/v1/sys-group";

const SysGroupAPI = {
  /** 获取组合数据分类分页数据 */
  getPage(queryParams?: SysGroupPageQuery) {
    return request<any, PageResult<SysGroupPageVO[]>>({
      url: `${SYSGROUP_BASE_URL}/page`,
      method: "get",
      params: queryParams,
    });
  },
  /**
   * 获取组合数据分类表单数据
   *
   * @param id 组合数据分类ID
   * @returns 组合数据分类表单数据
   */
  getFormData(id: number) {
    return request<any, SysGroupForm>({
      url: `${SYSGROUP_BASE_URL}/${id}/form`,
      method: "get",
    });
  },

  /**
   *  添加组合数据分类
   *
   *  @param data 组合数据分类表单数据
   */
  add(data: SysGroupForm) {
    return request({
      url: `${SYSGROUP_BASE_URL}`,
      method: "post",
      data: data,
    });
  },

  /**
   * 更新组合数据分类
   *
   * @param id 组合数据分类ID
   * @param data 组合数据分类表单数据
   */
  update(id: number, data: SysGroupForm) {
    return request({
      url: `${SYSGROUP_BASE_URL}/${id}`,
      method: "put",
      data: data,
    });
  },

  /**
   * 批量删除组合数据分类，多个以英文逗号(,)分割
   *
   * @param ids 组合数据分类ID字符串，多个以英文逗号(,)分割
   */
  deleteByIds(ids: string) {
    return request({
      url: `${SYSGROUP_BASE_URL}/${ids}`,
      method: "delete",
    });
  },
};

export default SysGroupAPI;

/** 组合数据分类分页查询参数 */
export interface SysGroupPageQuery extends PageQuery {}

/** 组合数据分类表单对象 */
export interface SysGroupForm {
  /** 组合数据ID */
  id?: number;
  /** 数据组名称 */
  name?: string;
  /** 简介 */
  info?: string;
  /** form 表单 id */
  formId?: string;
  /** 创建时间 */
  createTime?: string;
  /** 更新时间 */
  updateTime?: string;
}

/** 组合数据分类分页对象 */
export interface SysGroupPageVO {
  /** 组合数据ID */
  id?: number;
  /** 数据组名称 */
  name?: string;
  /** 简介 */
  info?: string;
  /** form 表单 id */
  formId?: number;
  /** 创建时间 */
  createTime?: string;
  /** 更新时间 */
  updateTime?: string;
}
