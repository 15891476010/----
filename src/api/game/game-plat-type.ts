import request from "@/utils/request";

const GAMEPLATTYPE_BASE_URL = "/api/v1/game-plat-type";

const GamePlatTypeAPI = {
  /** 获取游戏平台列表分页数据 */
  getPage(data?: GamePlatTypePageQuery) {
    return request<any, PageResult<GamePlatTypePageVO[]>>({
      url: `${GAMEPLATTYPE_BASE_URL}/page`,
      method: "post",
      data,
    });
  },
  /**
   * 获取游戏平台列表表单数据
   *
   * @param id 游戏平台列表ID
   * @returns 游戏平台列表表单数据
   */
  getFormData(id: number) {
    return request<any, GamePlatTypeForm>({
      url: `${GAMEPLATTYPE_BASE_URL}/${id}/form`,
      method: "get",
    });
  },

  /**
   *  添加游戏平台列表
   *
   *  @param data 游戏平台列表表单数据
   */
  add(data: GamePlatTypeForm) {
    return request({
      url: `${GAMEPLATTYPE_BASE_URL}`,
      method: "post",
      data: data,
    });
  },

  /**
   * 更新游戏平台列表
   *
   * @param id 游戏平台列表ID
   * @param data 游戏平台列表表单数据
   */
  update(id: number, data: GamePlatTypeForm) {
    return request({
      url: `${GAMEPLATTYPE_BASE_URL}/${id}`,
      method: "put",
      data: data,
    });
  },

  /**
   * 批量删除游戏平台列表，多个以英文逗号(,)分割
   *
   * @param ids 游戏平台列表ID字符串，多个以英文逗号(,)分割
   */
  deleteByIds(ids: string) {
    return request({
      url: `${GAMEPLATTYPE_BASE_URL}/${ids}`,
      method: "delete",
    });
  },
  /**
   * 获取游戏平台列表
   */
  getGamePlatType(platType: string) {
    return request({
      url: `${GAMEPLATTYPE_BASE_URL}/getGamePlatType`,
      method: "get",
      params: { platType },
    });
  },
};

export default GamePlatTypeAPI;

/** 游戏平台列表分页查询参数 */
export interface GamePlatTypePageQuery extends PageQuery {
  /** 平台名称 */
  platTypeName?: string;
  /** 平台参数 */
  platType?: string;
  /** 支持的币种 */
  currencys?: string;
  /** 支持的游戏类型 */
  gameType?: string;
}

/** 游戏平台列表表单对象 */
export interface GamePlatTypeForm {
  /** id */
  id?: number;
  /** 平台名称 */
  platTypeName?: string;
  /** 平台参数 */
  platType?: string;
  /** 支持的币种 */
  currencys?: string;
  /** 支持的游戏类型 */
  gameType?: string;
  /** 游戏代码 */
  gameCode?: string;
  /** 游戏素材 */
  gameMaterial?: string;
  /** 游戏素材账号 */
  materialAccount?: string;
  /** 游戏素材密码 */
  materialPwd?: string;
  /** 平台图标 */
  icon?: string;
  /** 状态(是否维修) */
  status?: boolean;
  /** 排序 */
  sort?: number;
}

/** 游戏平台列表分页对象 */
export interface GamePlatTypePageVO {
  /** id */
  id?: number;
  /** 平台名称 */
  platTypeName?: string;
  /** 平台参数 */
  platType?: string;
  /** 支持的币种 */
  currencys?: string;
  /** 支持的游戏类型 */
  gameType?: string;
  /** 游戏代码 */
  gameCode?: string;
  /** 游戏素材 */
  gameMaterial?: string;
  /** 游戏素材账号 */
  materialAccount?: string;
  /** 游戏素材密码 */
  materialPwd?: string;
  /** 平台图标 */
  icon?: string;
  /** 状态(是否维修) */
  status?: boolean;
  /** 排序 */
  sort?: number;
  /** 创建时间 */
  createTime?: Date;
  /** 更新时间 */
  updateTime?: Date;
}
