import request from "@/utils/request";

const EBUSER_BASE_URL = "/api/v1/eb-user";

const EbUserAPI = {
  /** 获取前端用户分页数据 */
  getPage(queryParams?: EbUserPageQuery) {
    return request<any, PageResult<EbUserPageVO[]>>({
      url: `${EBUSER_BASE_URL}/page`,
      method: "get",
      params: queryParams,
    });
  },
  /**
   * 获取前端用户表单数据
   *
   * @param id 前端用户ID
   * @returns 前端用户表单数据
   */
  getFormData(id: number) {
    return request<any, EbUserForm>({
      url: `${EBUSER_BASE_URL}/${id}/form`,
      method: "get",
    });
  },

  /**
   *  添加前端用户
   *
   *  @param data 前端用户表单数据
   */
  add(data: EbUserForm) {
    return request({
      url: `${EBUSER_BASE_URL}`,
      method: "post",
      data: data,
    });
  },

  /**
   * 更新前端用户
   *
   * @param id 前端用户ID
   * @param data 前端用户表单数据
   */
  update(id: number, data: EbUserForm) {
    return request({
      url: `${EBUSER_BASE_URL}/${id}`,
      method: "put",
      data: data,
    });
  },

  /**
   * 批量删除前端用户，多个以英文逗号(,)分割
   *
   * @param ids 前端用户ID字符串，多个以英文逗号(,)分割
   */
  deleteByIds(ids: string) {
    return request({
      url: `${EBUSER_BASE_URL}/${ids}`,
      method: "delete",
    });
  },
};

export default EbUserAPI;

/** 前端用户分页查询参数 */
export interface EbUserPageQuery extends PageQuery {}

/** 前端用户表单对象 */
export interface EbUserForm {
  /** 前端用户表 */
  id?: number;
  /** 用户名 */
  username?: string;
  /** 密码 */
  password?: string;
  /** 昵称 */
  nickName?: string;
  /** 头像 */
  avatar?: string;
  /** 真实姓名 */
  realName?: string;
  /** 手机号 */
  phone?: string;
  /** 邮箱 */
  email?: string;
  /** 支付密码 */
  payPassword?: string;
  /** 国家 */
  county?: string;
  /** 最后一次登录ip */
  ip?: string;
  /** 账号状态 */
  status?: boolean;
  /** 是否删除 */
  isDelete?: boolean;
  /** 创建时间 */
  createTime?: string;
  /** 更新时间 */
  updateTime?: string;
}

/** 前端用户分页对象 */
export interface EbUserPageVO {
  /** 前端用户表 */
  id?: number;
  /** 用户名 */
  username?: string;
  /** 密码 */
  password?: string;
  /** 昵称 */
  nickName?: string;
  /** 头像 */
  avatar?: string;
  /** 真实姓名 */
  realName?: string;
  /** 手机号 */
  phone?: string;
  /** 邮箱 */
  email?: string;
  /** 支付密码 */
  payPassword?: string;
  /** 国家 */
  county?: string;
  /** 最后一次登录ip */
  ip?: string;
  /** 账号状态 */
  status?: boolean;
  /** 是否删除 */
  isDelete?: boolean;
  /** 创建时间 */
  createTime?: string;
  /** 更新时间 */
  updateTime?: string;
}
